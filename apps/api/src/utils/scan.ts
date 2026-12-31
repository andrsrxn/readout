import { createHash } from 'node:crypto'
import type { ScanReport } from '@readout/constants/scan'
import { MAX_URL_LENGTH, REGEX_SENSITIVE_PARAM } from '../constants/scan'

export function normalizeUrlForIndex(rawUrl: string): string {
  const parsed = new URL(rawUrl)
  parsed.hash = ''
  parsed.hostname = parsed.hostname.toLowerCase()

  // Collapse trailing slashes on root ("https://github.com" === "https://github.com/")
  if (parsed.pathname === '') {
    parsed.pathname = '/'
  }

  return parsed.toString()
}

export function scanKey(scanId: string): string {
  return `scan:${scanId}`
}

export function scanUrlKey(rawUrl: string): string {
  const normalized = normalizeUrlForIndex(rawUrl)
  const hash = createHash('sha256').update(normalized).digest('hex')
  return `scan:url:${hash}`
}

// Remove sensitive query parameter values from report URLs.
export function sanitizeUrl(value: string): string {
  try {
    const parsed = new URL(value)

    for (const key of parsed.searchParams.keys()) {
      if (REGEX_SENSITIVE_PARAM.test(key)) {
        parsed.searchParams.set(key, '[REDACTED]')
      }
    }

    parsed.hash = ''

    return parsed.toString()
  } catch {
    return value.slice(0, MAX_URL_LENGTH)
  }
}

export function parseReport(value: unknown): ScanReport | null {
  if (value === null || value === undefined || value === '' || value === 'null') {
    return null
  }
  if (typeof value === 'object') {
    return value as ScanReport
  }
  return JSON.parse(String(value)) as ScanReport
}
