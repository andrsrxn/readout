/** biome-ignore-all lint/style/noMagicNumbers: unnecessary */
/** biome-ignore-all lint/style/useDestructuring: unnecessary */
/** biome-ignore-all lint/performance/noAwaitInLoops: allowed */
/** biome-ignore-all lint/suspicious/noControlCharactersInRegex: temporary */
/** biome-ignore-all lint/style/useNamedCaptureGroup: unnecessary */
/** biome-ignore-all lint/complexity/noExcessiveLinesPerFunction: unnecessary */
/** biome-ignore-all lint/complexity/noExcessiveCognitiveComplexity: unnecessary */

import { resolve4, resolve6, resolveCaa, resolveMx, resolveNs, resolveTxt } from 'node:dns/promises'
import tls from 'node:tls'
import AxeBuilder from '@axe-core/playwright'
import {
  CAA_TAG_KEYS,
  COMMON_DKIM_SELECTORS,
  EXPOSED_SERVER_HEADERS,
  type FailedRequest,
  type HttpError,
  LABELABLE_ELEMENTS,
  MAX_ERROR_ENTRIES,
  MAX_INLINE_STYLES,
  MAX_OBSOLETE_ELEMENTS,
  type MisusedElementDetail,
  type MisusedElementsMap,
  OBSOLETE_HTML_ELEMENTS,
  PUBLIC_FILE_CANDIDATES,
  parseCspDirectives,
  type ResourceType,
  SCAN,
  SCRIPT_SUPPORTING_ELEMENTS,
  type ScanAccesibilityImpact,
  type ScanConsoleMessage,
  type ScanDnsAnalysisData,
  type ScanDnsCaaRecord,
  type ScanDnsEmailAuthSummary,
  type ScanDnsMxRecord,
  type ScanEvent,
  type ScanInfrastructureData,
  type ScanPageError,
  type ScanReport,
  SECURITY_HEADER_RULES,
  STRUCTURAL_HTML_CHECKS,
  type StructuralRuleId,
  TECH_FINGERPRINTS,
  VOID_ELEMENTS,
  WAF_PROVIDERS,
} from '@readout/constants/scan'
import { put } from '@vercel/blob'
import {
  type APIResponse,
  type Browser,
  chromium,
  type Request as PlaywrightRequest,
  type Response as PlaywrightResponse,
} from 'playwright'
import sharp from 'sharp'
import { parse } from 'tldts'
import { SCANNER_USER_AGENT } from './constants/scan'
import { updateScanProgress, updateScanReport } from './mutations/scan'
import { resolvePublicTarget } from './utils/network'
import { sanitizeUrl } from './utils/scan'
import type { ScanWorkerEventMessage, ScanWorkerInput } from './utils/worker'

// types

type TechCategoryKey = keyof ScanReport['techStack']

interface TechSignalsInput {
  html: string
  assetUrls: string[]
  headerLines: string[]
  cookieNames: string[]
  globalNames: string[]
}

interface CaptureRequest {
  url: string
  method: string
  resourceType: string
  status: number | null
  failed: boolean
  failureText: string | null
  transferredBytes: number | null
}

// consts

const MAX_HTML_SNIPPET_LENGTH = 500
const MAX_RECORDED_REDIRECTS = 10
const MAX_PUBLIC_FILE_REDIRECTS = 5
const MAX_CAPTURED_REQUESTS = 250
const MAX_LARGEST_RESOURCES = 15
const MAX_HTML_BYTES = 2 * 1024 * 1024
const MAX_TOTAL_TRANSFERRED_BYTES = 25 * 1024 * 1024 // 25 MB
const MAX_DOCUMENT_HTML_BYTES = 5 * 1024 * 1024
const MAX_QUALITY_HTML_CHARS = 2_000_000

const NAVIGATION_TIMEOUT = 25_000
const RESOURCE_TIMEOUT = 5000

const REGEX_VIDEO_FILE = /\.(?:mp4|webm|ogg|m4v)(?:$|\?)/iu
const REGEX_JAVASCRIPT = /^javascript:/iu
const REGEX_CACHE_NO_CACHE = /\b(no-store|no-cache|max-age=0|s-maxage=0)\b/iu
const REGEX_CACHE_POSITIVE_MAX_AGE = /\b(?:s-)?max-age=[1-9]\d*\b/iu
const REGEX_CACHE_PUBLIC = /\bpublic\b/iu
const REGEX_WHITESPACE = /\s+/gu
const REGEX_HTML_TAG = /<[^>]*>/gu
const REGEX_SPF_RECORD = /^v=spf1\b/iu
const REGEX_SPF_ALL_MECHANISM = /(?:^|\s)([~+\-?]all)(?:\s|$)/iu
const REGEX_DMARC_RECORD = /^v=dmarc1\b/iu
const REGEX_DMARC_POLICY = /\bp\s*=\s*([a-z]+)/iu
const REGEX_CERT_DNS_PREFIX = /^DNS:/u

