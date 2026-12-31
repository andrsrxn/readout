import { createHash } from 'node:crypto'
import { EventEmitter } from 'node:events'
import { existsSync } from 'node:fs'
import { SCAN, type ScanEvent } from '@readout/constants/scan'
import type { ScanRobotsData } from '../constants/scan'
import { redisDB } from '../db/redis'
import { updateScanProgress } from '../mutations/scan'

export interface ScanWorkerInput {
  scanId: string
  url: string
  robotsData: ScanRobotsData
}

export interface ScanWorkerEventMessage {
  type: 'event'
  event: ScanEvent
}

export type ScanEmitterPayload = ScanEvent

interface ScanQueueEntry {
  input: ScanWorkerInput
  emitter: EventEmitter
  done: boolean
  worker: Worker | null
}

const INFLIGHT_SCANS_KEY = 'scans:inflight'
const MAX_CONCURRENT_SCANS = 2
const MAX_WAITING_SCANS = 20

let activeScans = 0
const waitingQueue: ScanQueueEntry[] = []
const scanEmitters = new Map<string, ScanQueueEntry>()

const SCAN_KEY_PREFIX = 'scan:'
const SCAN_URL_INDEX_PREFIX = 'scan:url:'

function hashNormalizedUrl(normalizedUrl: string): string {
  return createHash('sha256').update(normalizedUrl).digest('hex')
}

export function trackInflight(scanId: string) {
  redisDB.sadd(INFLIGHT_SCANS_KEY, scanId).catch(() => undefined)
}

export function untrackInflight(scanId: string) {
  redisDB.srem(INFLIGHT_SCANS_KEY, scanId).catch(() => undefined)
}

/**
 * Checks whether the in-process waiting queue can accept another pending scan.
 * Active (running) scans do not count toward this cap.
 */
export function hasScanQueueCapacity(): boolean {
  return waitingQueue.length < MAX_WAITING_SCANS
}

/**
 * Resolves the Bun worker module URL, preferring `.ts` in dev/source runs
 * and falling back to `.js` in compiled builds.
 */
function resolveWorkerUrl(): URL {
  const tsUrl = new URL('../worker.ts', import.meta.url)
  if (existsSync(tsUrl)) {
    return tsUrl
  }
  return new URL('../dist/worker.js', import.meta.url)
}

/**
 * Reserves a concurrency slot, spawns a worker for `entry`, wires event and
 * crash handlers, and starts the scan.
 */
function launchEntry(entry: ScanQueueEntry): void {
  activeScans++

  const worker = new Worker(resolveWorkerUrl().href)
  entry.worker = worker

  worker.onmessage = (msgEvent: MessageEvent<ScanWorkerEventMessage>) => {
    const msg = msgEvent.data
    if (msg?.type !== 'event') {
      return
    }

    entry.emitter.emit('event', msg.event)

    if (msg.event === SCAN.events.completed || msg.event === SCAN.events.error) {
      entry.done = true
      worker.terminate()
      untrackInflight(entry.input.scanId)
      cleanupAndDrain(entry.input.scanId)
    }
  }

  worker.onerror = async error => {
    console.error(`Worker error for scan ${entry.input.scanId}:`, error)

    await updateScanProgress(entry.input.scanId, 'failed', SCAN.errors.internalError.message).catch(
      () => undefined
    )

    entry.emitter.emit('event', SCAN.events.error)
    untrackInflight(entry.input.scanId)

    entry.done = true
    worker.terminate()
    cleanupAndDrain(entry.input.scanId)
  }

  worker.postMessage(entry.input)
}

/**
 * Releases an active worker slot, detaches SSE listeners, schedules map
 * cleanup after a 60s reconnect grace window, and launches the next queued scan.
 */
function cleanupAndDrain(scanId: string): void {
  activeScans = Math.max(0, activeScans - 1)

  const current = scanEmitters.get(scanId)
  if (current) {
    current.emitter.removeAllListeners('event')
    setTimeout(() => {
      if (scanEmitters.get(scanId) === current) {
        scanEmitters.delete(scanId)
      }
    }, 60_000)
  }

  const next = waitingQueue.shift()
  if (next) {
    launchEntry(next)
  }
}
export type PinnedHostIps = Record<string, string>

