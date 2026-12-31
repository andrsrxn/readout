/**
 * Framework-agnostic client-IP helpers. No app config, no framework imports: everything is passed in.
 * Needs a Node-compatible runtime (node:net, node:crypto): Node, Bun, Deno, Vercel, Workers with nodejs_compat.
 */
/** biome-ignore-all lint/style/useNamedCaptureGroup: unnecessary */
/** biome-ignore-all lint/style/noMagicNumbers: unnecessary */
import { createHmac } from 'node:crypto'
import { isIP } from 'node:net'

/**
 * Presets: ONLY headers that the platform sets or overwrites. If a client can send a header freely, never trust it,
 * or anyone can rotate it per request and get a fresh rate-limit bucket every time.
 */
export const PROXY_PRESETS = {
  vercel: ['x-vercel-forwarded-for', 'x-real-ip', 'x-forwarded-for'],
  cloudflare: ['cf-connecting-ip'],
  none: [], // direct connection: no forwarding header can be trusted
} as const satisfies Record<string, readonly string[]>

export type ProxyPreset = keyof typeof PROXY_PRESETS

export interface ClientIpOptions {
  /** A preset, or your own list of header names that YOUR infrastructure sets/overwrites (order = priority). */
  trust: ProxyPreset | readonly string[]
  /**
   * Trusted proxies in front of the app (default 1). For a comma-separated list, the entry this many places from
   * the RIGHT is used: each trusted proxy appends what it saw, so anything to the left may be client-supplied.
   */
  hops?: number
  /** Secret for the HMAC in `key()`. At least 32 chars; the same value on every instance. */
  secret: string
  /** IP to use when no trusted header is present, e.g. '127.0.0.1' in local development. Default: none (null). */
  fallbackIp?: string | null
  /** Key returned when the IP is unknown. All unknown visitors share it. Default 'unknown'. */
  unknownKey?: string
}

export interface ClientIpResult {
  /** Real client IP. Personal data: don't log or store it. null when it cannot be determined. */
  ip: string | null
  /** Pseudonymous key for rate limiting: HMAC of the IPv4 address or the IPv6 /64 (or `unknownKey`). */
  key: string
}

const REGEX_SURROUNDING_QUOTES = /^"|"$/gu
const REGEX_IPV6_BRACKETED_NO_PORT = /^\[(.+)\](?::\d+)?$/u
const REGEX_TRAILING_PORT = /:\d+$/u
const REGEX_IPV4_WITH_PORT = /^\d{1,3}(?:\.\d{1,3}){3}:\d+$/u
const REGEX_IPV4_MAPPED_V6 = /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/iu
const REGEX_TRAILING_IPV4 = /(\d{1,3}(?:\.\d{1,3}){3})$/u

/** Cleans a raw value: strips quotes, port and zone id, unwraps IPv4-mapped IPv6, and validates it. */
export function normalizeIp(raw: string | undefined | null): string | null {
  let v = raw?.trim().replace(REGEX_SURROUNDING_QUOTES, '')
  if (!v) {
    return null
  }

  const bracketed = REGEX_IPV6_BRACKETED_NO_PORT.exec(v) // [2001:db8::1]:443
  if (bracketed) {
    v = bracketed[1] ?? v
  } else if (REGEX_IPV4_WITH_PORT.test(v)) {
    v = v.replace(REGEX_TRAILING_PORT, '') // 1.2.3.4:5678
  }

  v = v.split('%')[0] ?? v // zone id (fe80::1%eth0)
  const mapped = REGEX_IPV4_MAPPED_V6.exec(v) // ::ffff:1.2.3.4 -> 1.2.3.4
  if (mapped) {
    v = mapped[1] ?? v
  }

  return isIP(v) ? v.toLowerCase() : null
}

/** Expands any valid IPv6 address into its 8 groups. */
function expandIPv6(ip: string): number[] {
  let s = ip
  const v4 = REGEX_TRAILING_IPV4.exec(s)?.[1]
  if (v4) {
    const [a = 0, b = 0, c = 0, d = 0] = v4.split('.').map(Number)
    s = `${s.slice(0, -v4.length)}${((a << 8) | b).toString(16)}:${((c << 8) | d).toString(16)}`
  }
  const [head = '', tail] = s.split('::')
  const h = head ? head.split(':') : []
  const t = tail ? tail.split(':') : []
  const groups =
    tail === undefined ? h : [...h, ...new Array(8 - h.length - t.length).fill('0'), ...t]
  return groups.map(g => Number.parseInt(g, 16))
}

/**
 * Which addresses share one counter. IPv4: the address itself. IPv6: its /64, because one home or office is
 * given a whole /64 and single addresses inside it are trivial to rotate.
 */
export function ipBucket(ip: string): string {
  if (isIP(ip) === 4) {
    return ip
  }
  return `${expandIPv6(ip)
    .slice(0, 4)
    .map(g => g.toString(16))
    .join(':')}::/64`
}

export function createClientIp(options: ClientIpOptions) {
  const { trust, hops = 1, secret, unknownKey = 'unknown' } = options

  if (typeof secret !== 'string' || secret.length < 32) {
    throw new Error('client-ip: `secret` must be at least 32 characters')
  }
  if (!Number.isInteger(hops) || hops < 1) {
    throw new Error('client-ip: `hops` must be an integer >= 1')
  }
  if (typeof trust === 'string' && !(trust in PROXY_PRESETS)) {
    throw new Error(`client-ip: unknown preset "${trust}"`)
  }

  const headerNames = (typeof trust === 'string' ? PROXY_PRESETS[trust] : trust).map(h =>
    h.toLowerCase()
  )
  const fallbackIp = options.fallbackIp ? normalizeIp(options.fallbackIp) : null
  if (options.fallbackIp && !fallbackIp) {
    throw new Error('client-ip: `fallbackIp` is not a valid IP address')
  }

  const fromTrustedHeader = (value: string | undefined | null) => {
    if (!value) {
      return null
    }
    const parts = value.split(',')
    return normalizeIp(parts.at(-hops)) // missing index -> null (fails closed)
  }

  /** `getHeader` must be case-insensitive (Hono's c.req.header and Headers#get both are). */
  const resolve = (getHeader: (name: string) => string | undefined | null): string | null => {
    for (const name of headerNames) {
      const ip = fromTrustedHeader(getHeader(name))
      if (ip) {
        return ip
      }
    }
    return fallbackIp
  }

  /** HMAC, not a plain hash (the IPv4 space is small enough to reverse a plain hash). Stable secret on purpose. */
  const key = (ip: string) =>
    createHmac('sha256', secret).update(ipBucket(ip)).digest('base64url').slice(0, 22)

  const identify = (getHeader: (name: string) => string | undefined | null): ClientIpResult => {
    const ip = resolve(getHeader)
    return { ip, key: ip ? key(ip) : unknownKey }
  }

  return { resolve, key, identify, bucket: ipBucket }
}