const REGEX_AT_PREFIX = /^@/u
const REGEX_HTTP_URL = /https?:\/\/[^\s)\]]+/iu
const REGEX_LOREM_IPSUM = /\blorem\s+ipsum\b/iu
const REGEX_BUTTON_CLASS = /\b(?:btn|button|cta)\b/iu
const REGEX_JAVASCRIPT_PROTOCOL = /^javascript:/iu
const REGEX_FILE_EXTENSION = /\.([a-z0-9]{2,5})$/u
const REGEX_URL_QUERY_OR_HASH = /[?#]/u
const REGEX_ROBOTS_NOINDEX = /\bnoindex\b/u
const REGEX_ROBOTS_NOFOLLOW = /\bnofollow\b/u
const REGEX_NOISE_WEBGL_DRIVER = /^\[\.(?:WebGL|ANGLE|SwiftShader)/iu
const REGEX_NOISE_GL_DRIVER = /\bGL Driver Message\b/iu
const REGEX_NOISE_GPU_STALL = /\bGPU stall due to ReadPixels\b/iu
const REGEX_NOISE_NO_REPEAT = /\(this message will no longer repeat\)$/iu
const REGEX_SERVER_VERSION_SLASH = /\/[\d.]+/u
const REGEX_SERVER_SOFTWARE_NAME =
  /\b(?:apache|nginx|iis|microsoft-iis|openresty|litespeed|caddy|tomcat|jetty|gunicorn|uvicorn|werkzeug|kestrel|envoy)\b/iu
const REGEX_NON_DIGIT = /\D/gu
const REGEX_SURROUNDING_QUOTES = /^["']|["']$/gu
const REGEX_MAILTO_PREFIX = /^mailto:/iu
const REGEX_TEL_PREFIX = /^tel:\s*/iu
const REGEX_EMAIL = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/giu

const REGEX_SINGLE_WHITESPACE = /\s/gu
const REGEX_HTML_HTTP_URL = /https?:\/\/[^\s"'<>`)]+/giu
const REGEX_ESCAPE_REGEXP = /[.*+?^${}()|[\]\\]/gu

// const BINARY_RESOURCE_TYPES = new Set(['media', 'image', 'font'])

const EXAMPLE_EMAIL_DOMAINS = [
  'example.com',
  'example.org',
  'example.net',
  'domain.com',
  'domain.org',
  'ejemplo.com',
  'ejemplo.org',
  'ejemplo.es',
  'test.com',
  'prueba.com',
  'localhost',
  'invalid',
] as const

// utils
function trimHtmlToByteLimit(html: string, maxBytes: number): { html: string; truncated: boolean } {
  if (Buffer.byteLength(html, 'utf8') <= maxBytes) {
    return { html, truncated: false }
  }

  // Approximate character slice first, then step back until UTF-8 byte length fits
  let end = Math.min(html.length, maxBytes)
  while (end > 0 && Buffer.byteLength(html.slice(0, end), 'utf8') > maxBytes) {
    end = Math.floor(end * 0.9)
  }

  return {
    html: html.slice(0, end),
    truncated: true,
  }
}

function extractUrlFromStack(stack: string | undefined): string | null {
  if (!stack) {
    return null
  }
  const match = stack.match(REGEX_HTTP_URL)
  return match ? match[0] : null
}

const cleanSnippet = (
  value: string | null | undefined,
  maxLen: number,
  options?: { stripHtmlTags?: boolean }
): string | null => {
  if (!value) {
    return null
  }

  const stripHtmlTags = options?.stripHtmlTags ?? false
  const withoutTags = stripHtmlTags ? value.replace(REGEX_HTML_TAG, ' ') : value
  const cleaned = withoutTags.replace(REGEX_WHITESPACE, ' ').trim()

  if (!cleaned) {
    return null
  }

  return cleaned.length > maxLen ? `${cleaned.slice(0, maxLen - 3)}...` : cleaned
}

function isBrowserOrDriverNoise(messageText: string | null): boolean {
  if (!messageText) {
    return false
  }
  const text = messageText.trim()

  return (
    REGEX_NOISE_WEBGL_DRIVER.test(text) ||
    REGEX_NOISE_GL_DRIVER.test(text) ||
    REGEX_NOISE_GPU_STALL.test(text) ||
    REGEX_NOISE_NO_REPEAT.test(text)
  )
}

function pushConsoleEntry(
  targetList: ScanConsoleMessage[],
  next: Omit<ScanConsoleMessage, 'count'>
): void {
  const existing = targetList.find(
    item =>
      item.message === next.message &&
      item.source === next.source &&
      item.line === next.line &&
      item.column === next.column
  )

  if (existing) {
    existing.count += 1
  } else {
    targetList.push({ ...next, count: 1 })
  }
}

function flattenTxtRecords(records: string[][] | null): string[] {
  if (!records) {
    return []
  }
  return records.map(chunks => chunks.join('').trim()).filter(Boolean)
}

function parseSpfFromTxt(txtRecords: string[]): ScanDnsEmailAuthSummary['spf'] {
  const spfRecord = txtRecords.find(r => REGEX_SPF_RECORD.test(r.trim())) ?? null
  if (!spfRecord) {
    return { present: false, record: null, policy: null }
  }
  const allMatch = spfRecord.match(REGEX_SPF_ALL_MECHANISM)
  return {
    present: true,
    record: spfRecord,
    policy: allMatch?.[1] ?? null,
  }
}

function parseDmarcFromTxt(txtRecords: string[]): ScanDnsEmailAuthSummary['dmarc'] {
  const dmarcRecord = txtRecords.find(r => REGEX_DMARC_RECORD.test(r.trim())) ?? null
  if (!dmarcRecord) {
    return { present: false, record: null, policy: null }
  }
  const pMatch = dmarcRecord.match(REGEX_DMARC_POLICY)
  return {
    present: true,
    record: dmarcRecord,
    policy: pMatch?.[1]?.toLowerCase() ?? null,
  }
}

// biome-ignore lint/suspicious/useAwait: return promise
async function inspectTlsCertificate(
  hostname: string,
  port = 443
): Promise<{
  ipAddress: string | null
  tls: ScanInfrastructureData['tls']
}> {
  return new Promise(resolve => {
    const emptyResult = {
      ipAddress: null as string | null,
      tls: {
        issuer: null,
        subjectName: null,
        protocol: null,
        validFrom: null,
        validTo: null,
      },
    }

    const socket = tls.connect(
      {
        host: hostname,
        port,
        servername: hostname,
        timeout: 5000,
      },
      () => {
        try {
          const cert = socket.getPeerCertificate(false)
          const protocol = socket.getProtocol() ?? null
          const remoteAddress = socket.remoteAddress ?? null

          const issuerParts: string[] = []
          if (cert?.issuer?.O) {
            issuerParts.push(cert.issuer.O)
          }
          if (cert?.issuer?.CN) {
            issuerParts.push(cert.issuer.CN)
          }

          const subjectName =
            cert?.subject?.CN ??
            (typeof cert?.subjectaltname === 'string'
              ? (cert.subjectaltname.replace(REGEX_CERT_DNS_PREFIX, '').split(',')[0]?.trim() ??
                null)
              : null)

          socket.end()
          resolve({
            ipAddress: remoteAddress,
            tls: {
              issuer: issuerParts.length > 0 ? Array.from(new Set(issuerParts)).join(' - ') : null,
              subjectName,
              protocol,
              validFrom: cert?.valid_from ? new Date(cert.valid_from).toISOString() : null,
              validTo: cert?.valid_to ? new Date(cert.valid_to).toISOString() : null,
            },
          })
        } catch {
          socket.destroy()
          resolve(emptyResult)
        }
      }
    )

    socket.on('timeout', () => {
      socket.destroy()
      resolve(emptyResult)
    })

    socket.on('error', () => {
      socket.destroy()
      resolve(emptyResult)
    })
  })
}

async function queryDnssecViaDoh(hostname: string): Promise<{
  enabled: boolean
  adFlag: boolean | null
  hasDnskey: boolean | null
  hasDs: boolean | null
}> {
  try {
    const url = `https://dns.google/resolve?name=${encodeURIComponent(hostname)}&type=A&do=1`

    const res = await fetch(url, {
      headers: { Accept: 'application/dns-json' },
      signal: AbortSignal.timeout(4000),
    })

    if (!res.ok) {
      return { enabled: false, adFlag: null, hasDnskey: null, hasDs: null }
    }

    const data = (await res.json()) as {
      // biome-ignore lint/style/useNamingConvention: DNS Response
      Status?: number
      // biome-ignore lint/style/useNamingConvention: DNS Response
      AD?: boolean
      // biome-ignore lint/style/useNamingConvention: DNS Response
      Answer?: { type?: number }[]
    }

    const adFlag = typeof data.AD === 'boolean' ? data.AD : null

    return {
      enabled: adFlag === true,
      adFlag,
      hasDnskey: null,
      hasDs: null,
    }
  } catch {
    return { enabled: false, adFlag: null, hasDnskey: null, hasDs: null }
  }
}

async function inspectDnsRecords(hostname: string): Promise<ScanDnsAnalysisData> {
  const safeCall = async <T>(fn: () => Promise<T>, fallback: T): Promise<T> => {
    try {
      return await fn()
    } catch {
      return fallback
    }
  }

  const [a, aaaa, ns, mx, txtRaw, caa, dmarcTxtRaw, wildcardA, wildcardAaaa, dnssec] =
    await Promise.all([
      safeCall(() => resolve4(hostname), []),
      safeCall(() => resolve6(hostname), []),
      safeCall(() => resolveNs(hostname), []),
      safeCall(() => resolveMx(hostname), []),
      safeCall(() => resolveTxt(hostname), null),
      safeCall(() => resolveCaa(hostname), []),
      safeCall(() => resolveTxt(`_dmarc.${hostname}`), null),
      safeCall(() => resolve4(`*.${hostname}`), []),
      safeCall(() => resolve6(`*.${hostname}`), []),
      queryDnssecViaDoh(hostname),
    ])

  const txt = flattenTxtRecords(txtRaw)
  const dmarcTxt = flattenTxtRecords(dmarcTxtRaw)

  const dkimChecks = await Promise.all(
    COMMON_DKIM_SELECTORS.map(async selector => {
      const records = await safeCall(() => resolveTxt(`${selector}._domainkey.${hostname}`), null)
      const joined = flattenTxtRecords(records)
      return joined.length > 0 ? `${selector}: ${joined[0]}` : null
    })
  )
  const dkimFound = dkimChecks.filter((item): item is string => Boolean(item))

  const sortedMx: ScanDnsMxRecord[] = [...mx]
    .sort((x, y) => x.priority - y.priority)
    .map(item => ({
      exchange: item.exchange,
      priority: item.priority,
    }))

  const mappedCaa: ScanDnsCaaRecord[] = []

  for (const item of caa) {
    for (const key of CAA_TAG_KEYS) {
      const val = item[key]
      if (typeof val === 'string' && val.length > 0) {
        mappedCaa.push({
          critical: item.critical,
          tag: key,
          value: val,
        })
      }
    }
  }

  const hasWildcardRecord = Boolean(wildcardA.length > 0 || wildcardAaaa.length > 0)

  return {
    host: hostname,
    records: {
      a,
      aaaa,
      ns,
      mx: sortedMx,
      caa: mappedCaa,
    },
    dnssec,
    emailAuth: {
      spf: parseSpfFromTxt(txt),
      dkim: {
        present: dkimFound.length > 0,
        selectorsChecked: [...COMMON_DKIM_SELECTORS],
        recordsFound: dkimFound,
      },
      dmarc: parseDmarcFromTxt(dmarcTxt),
    },
    hasWildcardRecord,
  }
}

function isLeakyServerHeader(value: string): boolean {
  const trimmed = value.trim()
  if (!trimmed) {
    return false
  }

  return REGEX_SERVER_VERSION_SLASH.test(trimmed) || REGEX_SERVER_SOFTWARE_NAME.test(trimmed)
}

const normalizeTargets = (targets: unknown): string[] => {
  if (!Array.isArray(targets)) {
    return []
  }
  return targets
    .flat(2)
    .map(item => (typeof item === 'string' ? item.trim() : String(item ?? '').trim()))
    .filter(Boolean)
}

function hasSubdomain(rawUrl: string): boolean {
  const { hostname, isIcann, subdomain } = parse(rawUrl)

  // Ignore invalid URLs, IPs, localhost, or private/non-ICANN hosts
  if (!(hostname && isIcann)) {
    return false
  }

  return Boolean(subdomain)
}

function toSingleEntryRecords(countsMap: Map<string, number>): Record<string, number>[] {
  return Array.from(countsMap.entries())
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([key, count]) => ({ [key]: count }))
}

function maskEmailAddress(rawEmail: string): string | null {
  const normalized = rawEmail.trim().toLowerCase()
  const atIndex = normalized.indexOf('@')
  if (atIndex <= 0) {
    return null
  }

  const localPart = normalized.slice(0, atIndex)
  const domainPart = normalized.slice(atIndex + 1)
  if (!domainPart?.includes('.')) {
    return null
  }

  const firstChar = localPart[0]
  if (!firstChar) {
    return null
  }

  return `${firstChar}***@${domainPart}`
}

export function maskPhone(phone: string, visibleDigits = 4, mask = '***'): string {
  const digits = phone.replace(REGEX_NON_DIGIT, '')
  if (digits.length <= visibleDigits) {
    return digits ? `${mask}${digits}` : ''
  }
  return `${mask}${digits.slice(-visibleDigits)}`
}

function isBenignAbortedMedia(request: {
  resourceType: () => string
  url: () => string
  failure: () => { errorText?: string } | null
}): boolean {
  const errorText = request.failure()?.errorText ?? ''
  if (!errorText.includes('ERR_ABORTED')) {
    return false
  }

  const isMediaType = request.resourceType() === 'media'
  const isVideoFile = REGEX_VIDEO_FILE.test(request.url())
  return isMediaType || isVideoFile
}

function extractJsonLdTypes(rawBlocks: string[]): string[] {
  const types = new Set<string>()

  const collectFromNode = (node: unknown) => {
    if (!node || typeof node !== 'object') {
      return
    }

    if (Array.isArray(node)) {
      for (const item of node) {
        collectFromNode(item)
      }
      return
    }

    const record = node as Record<string, unknown>
    const rawType = record['@type']

    if (typeof rawType === 'string' && rawType.trim()) {
      types.add(rawType.trim().replace(REGEX_AT_PREFIX, ''))
    } else if (Array.isArray(rawType)) {
      for (const item of rawType) {
        if (typeof item === 'string' && item.trim()) {
          types.add(item.trim().replace(REGEX_AT_PREFIX, ''))
        }
      }
    }

    if (record['@graph']) {
      collectFromNode(record['@graph'])
    }
  }

  for (const raw of rawBlocks) {
    try {
      collectFromNode(JSON.parse(raw))
    } catch {
      // Ignore malformed JSON-LD blocks.
    }
  }

  return Array.from(types)
}

function resolveOptionalUrl(rawValue: string | null, baseUrl: string): string | null {
  const trimmed = rawValue?.trim()
  if (!trimmed) {
    return null
  }
  try {
    return new URL(trimmed, baseUrl).toString()
  } catch {
    return trimmed
  }
}

function hasValidCorsHeaders(headers: Record<string, string>): boolean {
  const acao = headers['access-control-allow-origin']?.trim()
  if (!acao) {
    return false
  }

  const isValidOrigin =
    acao === '*' ||
    (() => {
      try {
        const parsed = new URL(acao)
        return parsed.protocol === 'http:' || parsed.protocol === 'https:'
      } catch {
        return false
      }
    })()

  if (!isValidOrigin) {
    return false
  }

  const creds = headers['access-control-allow-credentials']?.trim().toLowerCase()
  if (creds === 'true' && acao === '*') {
    return false
  }

  return true
}

async function checkPublicFileSinglePathExists(
  initialUrl: string,
  userAgent: string,
  pinnedHostIps?: Map<string, string>
): Promise<boolean | null> {
  let currentUrl: string
  try {
    const startTarget = await resolvePublicTarget(initialUrl)
    const existingPin = pinnedHostIps?.get(startTarget.host)
    if (existingPin && existingPin !== startTarget.pinnedIp) {
      return null
    }
    pinnedHostIps?.set(startTarget.host, startTarget.pinnedIp ?? '0')
    startTarget.parsed.hash = ''
    currentUrl = startTarget.parsed.toString()
  } catch {
    return null
  }

  const visited = new Set<string>([currentUrl])

  for (let redirects = 0; redirects <= MAX_PUBLIC_FILE_REDIRECTS; redirects++) {
    let response: Response

    try {
      response = await fetch(currentUrl, {
        method: 'GET',
        redirect: 'manual',
        signal: AbortSignal.timeout(RESOURCE_TIMEOUT),
        headers: {
          'User-Agent': userAgent,
          Accept: '*/*',
        },
      })
    } catch {
      return null
    }

    const isRedirect = response.status >= 300 && response.status < 400
    if (!isRedirect) {
      await response.body?.cancel().catch(() => undefined)
      return response.status === 200
    }

    await response.body?.cancel().catch(() => undefined)

    if (redirects === MAX_PUBLIC_FILE_REDIRECTS) {
      return null
    }

    const location = response.headers.get('location')
    if (!location) {
      return null
    }

    try {
      const nextUrlObj = new URL(location, currentUrl)
      if (nextUrlObj.protocol !== 'https:') {
        return null
      }
      nextUrlObj.hash = ''

      const nextTarget = await resolvePublicTarget(nextUrlObj.toString())
      const existingPin = pinnedHostIps?.get(nextTarget.host)
      if (existingPin && existingPin !== nextTarget.pinnedIp) {
        return null
      }
      pinnedHostIps?.set(nextTarget.host, nextTarget.pinnedIp ?? '0')

      const nextUrl = nextTarget.parsed.toString()
      if (visited.has(nextUrl)) {
        return null
      }

      visited.add(nextUrl)
      currentUrl = nextUrl
    } catch {
      return null
    }
  }

  return null
}

async function publicFileCandidateExists(
  baseUrl: string,
  paths: readonly string[],
  userAgent: string,
  pinnedHostIps?: Map<string, string>
): Promise<boolean> {
  for (const path of paths) {
    let parsedCandidate: URL
    try {
      parsedCandidate = new URL(path, baseUrl)
    } catch {
      continue
    }

    if (parsedCandidate.protocol !== 'https:') {
      continue
    }

    let target: Awaited<ReturnType<typeof resolvePublicTarget>>
    try {
      target = await resolvePublicTarget(parsedCandidate.toString())
    } catch {
      continue
    }

    // If a host was already pinned during the scan, reject drift to a different IP
    const existingPin = pinnedHostIps?.get(target.host)
    if (existingPin && existingPin !== target.pinnedIp) {
      continue
    }
    pinnedHostIps?.set(target.host, target.pinnedIp ?? '0')

    const result = await checkPublicFileSinglePathExists(
      target.parsed.toString(),
      userAgent,
      pinnedHostIps
    )

    if (result === true) {
      return true
    }
  }

  return false
}

function createEmptyTechStack(): ScanReport['techStack'] {
  return {
    cms: [],
    frameworksAndLibraries: [],
    uiFrameworks: [],
    hostingAndCdn: [],
    webServers: [],
    abTesting: [],
    languagesAndRuntimes: [],
    analytics: [],
    tagManagers: [],
    advertising: [],
    consentManagers: [],
    ecommerce: [],
    payments: [],
    chatAndSupport: [],
    fontProviders: [],
    maps: [],
    videoPlayers: [],
  }
}

function matchesAny(patterns: readonly RegExp[] | undefined, candidates: string[]): boolean {
  if (!patterns || patterns.length === 0 || candidates.length === 0) {
    return false
  }
  return patterns.some(regex => candidates.some(value => regex.test(value)))
}

function detectTechStack(input: TechSignalsInput): ScanReport['techStack'] {
  const result = createEmptyTechStack()
  const sets: Record<TechCategoryKey, Set<string>> = {
    cms: new Set(),
    frameworksAndLibraries: new Set(),
    uiFrameworks: new Set(),
    hostingAndCdn: new Set(),
    webServers: new Set(),
    abTesting: new Set(),
    languagesAndRuntimes: new Set(),
    analytics: new Set(),
    tagManagers: new Set(),
    advertising: new Set(),
    consentManagers: new Set(),
    ecommerce: new Set(),
    payments: new Set(),
    chatAndSupport: new Set(),
    fontProviders: new Set(),
    maps: new Set(),
    videoPlayers: new Set(),
  }

  const htmlList = input.html ? [input.html] : []

  for (const entry of TECH_FINGERPRINTS) {
    const category = entry.category as string
    if (!(category in sets)) {
      continue
    }

    const signals = entry.signals as {
      html?: readonly RegExp[]
      assets?: readonly RegExp[]
      headers?: readonly RegExp[]
      cookies?: readonly RegExp[]
      globals?: readonly RegExp[]
    }

    const matched =
      matchesAny(signals.html, htmlList) ||
      matchesAny(signals.assets, input.assetUrls) ||
      matchesAny(signals.headers, input.headerLines) ||
      matchesAny(signals.cookies, input.cookieNames) ||
      matchesAny(signals.globals, input.globalNames)

    if (matched) {
      sets[category as TechCategoryKey].add(entry.name)
    }
  }

  for (const key of Object.keys(sets) as TechCategoryKey[]) {
    result[key] = Array.from(sets[key])
  }

  return result
}

function normalizeFontFamilyName(rawFontFamily: string): string {
  const firstEntry = rawFontFamily.split(',')[0]?.trim() ?? ''
  const unquoted = firstEntry.replace(REGEX_SURROUNDING_QUOTES, '').trim()
  return unquoted || 'inherit'
}

declare let self: Worker

self.onmessage = async (event: MessageEvent<ScanWorkerInput>) => {
  const { scanId, url, robotsData } = event.data

  const emitEvent = (scanEvent: ScanEvent) => {
    self.postMessage({
      type: 'event',
      event: scanEvent,
    } satisfies ScanWorkerEventMessage)
  }

  const failScan = async (error: string) => {
    await updateScanProgress(scanId, 'failed', error).catch(() => undefined)
    emitEvent(SCAN.events.error)
  }

  let browser: Browser | null = null
  let isClosingBrowser = false

  try {
    browser = await chromium.launch({
      headless: true,
    })

    const context = await browser.newContext({
      userAgent: SCANNER_USER_AGENT,
      viewport: {
        width: 1440,
        height: 810,
      },
      deviceScaleFactor: 1,
      javaScriptEnabled: true,
      ignoreHTTPSErrors: false,
      serviceWorkers: 'block',
    })

    let budgetTransferredBytes = 0
    let budgetFailureMessage: string | null = null

    const initialPins = event.data.pinnedHostIps
    const pinnedHostIps =
      initialPins instanceof Map
        ? new Map(initialPins)
        : new Map<string, string>(Object.entries(initialPins ?? {}))

    const isTransientReset = (err: unknown): boolean => {
      const msg = err instanceof Error ? err.message : String(err)
      return (
        msg.includes('ECONNRESET') ||
        msg.includes('EPIPE') ||
        msg.includes('ETIMEDOUT') ||
        msg.includes('ERR_CONNECTION_RESET')
      )
    }

    // pnpm dev vercel.com input and check error
    await context.route('**/*', async route => {
      const req = route.request()
      const frame = req.frame()
      const targetPage = frame?.page()

      if (!targetPage || targetPage.isClosed()) {
        return
      }

      let settled = false

      const safeAbort = async (errorCode = 'failed') => {
        if (settled || targetPage.isClosed()) {
          return
        }
        settled = true
        try {
          await route.abort(errorCode)
        } catch {
          // Already handled or closing
        }
      }

      const safeFulfill = async (response: APIResponse) => {
        if (settled || targetPage.isClosed()) {
          return
        }
        settled = true
        try {
          await route.fulfill({ response })
        } catch {
          // Already handled or closing
        }
      }

      let target: Awaited<ReturnType<typeof resolvePublicTarget>>
      try {
        target = await resolvePublicTarget(req.url())
      } catch {
        await safeAbort('accessdenied')
        return
      }

      // Pin first validated IP per host during the scan to reduce rebinding windows
      const pinnedIp = pinnedHostIps.get(target.host) ?? target.pinnedIp ?? '0'
      pinnedHostIps.set(target.host, pinnedIp)

      const isMainDocument = req.isNavigationRequest() && frame === targetPage.mainFrame()

      let response: APIResponse
      try {
        response = await route.fetch({ timeout: 15_000 })
      } catch (err) {
        const isRetryableResource =
          isTransientReset(err) &&
          !['media', 'websocket', 'eventsource'].includes(req.resourceType())

        if (isRetryableResource && !targetPage.isClosed()) {
          try {
            response = await route.fetch({ timeout: 15_000 })
          } catch (retryErr) {
            if (!isMainDocument) {
              await safeAbort('failed')
              return
            }
            throw retryErr
          }
        } else if (isMainDocument) {
          throw err
        } else {
          await safeAbort('failed')
          return
        }
      }
      const headers = response.headers()
      const rawContentLength = headers['content-length']?.split(',')[0]?.trim()
      const parsedContentLength = rawContentLength ? Number(rawContentLength) : Number.NaN
      const hasValidContentLength = Number.isFinite(parsedContentLength) && parsedContentLength > 0
      const isDocument = req.resourceType() === 'document'

      if (hasValidContentLength) {
        if (isDocument && parsedContentLength > MAX_DOCUMENT_HTML_BYTES) {
          budgetFailureMessage ??= SCAN.errors.documentTooLarge.message
          await safeAbort('failed')
          return
        }

        if (budgetTransferredBytes + parsedContentLength > MAX_TOTAL_TRANSFERRED_BYTES) {
          budgetFailureMessage ??= SCAN.errors.transferBudgetExceeded.message
          await safeAbort('failed')
          return
        }

        budgetTransferredBytes += parsedContentLength
        await safeFulfill(response)
        return
      }

      // Fallback when Content-Length is omitted (chunked encoding)
      const body = await response.body()
      const contentEncoding = headers['content-encoding']?.toLowerCase() ?? ''
      const isCompressed =
        contentEncoding.includes('gzip') ||
        contentEncoding.includes('br') ||
        contentEncoding.includes('zstd')

      // Estimate wire bytes if compressed so uncompressed JS/HTML doesn't falsely blow the 25MB wire budget
      const estimatedWireBytes = isCompressed ? Math.ceil(body.byteLength * 0.35) : body.byteLength

      if (isDocument && body.byteLength > MAX_DOCUMENT_HTML_BYTES) {
        budgetFailureMessage ??= SCAN.errors.documentTooLarge.message
        await safeAbort('failed')
        return
      }

      if (budgetTransferredBytes + estimatedWireBytes > MAX_TOTAL_TRANSFERRED_BYTES) {
        budgetFailureMessage ??= SCAN.errors.transferBudgetExceeded.message
        await safeAbort('failed')
        return
      }

      budgetTransferredBytes += estimatedWireBytes
      await safeFulfill(response)
    })

    const page = await context.newPage()

    page.setDefaultNavigationTimeout(NAVIGATION_TIMEOUT)
    page.setDefaultTimeout(RESOURCE_TIMEOUT)

    const capturedRequests: CaptureRequest[] = []

    const failedRequests: FailedRequest[] = []

    const httpErrors: HttpError[] = []

    const pageErrors: ScanPageError[] = []

    const consoleErrors: ScanConsoleMessage[] = []

    const consoleWarnings: ScanConsoleMessage[] = []

    let totalRequests = 0
    let requestLimitReached = false
    let insecureNavigationAttempted = false

    const requestIndexed = new Map<PlaywrightRequest, number>()
    const requestMetaBySanitizedUrl = new Map<string, { method: string; resourceType: string }>()

    const cdpSession = await context.newCDPSession(page)

    interface CdpResourceEntry {
      requestId: string
      url: string
      method: string
      resourceType: string
      status: number | null

      transferSize: number | null

      fromCache: boolean
      finalized: boolean
    }

    const cdpEntriesByRequestId = new Map<string, CdpResourceEntry>()

    // Contains completed requests, independently of MAX_CAPTURED_REQUESTS.
    const completedCdpEntries: CdpResourceEntry[] = []

    const finalizeCdpEntry = (entry: CdpResourceEntry) => {
      if (entry.finalized) {
        return
      }

      entry.finalized = true
      completedCdpEntries.push(entry)
    }

    // A redirect can reuse the same CDP request ID.
    // Finalize the previous hop before creating the next one.
    cdpSession.on('Network.requestWillBeSent', event => {
      const previousEntry = cdpEntriesByRequestId.get(event.requestId)

      if (event.redirectResponse && previousEntry) {
        previousEntry.status = event.redirectResponse.status

        const redirectBytes = event.redirectResponse.encodedDataLength

        if (typeof redirectBytes === 'number' && redirectBytes >= 0) {
          previousEntry.transferSize = previousEntry.fromCache ? 0 : redirectBytes
        }

        finalizeCdpEntry(previousEntry)
      }

      const entry: CdpResourceEntry = {
        requestId: event.requestId,
        url: sanitizeUrl(event.request.url),
        method: event.request.method,
        resourceType: event.type?.toLowerCase() ?? 'other',
        status: null,

        transferSize: null,

        fromCache: false,
        finalized: false,
      }

      cdpEntriesByRequestId.set(event.requestId, entry)
    })

    // Response metadata.
    cdpSession.on('Network.responseReceived', event => {
      const entry = cdpEntriesByRequestId.get(event.requestId)

      if (!entry) {
        return
      }

      entry.status = event.response.status
      entry.resourceType = event.type.toLowerCase()

      entry.fromCache ||= Boolean(event.response.fromDiskCache || event.response.fromPrefetchCache)
    })

    // Actual response data chunks.
    //
    // dataLength = resource data size.
    // This is the uncompressed/decoded data length used by DevTools.
    // Do not use encodedDataLength for the decoded value.

    // Resources served from browser cache.
    cdpSession.on('Network.requestServedFromCache', event => {
      const entry = cdpEntriesByRequestId.get(event.requestId)

      if (!entry) {
        return
      }

      entry.fromCache = true
    })

    // Request finished.
    //
    // encodedDataLength = total bytes received for this request.
    // This is the source for the transferred measurement.
    cdpSession.on('Network.loadingFinished', event => {
      const entry = cdpEntriesByRequestId.get(event.requestId)

      if (!entry) {
        return
      }

      entry.transferSize = entry.fromCache ? 0 : Math.max(0, event.encodedDataLength)

      finalizeCdpEntry(entry)

      cdpEntriesByRequestId.delete(event.requestId)
    })

    // Failed requests are not included in the completed-resource totals.
    cdpSession.on('Network.loadingFailed', event => {
      cdpEntriesByRequestId.delete(event.requestId)
    })

    await cdpSession.send('Network.enable')

    // Block insecure requests as before.
    await cdpSession.send('Network.setBlockedURLs', {
      urls: ['http://*'],
    })

    page.on('request', request => {
      try {
        const parsedUrl = new URL(request.url())
        if (parsedUrl.protocol === 'http:') {
          if (request.isNavigationRequest()) {
            insecureNavigationAttempted = true
          }
          return
        }
      } catch {
        return
      }

      if (requestLimitReached) {
        return
      }

      totalRequests++

      const sanitizedUrl = sanitizeUrl(request.url())

      requestMetaBySanitizedUrl.set(sanitizedUrl, {
        method: request.method(),
        resourceType: request.resourceType(),
      })

      if (capturedRequests.length >= MAX_CAPTURED_REQUESTS) {
        requestLimitReached = true
        return
      }

      const index = capturedRequests.length
      requestIndexed.set(request, index)

      capturedRequests.push({
        url: sanitizedUrl,
        method: request.method(),
        resourceType: request.resourceType(),
        status: null,
        failed: false,
        failureText: null,
        transferredBytes: null,
      })
    })

    page.on('console', message => {
      const type = message.type()
      if (type !== 'error' && type !== 'warning') {
        return
      }

      const text = message.text() || null
      if (isBrowserOrDriverNoise(text)) {
        return
      }

      const location = message.location()
      const entry = {
        message: text,
        source: location.url ? sanitizeUrl(location.url) : null,
        line: typeof location.lineNumber === 'number' ? location.lineNumber : null,
        column: typeof location.columnNumber === 'number' ? location.columnNumber : null,
      }

      if (type === 'error') {
        pushConsoleEntry(consoleErrors, entry)
      } else {
        pushConsoleEntry(consoleWarnings, entry)
      }
    })

    page.on('response', response => {
      const request = response.request()
      const sanitizedUrl = sanitizeUrl(request.url())
      const status = response.status()

      if (status >= 400 && httpErrors.length < MAX_ERROR_ENTRIES) {
        const statusText = response.statusText()
        httpErrors.push({
          url: sanitizedUrl,
          method: request.method(),
          status,
          statusText,
          error: statusText ? `${status} ${statusText}` : `HTTP ${status}`,
        })
      }

      const index = requestIndexed.get(request)
      const capturedRequest = index === undefined ? undefined : capturedRequests[index]

      if (!capturedRequest) {
        return
      }

      capturedRequest.status = status
    })

    page.on('requestfailed', request => {
      const rawSanitizedUrl = sanitizeUrl(request.url())
      const sanitizedUrl =
        rawSanitizedUrl.length > 500 ? `${rawSanitizedUrl.slice(0, 500)}...` : rawSanitizedUrl

      const failureText = request.failure()?.errorText ?? 'Request failed'
      const index = requestIndexed.get(request)
      const capturedRequest = index === undefined ? undefined : capturedRequests[index]

      if (capturedRequest) {
        capturedRequest.failed = true
        capturedRequest.failureText = failureText
      }

      if (isBenignAbortedMedia(request)) {
        return
      }

      if (failedRequests.length < MAX_ERROR_ENTRIES) {
        failedRequests.push({
          url: sanitizedUrl,
          method: request.method(),
          error: failureText,
        })
      }
    })

    page.on('pageerror', err => {
      if (pageErrors.length >= MAX_ERROR_ENTRIES) {
        return
      }

      const rawStackUrl = extractUrlFromStack(err.stack)
      const sanitizedStackUrl = rawStackUrl ? sanitizeUrl(rawStackUrl) : null
      const matchedRequest = sanitizedStackUrl
        ? requestMetaBySanitizedUrl.get(sanitizedStackUrl)
        : undefined

      pageErrors.push({
        url: sanitizedStackUrl,
        method: matchedRequest?.method ?? null,
        resourceType: matchedRequest?.resourceType ?? null,
        message: err.message || String(err) || null,
      })
    })

    const inputUrl = new URL(url)
    const sanitizedInputUrl = sanitizeUrl(inputUrl.toString())

    let mainResponse: PlaywrightResponse | null = null

    try {
      const initialTarget = await resolvePublicTarget(url)
      pinnedHostIps.set(initialTarget.host, initialTarget.pinnedIp ?? '0')
    } catch {
      await failScan(SCAN.errors.navigationFailed.message)
      return
    }

    // Navigate to the website. The final document response, after any HTTP redirects.
    try {
      mainResponse = await page.goto(sanitizedInputUrl, {
        waitUntil: 'domcontentloaded',
        timeout: NAVIGATION_TIMEOUT,
      })

      await Promise.race([
        // biome-ignore lint/suspicious/noPlaywrightNetworkidle: wait for media to load
        page.waitForLoadState('networkidle', { timeout: 3000 }).catch(() => undefined),
        new Promise(resolve => setTimeout(resolve, 1500)),
      ])
    } catch {
      await failScan(budgetFailureMessage ?? SCAN.errors.navigationFailed.message)
      return
    }

    // Check if the navigation was redirected to non-HTTPS URL
    if (insecureNavigationAttempted) {
      await failScan(SCAN.errors.insecureRedirect.message)
      return
    }

    if (!mainResponse) {
      await failScan(SCAN.errors.navigationFailed.message)
      return
    }

    const redirectChainReverse: {
      from: string
      to: string
      statusCode: number | null
      location: string | null
    }[] = []

    let redirectRequest = mainResponse.request()

    let redirectLimitReached = false

    for (let i = 0; i < MAX_RECORDED_REDIRECTS; i++) {
      const previousRequest = redirectRequest.redirectedFrom()

      if (!previousRequest) {
        break
      }

      if (i === MAX_RECORDED_REDIRECTS - 1 && previousRequest.redirectedFrom()) {
        redirectLimitReached = true
      }

      const previousResponse = await previousRequest.response()
      const location = previousResponse?.headers().location ?? null

      let resolvedLocation: string | null = null
      if (location) {
        try {
          resolvedLocation = sanitizeUrl(new URL(location, previousRequest.url()).toString())
        } catch {
          resolvedLocation = null
        }
      }

      redirectChainReverse.push({
        from: sanitizeUrl(previousRequest.url()),
        to: sanitizeUrl(redirectRequest.url()),
        statusCode: previousResponse?.status() ?? null,
        location: resolvedLocation,
      })

      redirectRequest = previousRequest
    }

    if (redirectLimitReached) {
      await failScan(SCAN.errors.tooManyRedirects.message)
      return
    }

    if (budgetFailureMessage) {
      await failScan(budgetFailureMessage)
      return
    }

    await updateScanProgress(scanId, 'running')

    // 1. HTTP Section
    const finalUrl = mainResponse.url()
    const finalParsedUrl = new URL(finalUrl)
    const originalHtml = await mainResponse.text()
    const { html: analyzedHtml, truncated: htmlTruncated } = trimHtmlToByteLimit(
      originalHtml,
      MAX_HTML_BYTES
    )

    if (htmlTruncated) {
      await page.setContent(analyzedHtml, {
        waitUntil: 'domcontentloaded',
      })
    }
    const inputHost = inputUrl.hostname
    const finalHost = finalParsedUrl.hostname

    const redirectChain = redirectChainReverse.reverse()

    const responseHeaders = mainResponse.headers()

    const contentEncoding = responseHeaders['content-encoding'] ?? null

    const cacheControl = responseHeaders['cache-control'] ?? null
    const expires = responseHeaders.expires ?? null
    const etag = responseHeaders.etag ?? null
    const lastModified = responseHeaders['last-modified'] ?? null

    const hasNoCacheDirective = Boolean(cacheControl && REGEX_CACHE_NO_CACHE.test(cacheControl))

    const hasPositiveMaxAge = Boolean(
      cacheControl && REGEX_CACHE_POSITIVE_MAX_AGE.test(cacheControl)
    )

    const expiresTimestamp = expires ? Date.parse(expires) : Number.NaN
    const hasValidExpires = Number.isFinite(expiresTimestamp) && expiresTimestamp > Date.now()

    const isCached =
      !hasNoCacheDirective &&
      (hasPositiveMaxAge ||
        Boolean(cacheControl && REGEX_CACHE_PUBLIC.test(cacheControl)) ||
        hasValidExpires ||
        Boolean(etag || lastModified))

    const isCompressed = Boolean(contentEncoding && contentEncoding.toLowerCase() !== 'identity')

    // await Promise.allSettled(Array.from(pendingSizeTasks))
    // Navigation Timing is still useful for the main document.
    // These values are NOT the entire page's resource totals.
    const performanceData = await page.evaluate(() => {
      const navigation = performance.getEntriesByType('navigation')[0] as
        PerformanceNavigationTiming | undefined

      return {
        transferSize: navigation?.transferSize ?? null,
        encodedBodySize: navigation?.encodedBodySize ?? null,

        fetchDurationMs: navigation ? Math.round(navigation.duration) : null,

        ttfbMs: navigation ? Math.round(navigation.responseStart) : null,
      }
    })

    // CDP contains all successfully completed resources,
    // including HTTP error responses such as 404 and 500.
    // These responses transferred bytes and should count.
    const completedCdpRequests = completedCdpEntries

    const totalTransferredBytes = completedCdpRequests.reduce(
      (total, request) => total + Math.max(0, request.transferSize ?? 0),
      0
    )

    const largestResources = [...completedCdpRequests]
      .filter(request => (request.transferSize ?? 0) > 0)
      .sort((a, b) => (b.transferSize ?? 0) - (a.transferSize ?? 0))
      .slice(0, MAX_LARGEST_RESOURCES)
      .map(request => ({
        name: request.url,
        resourceType: request.resourceType,
        transferSize: request.transferSize,
      }))

    const resourceBreakdownMap = new Map<
      ResourceType,
      {
        type: ResourceType
        count: number
        transferredBytes: number
      }
    >()

    for (const request of completedCdpRequests) {
      const type = (request.resourceType || 'other') as ResourceType

      const current = resourceBreakdownMap.get(type) ?? {
        type,
        count: 0,
        transferredBytes: 0,
      }

      current.count++

      current.transferredBytes += Math.max(0, request.transferSize ?? 0)

      resourceBreakdownMap.set(type, current)
    }

    const resourceBreakdown = Array.from(resourceBreakdownMap.values())

    const partyBreakdown = capturedRequests.reduce(
      (result, request) => {
        try {
          const requestUrl = new URL(request.url)
          const isFirstParty = requestUrl.hostname === finalParsedUrl.hostname

          if (isFirstParty) {
            result.firstParty++
          } else {
            result.thirdParty++
          }
        } catch {
          // Ignore URLs that cannot be parsed.
        }

        return result
      },
      {
        firstParty: 0,
        thirdParty: 0,
      }
    )

    const inlineData = await page.evaluate(() => {
      const encoder = new TextEncoder()

      const inlineJsBytes = Array.from(document.scripts)
        .filter(script => !script.src)
        .reduce((total, script) => total + encoder.encode(script.textContent ?? '').byteLength, 0)

      const inlineCssBytes =
        Array.from(document.querySelectorAll('style')).reduce(
          (total, style) => total + encoder.encode(style.textContent ?? '').byteLength,
          0
        ) +
        Array.from(document.querySelectorAll('[style]')).reduce(
          (total, element) =>
            total + encoder.encode(element.getAttribute('style') ?? '').byteLength,
          0
        )

      return {
        inlineJsBytes,
        inlineCssBytes,
      }
    })

    const httpData: ScanReport['http'] = {
      normalizedUrl: sanitizedInputUrl,
      finalUrl: finalParsedUrl.toString(),
      inputHost,
      finalHost,

      scannerUserAgent: SCANNER_USER_AGENT,

      redirectChain,

      isCompressed,
      contentEncoding,
      isCached,
      cacheControl,
      isSubdomain: hasSubdomain(finalUrl),

      transferSize: performanceData.transferSize,
      totalTransferredBytes,
      ttfbMs: performanceData.ttfbMs,

      totalRequests,
      capturedRequestsCount: capturedRequests.length,

      resourceBreakdown,
      partyBreakdown,
      largestResources,
      inlineCssBytes: inlineData.inlineCssBytes,
      inlineJsBytes: inlineData.inlineJsBytes,

      failedRequests,
      httpErrors,
      pageErrors,
    }

    emitEvent(SCAN.events.http)

    // 3. Metadata

    const rawMetadata = await page.evaluate(
      ({ REGEX_WHITESPACE, REGEX_JAVASCRIPT }) => {
        const resolveUrl = (raw: string | null | undefined): string | null => {
          const trimmed = raw?.trim()
          if (!trimmed || trimmed.startsWith('#')) {
            return null
          }

          try {
            const resolved = new URL(trimmed, document.baseURI)
            if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') {
              return null
            }
            return resolved.toString()
          } catch {
            return null
          }
        }

        const cleanText = (value: string | null | undefined): string | null => {
          const normalized = value?.replace(REGEX_WHITESPACE, ' ').trim()
          return normalized ? normalized : null
        }

        const doctypeNode = document.doctype
        const doctype = doctypeNode
          ? `<!DOCTYPE ${doctypeNode.name}${doctypeNode.publicId ? ` PUBLIC "${doctypeNode.publicId}"` : ''}${!doctypeNode.publicId && doctypeNode.systemId ? ` SYSTEM "${doctypeNode.systemId}"` : ''}>`
          : null

        const htmlEl = document.documentElement
        const htmlLang = cleanText(htmlEl.getAttribute('lang'))
        const htmlDir = cleanText(htmlEl.getAttribute('dir'))

        const getMeta = (attr: 'name' | 'property', key: string): string | null => {
          const target = key.toLowerCase()
          const el = Array.from(document.querySelectorAll(`meta[${attr}]`)).find(
            node => (node.getAttribute(attr) ?? '').trim().toLowerCase() === target
          )
          return cleanText(el?.getAttribute('content'))
        }

        const basic = {
          title: cleanText(document.title),
          description: getMeta('name', 'description'),

          generator: getMeta('name', 'generator'),

          robots: getMeta('name', 'robots'),
          viewport: getMeta('name', 'viewport'),
        }

        const headLinks = Array.from(document.head.querySelectorAll('link'))

        const canonicalLink = headLinks.find(link =>
          (link.getAttribute('rel') ?? '')
            .toLowerCase()
            .split(REGEX_WHITESPACE)
            .includes('canonical')
        )

        const hasAlternateRels = headLinks.some(link =>
          (link.getAttribute('rel') ?? '')
            .toLowerCase()
            .split(REGEX_WHITESPACE)
            .includes('alternate')
        )

        const hasHreflangRels = headLinks.some(link =>
          Boolean(link.getAttribute('hreflang')?.trim())
        )

        const manifestLink = headLinks.find(link =>
          (link.getAttribute('rel') ?? '')
            .toLowerCase()
            .split(REGEX_WHITESPACE)
            .includes('manifest')
        )

        const hasRelToken = (link: Element, token: string): boolean =>
          (link.getAttribute('rel') ?? '').toLowerCase().split(REGEX_WHITESPACE).includes(token)

        const headMetaElements = Array.from(document.head.querySelectorAll('meta'))

        const iconLinks = headLinks.filter(link => {
          if (hasRelToken(link, 'icon')) {
            return true
          }
          const rel = (link.getAttribute('rel') ?? '').toLowerCase()
          return rel.includes('shortcut') && rel.includes('icon')
        })

        const getMedia = (link: Element) =>
          (link.getAttribute('media') ?? '').toLowerCase().replace(/\s+/gu, '')

        const darkFaviconLink = iconLinks.find(link =>
          getMedia(link).includes('(prefers-color-scheme:dark)')
        )

        const lightFaviconLink =
          iconLinks.find(link => getMedia(link).includes('(prefers-color-scheme:light)')) ??
          iconLinks.find(link => !getMedia(link)) ??
          iconLinks[0]

        const appleTouchLink = headLinks.find(
          link =>
            hasRelToken(link, 'apple-touch-icon') ||
            hasRelToken(link, 'apple-touch-icon-precomposed')
        )

        const baseUrl = document.baseURI

        const resolveIconUrl = (
          el: HTMLLinkElement | undefined | null,
          attr: 'href' | 'content'
        ): string | null => {
          const raw = el?.getAttribute(attr)?.trim()
          if (!raw || raw.startsWith('#')) {
            return null
          }

          try {
            const resolved = new URL(raw, baseUrl)
            if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') {
              return null
            }
            return resolved.toString()
          } catch {
            return null
          }
        }

        const icons = {
          favicon: resolveIconUrl(lightFaviconLink, 'href'),
          faviconDark: resolveIconUrl(darkFaviconLink, 'href'),
          appleTouch: resolveIconUrl(appleTouchLink, 'href'),
        }

        const hasPreconnectLinks = headLinks.some(link => {
          const rels = (link.getAttribute('rel') ?? '').toLowerCase().split(REGEX_WHITESPACE)
          return rels.includes('preconnect') || rels.includes('dns-prefetch')
        })

        const hasPreloadLinks = headLinks.some(link => {
          const rels = (link.getAttribute('rel') ?? '').toLowerCase().split(REGEX_WHITESPACE)
          return rels.includes('preload') || rels.includes('modulepreload')
        })

        const openGraph = {
          title: getMeta('property', 'og:title'),
          description: getMeta('property', 'og:description'),
          type: getMeta('property', 'og:type'),
          url: resolveUrl(getMeta('property', 'og:url')),
          siteName: getMeta('property', 'og:site_name'),
          locale: getMeta('property', 'og:locale'),
          imageUrl: resolveUrl(
            getMeta('property', 'og:image') ?? getMeta('property', 'og:image:url')
          ),
          videoUrl: resolveUrl(
            getMeta('property', 'og:video') ?? getMeta('property', 'og:video:url')
          ),
        }

        const twitter = {
          card: getMeta('name', 'twitter:card') ?? getMeta('property', 'twitter:card'),
          title: getMeta('name', 'twitter:title') ?? getMeta('property', 'twitter:title'),
          description:
            getMeta('name', 'twitter:description') ?? getMeta('property', 'twitter:description'),
          site: getMeta('name', 'twitter:site') ?? getMeta('property', 'twitter:site'),
          creator: getMeta('name', 'twitter:creator') ?? getMeta('property', 'twitter:creator'),
          imageUrl: resolveUrl(
            getMeta('name', 'twitter:image') ?? getMeta('property', 'twitter:image')
          ),
          playerUrl: resolveUrl(
            getMeta('name', 'twitter:player') ?? getMeta('property', 'twitter:player')
          ),
          playerWidth:
            getMeta('name', 'twitter:player:width') ?? getMeta('property', 'twitter:player:width'),
          playerHeight:
            getMeta('name', 'twitter:player:height') ??
            getMeta('property', 'twitter:player:height'),
        }
        const getBotDirective = (botName: string): string | null => {
          const target = botName.toLowerCase()
          const match = headMetaElements.find(
            el => (el.getAttribute('name') ?? '').trim().toLowerCase() === target
          )
          return cleanText(match?.getAttribute('content'))
        }

        const knownBotNames = new Set(['robots', 'googlebot', 'bingbot', 'slurp'])
        const otherBotContents = headMetaElements
          .filter(el => {
            const name = (el.getAttribute('name') ?? '').trim().toLowerCase()
            return Boolean(name) && !knownBotNames.has(name) && name.includes('bot')
          })
          .map(el => cleanText(el.getAttribute('content')))
          .filter((value): value is string => Boolean(value))

        const robotsMeta = {
          content: getBotDirective('robots'),
          googlebot: getBotDirective('googlebot'),
          bingbot: getBotDirective('bingbot'),
          slurp: getBotDirective('slurp'),
          otherBots: otherBotContents.length > 0 ? otherBotContents.join('; ') : null,
        }

        const jsonLdRawBlocks = Array.from(
          document.querySelectorAll('script[type="application/ld+json"]')
        )
          .map(script => script.textContent ?? '')
          .filter(text => text.trim().length > 0)

        // Track duplicate metadata attributes and link hrefs strictly inside <head>
        const metaAttributeCounts = new Map<string, number>()

        for (const el of headMetaElements) {
          const name = cleanText(el.getAttribute('name'))?.toLowerCase()
          const property = cleanText(el.getAttribute('property'))?.toLowerCase()
          const httpEquiv = cleanText(el.getAttribute('http-equiv'))?.toLowerCase()
          const attrKey = name
            ? `name:${name}`
            : property
              ? `property:${property}`
              : httpEquiv
                ? `http-equiv:${httpEquiv}`
                : null

          if (attrKey) {
            metaAttributeCounts.set(attrKey, (metaAttributeCounts.get(attrKey) ?? 0) + 1)
          }
        }

        // Inside page.evaluate(...) for metadata:
        const metaPairCounts = new Map<
          string,
          { attribute: string; content: string; count: number }
        >()

        for (const meta of Array.from(document.querySelectorAll('meta'))) {
          const attrName =
            meta.getAttribute('name')?.trim().toLowerCase() ||
            meta.getAttribute('property')?.trim().toLowerCase() ||
            meta.getAttribute('http-equiv')?.trim().toLowerCase() ||
            null

          const rawContent = meta.getAttribute('content')
          const normalizedContent = rawContent
            ? rawContent.replace(REGEX_WHITESPACE, ' ').trim()
            : ''

          if (!(attrName && normalizedContent)) {
            continue
          }

          const key = `${attrName}\u0000${normalizedContent}`
          const existing = metaPairCounts.get(key)
          if (existing) {
            existing.count++
          } else {
            metaPairCounts.set(key, {
              attribute: attrName,
              content: normalizedContent,
              count: 1,
            })
          }
        }

        const duplicateMetaEntries = Array.from(metaPairCounts.values()).filter(
          entry => entry.count > 1
        )

        const linkExactCounts = new Map<string, number>()

        for (const el of Array.from(document.querySelectorAll('head link[href]'))) {
          const rawHref = el.getAttribute('href')?.trim()
          if (!rawHref || rawHref.startsWith('#') || REGEX_JAVASCRIPT.test(rawHref)) {
            continue
          }

          try {
            const resolved = new URL(rawHref, document.baseURI)
            if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') {
              continue
            }
            resolved.hash = ''
            const fullUrl = resolved.toString()
            linkExactCounts.set(fullUrl, (linkExactCounts.get(fullUrl) ?? 0) + 1)
          } catch {
            // Ignore malformed URLs
          }
        }

        const linkUrlCounts = new Map<string, number>()

        for (const link of headLinks) {
          const href = link.getAttribute('href')?.trim()
          if (!href) {
            continue
          }
          linkUrlCounts.set(href, (linkUrlCounts.get(href) ?? 0) + 1)
        }

        return {
          document: {
            doctype,
            htmlLang,
            htmlDir,
          },
          basic,
          themeColor: getMeta('name', 'theme-color'),
          colorScheme: getMeta('name', 'color-scheme'),
          canonical: {
            rawUrl: resolveUrl(canonicalLink?.getAttribute('href') ?? null),
            hasAlternateRels,
            hasHreflangRels,
          },
          openGraph,
          twitter,
          robots: robotsMeta,
          hasPreconnectLinks,
          hasPreloadLinks,
          rawManifestUrl: resolveUrl(manifestLink?.getAttribute('href') ?? null),
          icons,
          jsonLdRawBlocks,

          duplicateMetaEntries,
        }
      },
      { REGEX_WHITESPACE, REGEX_JAVASCRIPT }
    )

    const resolvedCanonical = resolveOptionalUrl(rawMetadata.canonical.rawUrl, finalUrl)
    const resolvedOgUrl = resolveOptionalUrl(rawMetadata.openGraph.url, finalUrl)
    const resolvedOgImage = resolveOptionalUrl(rawMetadata.openGraph.imageUrl, finalUrl)
    const resolvedOgVideo = resolveOptionalUrl(rawMetadata.openGraph.videoUrl, finalUrl)
    const resolvedTwitterImage = resolveOptionalUrl(rawMetadata.twitter.imageUrl, finalUrl)
    const resolvedTwitterPlayer = resolveOptionalUrl(rawMetadata.twitter.playerUrl, finalUrl)

    const resolvedManifestUrl = resolveOptionalUrl(rawMetadata.rawManifestUrl, finalUrl)

    const resolvedFaviconIcon = resolveOptionalUrl(rawMetadata.icons.favicon, finalUrl)
    const resolvedFaviconIconDark = resolveOptionalUrl(rawMetadata.icons.faviconDark, finalUrl)
    const resolvedAppleTouchIcon = resolveOptionalUrl(rawMetadata.icons.appleTouch, finalUrl)

    const parseDimension = (raw: string | null | undefined): number | null => {
      const trimmed = raw?.trim()
      if (!trimmed) {
        return null
      }
      const parsed = Number.parseInt(trimmed, 10)
      return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null
    }

    const metadataData: ScanReport['metadata'] = {
      document: rawMetadata.document,
      basic: rawMetadata.basic,
      canonical: {
        url: resolvedCanonical ? sanitizeUrl(resolvedCanonical) : null,

        hasHreflangRels: rawMetadata.canonical.hasHreflangRels,
      },
      openGraph: {
        ...rawMetadata.openGraph,
        url: resolvedOgUrl ? sanitizeUrl(resolvedOgUrl) : null,
        imageUrl: resolvedOgImage ? sanitizeUrl(resolvedOgImage) : null,
        videoUrl: resolvedOgVideo ? sanitizeUrl(resolvedOgVideo) : null,
      },
      twitter: {
        ...rawMetadata.twitter,
        imageUrl: resolvedTwitterImage ? sanitizeUrl(resolvedTwitterImage) : null,
        playerUrl: resolvedTwitterPlayer ? sanitizeUrl(resolvedTwitterPlayer) : null,
        playerWidth: parseDimension(rawMetadata.twitter.playerWidth),
        playerHeight: parseDimension(rawMetadata.twitter.playerHeight),
      },
      robots: rawMetadata.robots,
      hasPreconnectLinks: rawMetadata.hasPreconnectLinks,
      hasPreloadLinks: rawMetadata.hasPreloadLinks,
      manifestUrl: resolvedManifestUrl ? sanitizeUrl(resolvedManifestUrl) : null,
      icons: {
        favicon: resolvedFaviconIcon ? sanitizeUrl(resolvedFaviconIcon) : null,
        faviconDark: resolvedFaviconIconDark ? sanitizeUrl(resolvedFaviconIconDark) : null,
        appleTouch: resolvedAppleTouchIcon ? sanitizeUrl(resolvedAppleTouchIcon) : null,
      },
      jsonLdTypes: extractJsonLdTypes(rawMetadata.jsonLdRawBlocks),
      duplicated: rawMetadata.duplicateMetaEntries.map(({ attribute, content, count }) => ({
        attribute,
        content,
        count,
      })),
    }

    emitEvent(SCAN.events.metadata)

    // 4. Public files
    const rawBaseUrl = finalUrl || sanitizedInputUrl
    let publicFileBaseUrl = rawBaseUrl

    try {
      const parsed = new URL(rawBaseUrl)
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        publicFileBaseUrl = parsed.origin
      }
    } catch {
      // Keep rawBaseUrl
    }

    const candidateChecks = await Promise.all(
      PUBLIC_FILE_CANDIDATES.filter(
        candidate => candidate.name !== 'Robots' && candidate.name !== 'Manifest'
      ).map(async candidate => ({
        name: candidate.name,
        exists: await publicFileCandidateExists(
          publicFileBaseUrl,
          candidate.paths,
          SCANNER_USER_AGENT,
          pinnedHostIps
        ),
      }))
    )

    const existingPublicFiles: string[] = []
    const missingPublicFiles: string[] = []

    for (const item of candidateChecks) {
      if (item.exists) {
        existingPublicFiles.push(item.name)
      } else {
        missingPublicFiles.push(item.name)
      }
    }

    const robotsFound = robotsData.availability === 'available'
    const manifestFound = Boolean(metadataData.manifestUrl)
    const robotsCandidateName =
      PUBLIC_FILE_CANDIDATES.find(candidate => candidate.name === 'Robots')?.name ?? 'Robots'
    const manifestCandidateName =
      PUBLIC_FILE_CANDIDATES.find(candidate => candidate.name === 'Manifest')?.name ?? 'Manifest'

    const publicFilesData: ScanReport['publicFiles'] = {
      existing: [
        ...existingPublicFiles,
        ...(robotsFound ? [robotsCandidateName] : []),
        ...(manifestFound ? [manifestCandidateName] : []),
      ],
      missing: [
        ...missingPublicFiles,
        ...(robotsFound ? [] : [robotsCandidateName]),
        ...(manifestFound ? [] : [manifestCandidateName]),
      ],
    }

    emitEvent(SCAN.events.publicFiles)

    const pageTechSignals = await page.evaluate(
      ({ REGEX_WHITESPACE }) => {
        const htmlSample = (document.documentElement?.outerHTML ?? '').slice(0, 250_000)

        const globalKeys = Object.getOwnPropertyNames(window).slice(0, 2000)
        const classTokens = Array.from(document.querySelectorAll('[class]'))
          .slice(0, 200)
          .flatMap(el => (el.getAttribute('class') ?? '').split(REGEX_WHITESPACE))
          .filter(Boolean)

        const customPropNames: string[] = []
        try {
          for (const sheet of Array.from(document.styleSheets)) {
            let rules: CSSRuleList | null = null
            try {
              rules = sheet.cssRules
            } catch {
              continue
            }
            if (!rules) {
              continue
            }
            for (const rule of Array.from(rules)) {
              if (rule instanceof CSSStyleRule) {
                for (const prop of rule.style) {
                  if (prop.startsWith('--tw-')) {
                    customPropNames.push(prop)
                    break
                  }
                }
              }
              if (customPropNames.length > 0) {
                break
              }
            }
            if (customPropNames.length > 0) {
              break
            }
          }
        } catch {
          // Ignore stylesheet access restrictions.
        }

        return {
          html: htmlSample,
          globalNames: Array.from(new Set([...globalKeys, ...classTokens, ...customPropNames])),
        }
      },
      { REGEX_WHITESPACE }
    )

    const contextCookies = await context.cookies().catch(() => [])
    const cookieNames = contextCookies.map(cookie => cookie.name)

    const headerLines = Object.entries(responseHeaders).map(([key, value]) => `${key}: ${value}`)

    const assetUrls = Array.from(
      new Set([...capturedRequests.map(req => req.url), ...largestResources.map(res => res.name)])
    )

    const techStackData = detectTechStack({
      html: pageTechSignals.html,
      assetUrls,
      headerLines,
      cookieNames,
      globalNames: pageTechSignals.globalNames,
    })

    emitEvent(SCAN.events.techStack)

    const rawStyle = await page.evaluate(
      ({ REGEX_WHITESPACE }) => {
        const isTransparentOrEmpty = (color: string | null | undefined): boolean => {
          if (!color) {
            return true
          }
          const normalized = color.trim().toLowerCase()
          return (
            normalized === '' ||
            normalized === 'transparent' ||
            normalized === 'rgba(0, 0, 0, 0)' ||
            normalized === 'rgba(0,0,0,0)' ||
            normalized === 'none' ||
            normalized === 'inherit' ||
            normalized === 'initial' ||
            normalized === 'currentcolor'
          )
        }

        const getDirectTextLength = (el: Element): number => {
          let count = 0
          for (const node of Array.from(el.childNodes)) {
            if (node.nodeType === Node.TEXT_NODE) {
              const text = (node.textContent ?? '').replace(REGEX_WHITESPACE, ' ').trim()
              count += text.length
            }
          }
          return count
        }

        const fontStats = new Map<string, { usageCharacters: number; stacks: Set<string> }>()
        const fontSizeStats = new Map<string, number>()
        const fontWeightStats = new Map<string, number>()
        const lineHeightStats = new Map<string, number>()

        const textColors = new Set<string>()
        const backgroundColors = new Set<string>()
        const borderColors = new Set<string>()

        let totalTextCharacters = 0

        const elements = Array.from(document.querySelectorAll('body *')).slice(0, 1500)

        for (const el of elements) {
          const style = getComputedStyle(el)
          const charCount = getDirectTextLength(el)
          const weight = charCount > 0 ? charCount : 1

          const rawFamily = style.fontFamily.trim()
          if (rawFamily) {
            const existing = fontStats.get(rawFamily) ?? {
              usageCharacters: 0,
              stacks: new Set<string>(),
            }
            existing.usageCharacters += charCount
            existing.stacks.add(rawFamily)
            fontStats.set(rawFamily, existing)
            totalTextCharacters += charCount
          }

          if (style.fontSize) {
            fontSizeStats.set(style.fontSize, (fontSizeStats.get(style.fontSize) ?? 0) + weight)
          }

          if (style.fontWeight) {
            fontWeightStats.set(
              style.fontWeight,
              (fontWeightStats.get(style.fontWeight) ?? 0) + weight
            )
          }

          if (style.lineHeight) {
            lineHeightStats.set(
              style.lineHeight,
              (lineHeightStats.get(style.lineHeight) ?? 0) + weight
            )
          }

          if (!isTransparentOrEmpty(style.color)) {
            textColors.add(style.color.trim())
          }

          if (!isTransparentOrEmpty(style.backgroundColor)) {
            backgroundColors.add(style.backgroundColor.trim())
          }

          for (const borderCol of [
            style.borderTopColor,
            style.borderRightColor,
            style.borderBottomColor,
            style.borderLeftColor,
          ]) {
            if (!isTransparentOrEmpty(borderCol)) {
              borderColors.add(borderCol.trim())
            }
          }
        }

        return {
          totalTextCharacters,
          fontEntries: Array.from(fontStats.entries()).map(([rawStack, data]) => ({
            rawStack,
            usageCharacters: data.usageCharacters,
            stacks: Array.from(data.stacks),
          })),
          fontSizes: Array.from(fontSizeStats.entries())
            .map(([value, usageCharacters]) => ({ value, usageCharacters }))
            .sort((a, b) => b.usageCharacters - a.usageCharacters)
            .slice(0, 30),
          fontWeights: Array.from(fontWeightStats.entries())
            .map(([value, usageCharacters]) => ({ value, usageCharacters }))
            .sort((a, b) => b.usageCharacters - a.usageCharacters)
            .slice(0, 20),
          lineHeights: Array.from(lineHeightStats.entries())
            .map(([value, usageCharacters]) => ({ value, usageCharacters }))
            .sort((a, b) => b.usageCharacters - a.usageCharacters)
            .slice(0, 20),
          colors: {
            text: Array.from(textColors).slice(0, 50),
            background: Array.from(backgroundColors).slice(0, 50),
            border: Array.from(borderColors).slice(0, 50),
          },
        }
      },
      { REGEX_WHITESPACE }
    )

    const mergedFonts = new Map<string, { usageCharacters: number; stacks: Set<string> }>()

    for (const item of rawStyle.fontEntries) {
      const family = normalizeFontFamilyName(item.rawStack)
      const current = mergedFonts.get(family) ?? {
        usageCharacters: 0,
        stacks: new Set<string>(),
      }
      current.usageCharacters += item.usageCharacters
      for (const stack of item.stacks) {
        current.stacks.add(stack)
      }
      mergedFonts.set(family, current)
    }

    const fontFamilies = Array.from(mergedFonts.entries())
      .map(([family, data]) => ({
        family,
        usageCharacters: data.usageCharacters,
        usagePercentage:
          rawStyle.totalTextCharacters > 0
            ? Number(((data.usageCharacters / rawStyle.totalTextCharacters) * 100).toFixed(2))
            : 0,
        stacks: Array.from(data.stacks),
      }))
      .sort((a, b) => b.usageCharacters - a.usageCharacters)

    const styleData: ScanReport['style'] = {
      colorScheme: rawMetadata.colorScheme,
      themeColor: rawMetadata.themeColor,
      fontFamilies,
      colors: rawStyle.colors,
      typography: {
        fontSizes: rawStyle.fontSizes,
        fontWeights: rawStyle.fontWeights,
        lineHeights: rawStyle.lineHeights,
      },
    }

    emitEvent(SCAN.events.style)

    const pageHost = finalParsedUrl.hostname.toLowerCase()
    const rawHtmlForQuality = analyzedHtml.slice(0, MAX_QUALITY_HTML_CHARS)

    const rawDomContent = await page.evaluate(
      ({
        baseUrl,
        currentHost,
        deprecatedTags,
        structuralChecksSource,
        scriptSupportingSelector,
        labelableSelector,
        excludedWordCountSelector,
        voidElements,
        EXAMPLE_EMAIL_DOMAINS,
        REGEX_WHITESPACE,
        REGEX_LOREM_IPSUM,
        REGEX_TEL_PREFIX,
        REGEX_BUTTON_CLASS,
        REGEX_JAVASCRIPT_PROTOCOL,
        REGEX_FILE_EXTENSION,
        REGEX_URL_QUERY_OR_HASH,
        MAX_INLINE_STYLES,
        MAX_OBSOLETE_ELEMENTS,
        REGEX_MAILTO_PREFIX,
        REGEX_EMAIL,
        MAX_HTML_SNIPPET_LENGTH,
      }) => {
        const toElementSnippet = (el: Element): MisusedElementDetail => {
          const rawHtml = (el.outerHTML ?? '').replace(/\s+/gu, ' ').trim()
          const html =
            rawHtml.length > MAX_HTML_SNIPPET_LENGTH
              ? `${rawHtml.slice(0, MAX_HTML_SNIPPET_LENGTH - 1)}…`
              : rawHtml || null

          return {
            id: el.id || null,
            tag: el.tagName.toLowerCase(),
            dataSlot: el.getAttribute('data-slot'),
            html,
          }
        }

        const cleanText = (value: string | null | undefined): string | null => {
          const normalized = (value ?? '').replace(REGEX_WHITESPACE, ' ').trim()
          return normalized || null
        }

        // 1. Cookie consent detection
        const cookieConsent = Boolean(
          document.querySelector(
            [
              '[id*="cookie" i][id*="consent" i], [id*="cookie" i][id*="banner" i], [id*="cookie" i][id*="modal" i]',
              '[class*="cookie" i][class*="consent" i], [class*="cookie" i][class*="banner" i], [class*="cookie" i][class*="modal" i]',
              '[aria-label*="cookie" i], [data-testid*="cookie" i], [data-testid*="consent" i]',
              '#CybotCookiebotDialog, #onetrust-consent-sdk, .cc-window, .qc-cmp2-container',
            ].join(', ')
          )
        )

        // 2. Headings analysis
        const counts = { h1: 0, h2: 0, h3: 0, h4: 0, h5: 0, h6: 0 }
        let emptyHeadings = 0
        const seenLevels: number[] = []

        const headingElements = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6'))
        for (const h of headingElements) {
          const level = Number(h.tagName.slice(1)) as 1 | 2 | 3 | 4 | 5 | 6
          const key = `h${level}` as keyof typeof counts
          counts[key]++
          seenLevels.push(level)

          if (!cleanText(h.textContent)) {
            emptyHeadings++
          }
        }

        const skippedLevels: number[] = []
        let maxSeenSoFar = 0
        for (const level of seenLevels) {
          if (maxSeenSoFar > 0 && level > maxSeenSoFar + 1) {
            for (let skipped = maxSeenSoFar + 1; skipped < level; skipped++) {
              if (!skippedLevels.includes(skipped)) {
                skippedLevels.push(skipped)
              }
            }
          }
          if (level > maxSeenSoFar) {
            maxSeenSoFar = level
          }
        }

        const cleanBrowserText = (val: string | null | undefined): string | null => {
          if (!val) {
            return null
          }
          const normalized = val.replace(REGEX_WHITESPACE, ' ').trim()
          return normalized || null
        }

        const extractReadableText = (body: HTMLElement | null | undefined): string => {
          if (!body) {
            return ''
          }

          const clone = body.cloneNode(true) as HTMLElement
          for (const el of Array.from(clone.querySelectorAll(excludedWordCountSelector))) {
            el.remove()
          }

          for (const el of Array.from(clone.querySelectorAll<HTMLElement>('[style]'))) {
            const style = el.style
            if (style.display === 'none' || style.visibility === 'hidden') {
              el.remove()
            }
          }

          return cleanBrowserText(clone.textContent) ?? ''
        }

        // 3. Text & paragraph metrics
        const bodyText = extractReadableText(document.body)
        const words = bodyText ? bodyText.split(REGEX_WHITESPACE).filter(Boolean) : []
        const wordCount = words.length

        const readingTimeMinutes = wordCount > 0 ? Math.max(1, Math.ceil(wordCount / 200)) : 0

        const paragraphs = Array.from(document.querySelectorAll('p'))
        const paragraphTexts = paragraphs
          .map(p => cleanText(p.textContent))
          .filter((t): t is string => Boolean(t))

        const paragraphCount = paragraphs.length
        const averageWordsPerParagraph =
          paragraphCount > 0
            ? Number(
                (
                  paragraphTexts.reduce(
                    (sum, text) => sum + text.split(REGEX_WHITESPACE).length,
                    0
                  ) / paragraphCount
                ).toFixed(2)
              )
            : 0

        const hasLoremIpsum = REGEX_LOREM_IPSUM.test(bodyText)

        const paragraphFreq = new Map<string, number>()
        for (const pText of paragraphTexts) {
          paragraphFreq.set(pText, (paragraphFreq.get(pText) ?? 0) + 1)
        }
        const duplicatedParagraphs = Array.from(paragraphFreq.entries())
          .filter(([, count]) => count > 1)
          .map(([content, count]) => ({ content, count }))

        // 4. Links analysis
        const anchors = Array.from(document.querySelectorAll('a'))
        const urlOccurrenceCounts = new Map<string, number>()
        const resolvedLinks: {
          hrefAttr: string | null
          resolvedHref: string | null
          relTokens: string[]
          isActionRoleOrButton: boolean
        }[] = []

        for (const a of anchors) {
          const hrefAttr = a.getAttribute('href')
          const relTokens = (a.getAttribute('rel') ?? '')
            .toLowerCase()
            .split(REGEX_WHITESPACE)
            .filter(Boolean)

          let resolvedHref: string | null = null
          if (hrefAttr?.trim() && !hrefAttr.trim().startsWith('#')) {
            try {
              const parsed = new URL(hrefAttr.trim(), baseUrl)
              if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
                parsed.hash = ''
                resolvedHref = parsed.toString()
                urlOccurrenceCounts.set(
                  resolvedHref,
                  (urlOccurrenceCounts.get(resolvedHref) ?? 0) + 1
                )
              }
            } catch {
              resolvedHref = null
            }
          }

          const role = (a.getAttribute('role') ?? '').toLowerCase()
          const hasCtaCue =
            role === 'button' ||
            Boolean(a.closest('form')) ||
            REGEX_BUTTON_CLASS.test(a.getAttribute('class') ?? '')

          resolvedLinks.push({
            hrefAttr,
            resolvedHref,
            relTokens,
            isActionRoleOrButton: hasCtaCue,
          })
        }

        let internal = 0
        let external = 0
        let emptyLinks = 0
        let missingHref = 0

        for (const item of resolvedLinks) {
          if (item.hrefAttr === null) {
            missingHref++
            continue
          }

          const trimmedHref = item.hrefAttr.trim()

          if (!trimmedHref || trimmedHref === '#' || REGEX_JAVASCRIPT_PROTOCOL.test(trimmedHref)) {
            emptyLinks++

            continue
          }

          if (item.resolvedHref) {
            try {
              const targetHost = new URL(item.resolvedHref).hostname.toLowerCase()
              if (targetHost === currentHost) {
                internal++
              } else {
                external++
              }
            } catch {
              external++
            }
          } else {
            internal++
          }
        }

        // 6. Images, Videos
        const imgs = Array.from(document.querySelectorAll('img'))
        let lazyLoaded = 0
        const imageFormatCounts: Record<string, number> = {}

        for (const img of imgs) {
          const loading = (img.getAttribute('loading') ?? '').toLowerCase()
          if (loading === 'lazy' || img.hasAttribute('data-src')) {
            lazyLoaded++
          }
          const src = img.currentSrc || img.getAttribute('src') || img.getAttribute('data-src')
          let fmt = 'unknown'
          if (src) {
            try {
              const p = new URL(src, baseUrl).pathname.toLowerCase()
              const m = p.match(REGEX_FILE_EXTENSION)
              if (m?.[1]) {
                fmt = m[1]
              }
            } catch {
              const m = src
                .split(REGEX_URL_QUERY_OR_HASH)[0]
                ?.toLowerCase()
                .match(REGEX_FILE_EXTENSION)
              if (m?.[1]) {
                fmt = m[1]
              }
            }
          }
          imageFormatCounts[fmt] = (imageFormatCounts[fmt] ?? 0) + 1
        }

        const videos = Array.from(document.querySelectorAll('video'))
        const videoFormatCounts: Record<string, number> = {}
        for (const video of videos) {
          const sourceEl = video.querySelector('source[src]')
          const src = video.currentSrc || video.getAttribute('src') || sourceEl?.getAttribute('src')
          const mime = sourceEl?.getAttribute('type') ?? null
          let fmt = mime?.split('/')[1]?.split(';')[0]?.trim().toLowerCase() || 'unknown'
          if (fmt === 'unknown' && src) {
            const m = src
              .split(REGEX_URL_QUERY_OR_HASH)[0]
              ?.toLowerCase()
              .match(REGEX_FILE_EXTENSION)
            if (m?.[1]) {
              fmt = m[1]
            }
          }
          videoFormatCounts[fmt] = (videoFormatCounts[fmt] ?? 0) + 1
        }

        // 7. Contacts (excluding input/textarea/select placeholders)
        const contactRoot = document.body?.cloneNode(true) as HTMLElement | null
        if (contactRoot) {
          for (const formControl of Array.from(
            contactRoot.querySelectorAll('input, textarea, select, [contenteditable]')
          )) {
            formControl.remove()
          }
        }

        const cleanContentText = cleanText(contactRoot?.textContent) ?? ''

        const mailtoEmails = Array.from(document.querySelectorAll('a[href^="mailto:" i]'))
          .map(a => {
            const href = a.getAttribute('href') ?? ''
            return href.replace(REGEX_MAILTO_PREFIX, '').split('?')[0]?.trim() ?? ''
          })
          .filter(Boolean)

        const textEmails = cleanContentText.match(REGEX_EMAIL) ?? []

        const isExampleEmail = (email: string): boolean => {
          const normalized = email.trim().toLowerCase()
          const atIndex = normalized.lastIndexOf('@')
          if (atIndex === -1) {
            return true
          }

          const domain = normalized.slice(atIndex + 1)
          return EXAMPLE_EMAIL_DOMAINS.some(
            blocked => domain === blocked || domain.endsWith(`.${blocked}`)
          )
        }

        const cleanEmails = [...mailtoEmails, ...textEmails]
          .map(email => email.trim().toLowerCase())
          .filter(email => email.length > 0 && !isExampleEmail(email))

        const rawEmails = Array.from(new Set(cleanEmails)).slice(0, 50)

        const telHrefPhones = Array.from(document.querySelectorAll('a[href^="tel:" i]'))
          .map(anchor => {
            const href = anchor.getAttribute('href') ?? ''
            const rawNumber =
              href.replace(REGEX_TEL_PREFIX, '').split(REGEX_URL_QUERY_OR_HASH)[0]?.trim() ?? ''
            return decodeURIComponent(rawNumber)
          })
          .filter(Boolean)

        // 8. HTML quality: duplicate IDs, inline styles, frames, obsolete & structural checks
        const idElementsMap = new Map<string, string[]>()
        for (const el of Array.from(document.querySelectorAll('[id]'))) {
          // Skip SVG internal elements (e.g., clipPath, linearGradient, mask, path)
          if (el.closest('svg') || el instanceof SVGElement) {
            continue
          }

          const id = el.id.trim()
          if (!id) {
            continue
          }

          const tagName = el.tagName.toLowerCase()
          const existing = idElementsMap.get(id)
          if (existing) {
            existing.push(tagName)
          } else {
            idElementsMap.set(id, [tagName])
          }
        }

        const duplicateIds = Array.from(idElementsMap.entries())
          .filter(([, tags]) => tags.length > 1)
          .map(([id, elements]) => ({ id, elements }))
          .slice(0, 50)

        const styledEls = Array.from(document.querySelectorAll('[style]'))
          .filter(el => !(el instanceof SVGElement || el.closest('svg')))
          .slice(0, 200)

        const inlineStyles = styledEls
          .map(el => ({
            value: (el.getAttribute('style') ?? '').trim(),
            target: {
              tag: el.tagName.toLowerCase(),
              id: el.getAttribute('id') || null,
              class: el.getAttribute('class') || null,
              dataSlot: el.getAttribute('data-slot') || null,
            },
          }))
          .filter(item => Boolean(item.value))
          .slice(0, MAX_INLINE_STYLES)

        const framesCount = {
          iframes: document.querySelectorAll('iframe').length,
          frames: document.querySelectorAll('frame').length,
          framesets: document.querySelectorAll('frameset').length,
        }

        const obsoleteElements = deprecatedTags
          .filter(tag => Boolean(document.querySelector(tag)))
          .slice(0, MAX_OBSOLETE_ELEMENTS)

        const misusedElements = {} as MisusedElementsMap

        for (const check of structuralChecksSource) {
          const matches: MisusedElementDetail[] = []

          if (check.customCheck === 'labelable-descendant-count') {
            for (const label of Array.from(document.querySelectorAll(check.selector || 'label'))) {
              if (label.querySelectorAll(labelableSelector).length > 1) {
                matches.push(toElementSnippet(label))
              }
            }
          } else if (check.customCheck === 'dl-name-value-groups') {
            const checkGroup = (nodes: Element[]): boolean => {
              let hasDt = false
              let hasDd = false
              for (const node of nodes) {
                if (node.matches(scriptSupportingSelector)) {
                  continue
                }
                if (node.tagName === 'DT') {
                  if (hasDd) {
                    hasDt = false
                    hasDd = false
                  }
                  hasDt = true
                } else if (node.tagName === 'DD') {
                  if (!hasDt) {
                    return false
                  }
                  hasDd = true
                } else {
                  return false
                }
              }
              return hasDt && hasDd
            }

            for (const dl of Array.from(document.querySelectorAll(check.selector || 'dl'))) {
              const kids = Array.from(dl.children).filter(
                child => !child.matches(scriptSupportingSelector)
              )
              const isValid =
                kids.length > 0 && kids.every(n => n.tagName === 'DIV')
                  ? kids.every(div => checkGroup(Array.from(div.children)))
                  : checkGroup(kids)

              if (!isValid) {
                matches.push(toElementSnippet(dl))
              }
            }
          } else if (check.id === 'void-elements-have-children' && check.selector) {
            const voidTagSet = new Set(voidElements.map(tag => tag.toLowerCase()))
            const seenVoidParents = new Set<Element>()

            try {
              for (const childEl of Array.from(document.querySelectorAll(check.selector))) {
                const parent = childEl.parentElement
                if (!parent) {
                  continue
                }
                const parentTag = parent.tagName.toLowerCase()
                if (
                  voidTagSet.has(parentTag) &&
                  parent.children.length > 0 &&
                  !seenVoidParents.has(parent)
                ) {
                  seenVoidParents.add(parent)
                  matches.push(toElementSnippet(parent))
                }
              }
            } catch {
              // Ignore invalid selector.
            }
          } else if (check.selector) {
            try {
              for (const el of Array.from(document.querySelectorAll(check.selector))) {
                matches.push(toElementSnippet(el))
              }
            } catch {
              // Ignore invalid selector.
            }
          }

          if (matches.length > 0) {
            misusedElements[check.id as StructuralRuleId] = matches.slice(0, 50)
          }
        }

        return {
          cookieConsent,
          headings: {
            skippedLevels,
            empty: emptyHeadings,
          },
          metrics: {
            wordCount,
            paragraphCount,
            averageWordsPerParagraph,
            readingTimeMinutes,
            hasLoremIpsum,
            duplicatedParagraphs: duplicatedParagraphs.slice(0, 30),
          },
          links: {
            total: anchors.length,
            internal,
            external,
            empty: emptyLinks,
            missingHref,
          },

          images: {
            lazyLoaded,
            imageFormatCounts,
          },
          videos: {
            videoFormatCounts,
          },

          rawEmails,
          telHrefPhones,
          htmlQuality: {
            duplicateIds,
            inlineStyles,
            framesCount,
            obsoleteElements,
            misusedElements,
          },
        }
      },
      {
        baseUrl: finalUrl,
        currentHost: pageHost,
        deprecatedTags: OBSOLETE_HTML_ELEMENTS.map(item => item.tag),
        structuralChecksSource: STRUCTURAL_HTML_CHECKS.map(item => ({
          id: item.id,
          selector: item.selector,
          customCheck: 'customCheck' in item ? item.customCheck : undefined,
        })),
        voidElements: VOID_ELEMENTS,
        scriptSupportingSelector: SCRIPT_SUPPORTING_ELEMENTS,
        labelableSelector: LABELABLE_ELEMENTS,
        excludedWordCountSelector: [
          'script',
          'style',
          'noscript',
          'template',
          'svg',
          '[hidden]',
          '[aria-hidden="true"]',
        ].join(', '),
        EXAMPLE_EMAIL_DOMAINS,
        REGEX_WHITESPACE,
        REGEX_LOREM_IPSUM,
        REGEX_TEL_PREFIX,
        REGEX_BUTTON_CLASS,
        REGEX_JAVASCRIPT_PROTOCOL,
        REGEX_FILE_EXTENSION,
        REGEX_URL_QUERY_OR_HASH,
        MAX_INLINE_STYLES,
        MAX_OBSOLETE_ELEMENTS,
        REGEX_MAILTO_PREFIX,
        REGEX_EMAIL,
        MAX_HTML_SNIPPET_LENGTH,
      }
    )

    const targetForIndex = finalUrl || sanitizedInputUrl
    const searchQueryUrl = `https://www.google.com/search?q=site:${encodeURIComponent(targetForIndex)}`

    const metaRobotsDirective =
      `${metadataData.robots?.content ?? ''} ${metadataData.robots?.googlebot ?? ''}`.toLowerCase()
    const hasNoIndex = REGEX_ROBOTS_NOINDEX.test(metaRobotsDirective)
    const hasNoFollow = REGEX_ROBOTS_NOFOLLOW.test(metaRobotsDirective)
    const indexable =
      robotsData.decision === 'allowed-by-no-robots'
        ? !(hasNoIndex || hasNoFollow)
        : !(hasNoIndex || hasNoFollow) && robotsData.statusCode !== 403

    let indexed = false
    try {
      let currentSearchUrl = searchQueryUrl
      const visitedSearchUrls = new Set<string>([currentSearchUrl])
      let searchRes: Response | null = null

      for (let hop = 0; hop <= MAX_PUBLIC_FILE_REDIRECTS; hop++) {
        const res = await fetch(currentSearchUrl, {
          redirect: 'manual',
          headers: {
            'User-Agent': SCANNER_USER_AGENT,
            Accept: 'text/html',
          },
          signal: AbortSignal.timeout(5000),
        })

        if (res.status >= 300 && res.status < 400) {
          await res.body?.cancel().catch(() => undefined)
          const location = res.headers.get('location')
          if (!location || hop === MAX_PUBLIC_FILE_REDIRECTS) {
            break
          }
          const nextUrlObj = new URL(location, currentSearchUrl)
          if (nextUrlObj.protocol !== 'https:') {
            break
          }
          nextUrlObj.hash = ''
          const nextUrl = nextUrlObj.toString()
          if (visitedSearchUrls.has(nextUrl)) {
            break
          }
          visitedSearchUrls.add(nextUrl)
          currentSearchUrl = nextUrl
          continue
        }

        searchRes = res
        break
      }

      if (searchRes?.ok) {
        const searchHtml = await searchRes.text()
        const hostPattern = new RegExp(pageHost.replace(REGEX_ESCAPE_REGEXP, '\\$&'), 'iu')
        indexed = hostPattern.test(searchHtml)
      }
    } catch {
      indexed = false
    }

    const htmlLength = rawHtmlForQuality.length
    const whitespaceChars = (rawHtmlForQuality.match(REGEX_SINGLE_WHITESPACE) ?? []).length

    const whitespaceRatio = htmlLength > 0 ? Number((whitespaceChars / htmlLength).toFixed(4)) : 0
    const isMinified = htmlLength > 200 && whitespaceRatio < 0.08
    const textLength = rawDomContent.metrics.wordCount * 5
    const textToHtmlRatio =
      htmlLength > 0 ? Number(Math.min(1, textLength / htmlLength).toFixed(4)) : 0

    const imgFormatsMap = new Map<string, number>(
      Object.entries(rawDomContent.images.imageFormatCounts)
    )
    const vidFormatsMap = new Map<string, number>(
      Object.entries(rawDomContent.videos.videoFormatCounts)
    )

    const maskedEmails = Array.from(
      new Set(
        rawDomContent.rawEmails
          .map(email => maskEmailAddress(email))
          .filter((masked): masked is string => Boolean(masked))
      )
    )

    const phones = Array.from(
      new Set(
        rawDomContent.telHrefPhones
          .map(raw => {
            const cleaned = raw.replace(REGEX_WHITESPACE, ' ').trim()
            const digits = cleaned.replace(REGEX_NON_DIGIT, '')
            return digits.length >= 7 && digits.length <= 15 ? maskPhone(digits) : null
          })
          .filter((phone): phone is string => Boolean(phone))
      )
    ).slice(0, 50)

    const contentData: ScanReport['content'] = {
      cookieConsent: rawDomContent.cookieConsent,
      indexability: {
        indexable,
        provider: 'google' as const,
        indexed,
      },
      headings: rawDomContent.headings,
      metrics: rawDomContent.metrics,
      links: rawDomContent.links,

      images: {
        lazyLoaded: rawDomContent.images.lazyLoaded,
        formats: toSingleEntryRecords(imgFormatsMap),
      },
      videos: {
        formats: toSingleEntryRecords(vidFormatsMap),
      },

      contacts: {
        emails: maskedEmails,
        phones,
      },
      htmlQuality: {
        duplicateIds: rawDomContent.htmlQuality.duplicateIds,

        isMinified,

        textToHtmlRatio,
        inlineStyles: rawDomContent.htmlQuality.inlineStyles.map(item => ({
          value: item.value,
          target: item.target,
        })),
        framesCount: rawDomContent.htmlQuality.framesCount,
        obsoleteElements: rawDomContent.htmlQuality.obsoleteElements,
        misusedElements: rawDomContent.htmlQuality.misusedElements,
      },
    }

    emitEvent(SCAN.events.content)

    if (budgetFailureMessage) {
      await failScan(budgetFailureMessage)
      return
    }

    const axeResult =
      isClosingBrowser || page.isClosed()
        ? null
        : await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
            .analyze()
            .catch(() => null)

    const accessibilityData: ScanReport['accessibility'] = {
      engine: axeResult?.testEngine.name ?? 'axe-core',
      version: axeResult?.testEngine.version ?? null,
      status: axeResult ? ('completed' as const) : ('failed' as const),
      violations: (axeResult?.violations ?? []).map(rule => ({
        id: rule.id,
        impact: (rule.impact ?? null) as ScanAccesibilityImpact,
        description: rule.description || null,
        help: rule.help || null,
        helpReferenceUrl: rule.helpUrl || null,
        nodes: rule.nodes.slice(0, 100).map(node => ({
          target: normalizeTargets(node.target),
          impact: (node.impact ?? null) as ScanAccesibilityImpact,
          html: cleanSnippet(node.html, 500, { stripHtmlTags: false }),
          failureSummary: cleanSnippet(node.failureSummary, 1000, { stripHtmlTags: true }),
        })),
      })),
      passes: (axeResult?.passes ?? []).map(rule => ({
        id: rule.id || null,
        description: rule.description || null,
        help: rule.help || null,
      })),
      incomplete: (axeResult?.incomplete ?? []).map(rule => ({
        id: rule.id || null,
        impact: (rule.impact ?? null) as ScanAccesibilityImpact,
        description: rule.description || null,
        help: rule.help || null,
        nodes: rule.nodes.slice(0, 50).map(node => ({
          target: normalizeTargets(node.target),
          html: cleanSnippet(node.html, 500, { stripHtmlTags: false }),
          failureSummary: cleanSnippet(node.failureSummary, 1000, { stripHtmlTags: true }),
        })),
      })),
    }

    emitEvent(SCAN.events.accessibility)

    const normalizedHeaders: Record<string, string> = {}
    for (const [key, val] of Object.entries(responseHeaders)) {
      normalizedHeaders[key.toLowerCase()] = val
    }

    const exposedHeaders = EXPOSED_SERVER_HEADERS.filter(headerName => {
      const value = normalizedHeaders[headerName]?.trim()
      if (!value) {
        return false
      }

      if (headerName === 'server') {
        return isLeakyServerHeader(value)
      }

      return true
    })

    const hasCorsPolicyHeaders = hasValidCorsHeaders(normalizedHeaders)

    const httpUrlSet = new Set<string>()
    for (const req of capturedRequests) {
      if (req.url.toLowerCase().startsWith('http://')) {
        httpUrlSet.add(sanitizeUrl(req.url))
      }
    }

    const htmlHttpMatches = rawHtmlForQuality.match(REGEX_HTML_HTTP_URL) ?? []
    for (const rawMatch of htmlHttpMatches) {
      if (rawMatch.toLowerCase().startsWith('http://')) {
        try {
          const parsed = new URL(rawMatch)
          parsed.hash = ''
          httpUrlSet.add(sanitizeUrl(parsed.toString()))
        } catch {
          // Ignore malformed URLs.
        }
      }
    }

    // 4. Missing or weak security headers (only push rule.id)
    const missingHeaderIds: string[] = []

    const cspRawValue = normalizedHeaders['content-security-policy'] ?? null
    const parsedCsp = cspRawValue ? parseCspDirectives(cspRawValue) : null

    for (const rule of SECURITY_HEADER_RULES) {
      const headerVal = normalizedHeaders[rule.header] ?? null
      const headerValid = rule.validate(headerVal)

      if (!headerValid) {
        missingHeaderIds.push(rule.id)
      }

      if (rule.cspDirectives && rule.cspDirectives.length > 0) {
        for (const directiveRule of rule.cspDirectives) {
          const directivePassed = parsedCsp ? directiveRule.validate(parsedCsp) : false
          if (!directivePassed) {
            missingHeaderIds.push(`csp-${directiveRule.directive}`)
          }
        }
      }
    }

    const missingHeaders = Array.from(new Set(missingHeaderIds))

    // 5. DOM checks for insecure forms and target="_blank" external links
    const domSecurity = await page.evaluate(
      ({ baseUrl, currentHost, REGEX_WHITESPACE }) => {
        const isSameHostOrSubdomain = (target: URL, host: string): boolean => {
          const targetHost = target.hostname.toLowerCase()
          const normalizedHost = host.toLowerCase()
          return targetHost === normalizedHost || targetHost.endsWith(`.${normalizedHost}`)
        }

        const insecureForms: { id: string | null; type: string | null }[] = []
        for (const form of Array.from(document.querySelectorAll('form'))) {
          const rawAction = (form.getAttribute('action') ?? '').trim()
          let isInsecureAction = false
          if (rawAction) {
            try {
              const resolvedAction = new URL(rawAction, baseUrl)
              isInsecureAction = resolvedAction.protocol === 'http:'
            } catch {
              isInsecureAction = rawAction.toLowerCase().startsWith('http://')
            }
          } else {
            isInsecureAction = baseUrl.toLowerCase().startsWith('http://')
          }

          if (isInsecureAction) {
            const firstInput = form.querySelector('input, select, textarea')
            const inputType =
              firstInput?.getAttribute('type')?.trim() || firstInput?.tagName.toLowerCase() || null
            insecureForms.push({
              id: form.getAttribute('id')?.trim() || null,
              type: inputType,
            })
          }
        }

        const insecureExternalLinksMap = new Map<string, { url: string }>()

        for (const anchor of Array.from(document.querySelectorAll('a[href]'))) {
          const target = (anchor.getAttribute('target') ?? '').trim().toLowerCase()
          if (target !== '_blank') {
            continue
          }

          const relTokens = new Set(
            (anchor.getAttribute('rel') ?? '').toLowerCase().split(REGEX_WHITESPACE).filter(Boolean)
          )
          const hasSafeRel = relTokens.has('noopener') && relTokens.has('noreferrer')
          if (hasSafeRel) {
            continue
          }

          const rawHref = (anchor.getAttribute('href') ?? '').trim()
          if (!rawHref) {
            continue
          }

          try {
            const resolved = new URL(rawHref, baseUrl)
            const isExternal =
              (resolved.protocol === 'http:' || resolved.protocol === 'https:') &&
              !isSameHostOrSubdomain(resolved, currentHost)

            if (isExternal) {
              resolved.hash = ''
              const urlStr = resolved.toString()
              if (!insecureExternalLinksMap.has(urlStr)) {
                insecureExternalLinksMap.set(urlStr, { url: urlStr })
              }
            }
          } catch {
            // Ignore invalid link URLs.
          }
        }

        return {
          insecureForms,
          insecureExternalLinks: Array.from(insecureExternalLinksMap.values()),
        }
      },
      {
        baseUrl: finalUrl,
        currentHost: pageHost,
        REGEX_WHITESPACE,
      }
    )
    // 6. WAF detection from response headers
    const wafProviders = WAF_PROVIDERS.filter(provider =>
      provider.headers.some(headerName => Boolean(normalizedHeaders[headerName]?.trim()))
    ).map(provider => provider.name)

    const securityData: ScanReport['security'] = {
      exposedHeaders,
      hasCorsPolicyHeaders,
      httpUrls: Array.from(httpUrlSet),
      missingHeaders,
      insecureForms: domSecurity.insecureForms,
      insecureExternalLinks: domSecurity.insecureExternalLinks.map(({ url }) => sanitizeUrl(url)),
      consoleErrors,
      consoleWarnings,
      waf: {
        present: wafProviders.length > 0,
        providers: wafProviders,
      },
      noExploitPayloadsSent: true,
      noPortScanningPerformed: true,
    }

    emitEvent(SCAN.events.security)

    const targetHost = finalParsedUrl.hostname.toLowerCase()
    const targetPort = finalParsedUrl.port ? Number(finalParsedUrl.port) : 443

    const [tlsInfo, dnsInfo] = await Promise.all([
      inspectTlsCertificate(targetHost, targetPort),
      inspectDnsRecords(targetHost),
    ])

    const fallbackIp = dnsInfo.records.a[0] ?? dnsInfo.records.aaaa[0] ?? null

    const infrastructureData: ScanReport['infrastructure'] = {
      ipAddress: tlsInfo.ipAddress ?? fallbackIp,
      tls: tlsInfo.tls,
      dns: dnsInfo,
    }

    emitEvent(SCAN.events.infrastructure)

    // Screenshot
    let screenshotUrl: string | null = null

    try {
      const rawScreenshot = await page.screenshot({
        type: 'png',
        fullPage: false,
        animations: 'disabled',
      })

      const resizedWebp = await sharp(rawScreenshot)
        .resize(800, 450, {
          fit: 'fill', // exact 16:9 downscale
        })
        .webp({ quality: 75, effort: 6, alphaQuality: 0 })
        .toBuffer()

      const blob = await put(`screenshots/${scanId}.webp`, resizedWebp, {
        access: 'public',
        contentType: 'image/webp',
        addRandomSuffix: false,
        allowOverwrite: true,
        ttlDays: 1,
      })

      screenshotUrl = blob.url
    } catch {}

    emitEvent(SCAN.events.screenshot)

    const fullReport: ScanReport = {
      screenshotUrl,
      http: httpData,
      metadata: metadataData,
      publicFiles: publicFilesData,
      techStack: techStackData,
      style: styleData,
      content: contentData,
      accessibility: accessibilityData,
      security: securityData,
      infrastructure: infrastructureData,
    }

    await updateScanReport(scanId, fullReport)

    emitEvent(SCAN.events.completed)
  } catch (error) {
    console.error('Scan worker error: ', { error })
    await failScan(SCAN.errors.internalError.message)
  } finally {
    isClosingBrowser = true
    // await Promise.allSettled(Array.from(pendingSizeTasks))
    await browser?.close().catch(() => undefined)
  }
}
