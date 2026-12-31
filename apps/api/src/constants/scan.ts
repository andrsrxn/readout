/** biome-ignore-all lint/style/noMagicNumbers: unnecessary */
/** biome-ignore-all lint/style/useNamedCaptureGroup: unnecessary */

import { COMPANY } from '@readout/constants/company'

export const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308])

export const SCANNER_USER_AGENT = `${COMPANY.fullName}Bot/1.0`

export const MAX_ROBOTS_SIZE = 512 * 1024
export const MAX_ROBOTS_REDIRECTS = 5
export const MAX_URL_LENGTH = 500
export const ROBOTS_TIMEOUT = 5000

export const REGEX_SENSITIVE_PARAM =
  /token|secret|password|authorization|auth|session|signature|api[_-]?key|access[_-]?key|code|nonce/iu
export const REGEX_WHITESPACE = /\s+/gu
export const REGEX_HSTS_MAX_AGE = /max-age\s*=\s*(\d+)/iu

export interface ScanRobotsData {
  url: string
  resolvedUrl: string
  statusCode: number
  availability: 'available' | 'unavailable'
  isTruncated: boolean
  redirectCount: number
  redirects: {
    from: string
    to: string
    statusCode: number
  }[]
  decision: 'allowed-by-robots-rules' | 'allowed-by-no-robots'
  matchingRuleLine: number | null
  sitemaps: string[]
}
