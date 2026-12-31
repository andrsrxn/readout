import { SCAN, type Scan, type ScanReport, type ScanStatus } from '@readout/constants/scan'
import { redisDB } from '../db/redis'
import { scanKey, scanUrlKey } from '../utils/scan'

const DELETE_IF_MATCH_LUA = `
  if redis.call('GET', KEYS[1]) == ARGV[1] then
    return redis.call('DEL', KEYS[1])
  else
    return 0
  end
`

export async function createScan(id: string, url: string) {
  const key = scanKey(id)
  const urlKey = scanUrlKey(url)
  const timestamp = new Date().toISOString()

  const data = {
    id,
    url,
    report: null,
    error: null,
    status: 'pending' satisfies ScanStatus,
    createdAt: timestamp,
    updatedAt: timestamp,
  } satisfies Scan

  const pipeline = redisDB.pipeline()
  pipeline.hset(key, data)
  pipeline.expire(key, SCAN.expirationTime.pending)
  pipeline.set(urlKey, id, {
    ex: SCAN.expirationTime.pending,
    nx: true,
  })
  await pipeline.exec()
}

export async function updateScanProgress(scanId: string, status: ScanStatus, error?: string) {
  const key = scanKey(scanId)
  const url = await redisDB.hget<string>(key, 'url')

  if (!url) {
    return false
  }

  const data = {
    status,
    error: error ?? null,
    updatedAt: new Date().toISOString(),
  } satisfies Partial<Scan>

  if (status === 'failed') {
    const urlKey = scanUrlKey(url)
    const pipeline = redisDB.pipeline()
    pipeline.hset(key, data)
    pipeline.expire(key, SCAN.expirationTime.failure)
    pipeline.set(urlKey, scanId, {
      ex: SCAN.expirationTime.failure,
      xx: true,
    })
    await pipeline.exec()
  } else {
    await redisDB.hset(key, data)
  }

  return true
}

export async function updateScanReport(scanId: string, report: ScanReport) {
  const key = scanKey(scanId)
  const url = await redisDB.hget<string>(key, 'url')

  if (!url) {
    return false
  }

  const urlKey = scanUrlKey(url)
  const data = {
    status: 'completed' as ScanStatus,
    report: JSON.stringify(report),
    updatedAt: new Date().toISOString(),
  }

  const pipeline = redisDB.pipeline()
  pipeline.hset(key, data)
  pipeline.expire(key, SCAN.expirationTime.success)
  pipeline.set(urlKey, scanId, {
    ex: SCAN.expirationTime.success,
    xx: true,
  })
  await pipeline.exec()
  return true
}

export async function deleteScan(scanId: string): Promise<boolean> {
  const key = scanKey(scanId)
  const url = await redisDB.hget<string>(key, 'url')
  const deletedCount = await redisDB.del(key)

  if (url) {
    const urlKey = scanUrlKey(url)
    await redisDB.eval(DELETE_IF_MATCH_LUA, [urlKey], [scanId])
  }

  return deletedCount > 0
}

export async function deleteStaleScanUrlIndex(url: string, expectedScanId: string) {
  const urlKey = scanUrlKey(url)
  await redisDB.eval(DELETE_IF_MATCH_LUA, [urlKey], [expectedScanId])
}

const MAX_SCANS_PER_IP_PER_DAY = 2
const IP_RATE_LIMIT_TTL_SECONDS = 60 * 60 * 24

function scanIpLimitKey(ip: string): string {
  return `rate:scan:ip:${ip}`
}

export async function checkScanIpQuota(ip: string): Promise<{ allowed: boolean; count: number }> {
  if (!ip) {
    return { allowed: true, count: 0 }
  }

  const raw = await redisDB.get(scanIpLimitKey(ip))
  const count = typeof raw === 'number' ? raw : Number(raw ?? 0)
  return {
    allowed: Number.isFinite(count) ? count < MAX_SCANS_PER_IP_PER_DAY : true,
    count: Number.isFinite(count) ? count : 0,
  }
}

export async function consumeScanIpQuota(ip: string): Promise<{ allowed: boolean; count: number }> {
  if (!ip) {
    return { allowed: true, count: 0 }
  }

  const key = scanIpLimitKey(ip)
  const result = await redisDB.eval(
    `
      local current = tonumber(redis.call("get", KEYS[1]) or "0")
      local max = tonumber(ARGV[1])
      local ttl = tonumber(ARGV[2])

      if current >= max then
        return {0, current}
      end

      local next_count = redis.call("incr", KEYS[1])
      if next_count == 1 then
        redis.call("expire", KEYS[1], ttl)
      end

      return {1, next_count}
    `,
    [key],
    [MAX_SCANS_PER_IP_PER_DAY, IP_RATE_LIMIT_TTL_SECONDS]
  )

  const [allowedFlag, nextCount] = Array.isArray(result) ? result : [0, MAX_SCANS_PER_IP_PER_DAY]
  return {
    allowed: Number(allowedFlag) === 1,
    count: Number(nextCount) || 0,
  }
}

export async function refundScanIpQuota(ipKey: string): Promise<number> {
  if (!ipKey) {
    return 0
  }

  const key = scanIpLimitKey(ipKey)
  const result = await redisDB.eval(
    `
      local current = tonumber(redis.call("get", KEYS[1]) or "0")
      if current <= 0 then
        redis.call("del", KEYS[1])
        return 0
      end

      local next_count = current - 1
      if next_count == 0 then
        redis.call("del", KEYS[1])
        return 0
      end

      local ttl = redis.call("ttl", KEYS[1])
      if ttl > 0 then
        redis.call("set", KEYS[1], next_count, "EX", ttl)
      else
        redis.call("set", KEYS[1], next_count, "EX", tonumber(ARGV[1]))
      end

      return next_count
    `,
    [key],
    [IP_RATE_LIMIT_TTL_SECONDS]
  )

  return Number(result) || 0
}