export interface ScanWorkerInput {
  scanId: string
  url: string
  robotsData: ScanRobotsData
  pinnedHostIps?: Map<string, string> | PinnedHostIps
}

function serializePinnedHostIps(
  pinnedHostIps?: Map<string, string> | Record<string, string>
): Record<string, string> {
  if (!pinnedHostIps) {
    return {}
  }

  if (pinnedHostIps instanceof Map) {
    return Object.fromEntries(pinnedHostIps.entries())
  }

  return { ...pinnedHostIps }
}

/**
 * Registers a scan emitter and either starts the worker immediately (if below
 * `MAX_CONCURRENT_SCANS`) or appends it to `waitingQueue`.
 * Returns `false` if `waitingQueue` is already at `MAX_WAITING_SCANS`.
 */
export function startScanWorker(input: ScanWorkerInput): boolean {
  const canStartImmediately = activeScans < MAX_CONCURRENT_SCANS
  if (!canStartImmediately && waitingQueue.length >= MAX_WAITING_SCANS) {
    return false
  }

  const normalizedInput: ScanWorkerInput = {
    ...input,
    pinnedHostIps: serializePinnedHostIps(input.pinnedHostIps),
  }

  const emitter = new EventEmitter()
  emitter.setMaxListeners(50)

  const entry: ScanQueueEntry = {
    input: normalizedInput,
    emitter,
    done: false,
    worker: null,
  }

  scanEmitters.set(normalizedInput.scanId, entry)
  trackInflight(normalizedInput.scanId)

  if (canStartImmediately) {
    launchEntry(entry)
  } else {
    waitingQueue.push(entry)
  }

  return true
}

/**
 * Returns the queue/emitter entry for an active or waiting scan, if still in memory.
 */
export function getScanEmitter(scanId: string): ScanQueueEntry | undefined {
  return scanEmitters.get(scanId)
}

export async function deleteScanRedisState(scanId: string, normalizedUrl?: string): Promise<void> {
  await Promise.allSettled([
    redisDB.del(`${SCAN_KEY_PREFIX}${scanId}`),
    redisDB.srem(INFLIGHT_SCANS_KEY, scanId),
  ])

  if (!normalizedUrl) {
    return
  }

  const urlIndexKey = `${SCAN_URL_INDEX_PREFIX}${hashNormalizedUrl(normalizedUrl)}`
  await redisDB
    .eval(
      `
      if redis.call("get", KEYS[1]) == ARGV[1] then
        return redis.call("del", KEYS[1])
      end
      return 0
    `,
      [urlIndexKey],
      [scanId]
    )
    .catch(() => undefined)
}

export interface CancelScanResult {
  foundInMemory: boolean
  wasRunning: boolean
  wasQueued: boolean
}

export async function cancelScan(
  scanId: string,
  normalizedUrl?: string
): Promise<CancelScanResult> {
  const entry = scanEmitters.get(scanId)

  let wasQueued = false
  const queueIndex = waitingQueue.findIndex(item => item.input.scanId === scanId)
  if (queueIndex !== -1) {
    waitingQueue.splice(queueIndex, 1)
    wasQueued = true
  }

  let wasRunning = false
  if (entry) {
    wasRunning = entry.worker !== null && !entry.done
    entry.done = true

    if (entry.worker) {
      entry.worker.terminate()
      entry.worker = null
    }

    entry.emitter.emit('event', SCAN.events.canceled)
    entry.emitter.removeAllListeners('event')
    scanEmitters.delete(scanId)

    if (wasRunning) {
      activeScans = Math.max(0, activeScans - 1)
      const next = waitingQueue.shift()
      if (next) {
        launchEntry(next)
      }
    }
  }

  await deleteScanRedisState(scanId, normalizedUrl)

  return {
    foundInMemory: Boolean(entry) || wasQueued,
    wasRunning,
    wasQueued,
  }
}
