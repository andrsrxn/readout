/** biome-ignore-all lint/suspicious/noUnnecessaryConditions: necessary to parse redis results */
import type { Scan, ScanStatus } from '@readout/constants/scan'
import { redisDB } from '../db/redis'
import { parseReport, scanKey, scanUrlKey } from '../utils/scan'

export async function getScanIdByUrl(url: string): Promise<string | null> {
  return await redisDB.get<string>(scanUrlKey(url))
}

export async function scanExists(scanId: string): Promise<boolean> {
  const exists = await redisDB.exists(scanKey(scanId))
  return exists > 0
}

export async function getScanReport(scanId: string): Promise<Scan | null> {
  const raw = (await redisDB.hgetall(scanKey(scanId))) as Scan | null

  if (!raw || Object.keys(raw).length === 0) {
    return null
  }

  const { createdAt, error, id, report, status, updatedAt, url } = raw
  return {
    id: String(id ?? scanId),
    url: String(url ?? ''),
    status: status as ScanStatus,
    report: parseReport(report),
    error: error === null || error === undefined ? null : String(error),
    createdAt: String(createdAt ?? ''),
    updatedAt: String(updatedAt ?? ''),
  }
}
