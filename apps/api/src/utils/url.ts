/** biome-ignore-all lint/style/noMagicNumbers: allowed */

import { lookup } from 'node:dns/promises'
import { isIP } from 'node:net'

const BLOCKED_HOST_SUFFIXES = [
  'localhost',
  'local',
  'internal',
  'test',
  'invalid',
  'example',
  'home.arpa',
  'onion',
]

// biome-ignore lint/complexity/noExcessiveCognitiveComplexity: allowed
const isBlockedIPv4 = (ip: string) => {
  const parts = ip.split('.').map(Number)

  if (parts.length !== 4 || parts.some(part => part < 0 || part > 255)) {
    return true
  }

  const [a, b, c] = parts

  if (!(a && b && c)) {
    return true
  }

  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    a >= 224 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 0 && c === 0) ||
    (a === 192 && b === 0 && c === 2) ||
    (a === 192 && b === 88 && c === 99) ||
    (a === 192 && b === 168) ||
    (a === 198 && (b === 18 || b === 19)) ||
    (a === 198 && b === 51 && c === 100) ||
    (a === 203 && b === 0 && c === 113)
  )
}

const REGEX_IPV6_PREFIX_FC00 = /^f[cd]/u
const REGEX_IPV6_PREFIX_FE80 = /^fe[89ab]/u

const isBlockedIPv6 = (ip: string): boolean => {
  const [normalized] = ip.toLowerCase().split('%')

  if (!normalized) {
    return true
  }

  if (normalized.startsWith('::ffff:')) {
    const mappedIPv4 = normalized.slice(7)

    if (isIP(mappedIPv4) === 4) {
      return isBlockedIPv4(mappedIPv4)
    }
  }

  // Unspecified and loopback.
  if (normalized === '::' || normalized === '::1') {
    return true
  }

  // Unique local addresses (fc00::/7).
  if (REGEX_IPV6_PREFIX_FC00.test(normalized)) {
    return true
  }

  // Link-local addresses (fe80::/10).
  if (REGEX_IPV6_PREFIX_FE80.test(normalized)) {
    return true
  }

  // Multicast addresses (ff00::/8).
  if (normalized.startsWith('ff')) {
    return true
  }

  // IPv4-compatible and IPv4-mapped special cases.
  if (normalized.startsWith('::ffff:')) {
    return true
  }

  // Documentation range (2001:db8::/32).
  if (normalized.startsWith('2001:db8:')) {
    return true
  }

  return false
}

const isBlockedIP = (ip: string): boolean => {
  const version = isIP(ip)

  if (version === 4) {
    return isBlockedIPv4(ip)
  }
  if (version === 6) {
    return isBlockedIPv6(ip)
  }

  return true
}

const REGEX_TRAILING_DOT = /\.$/u

export const validatePublicUrl = async (url: URL): Promise<void> => {
  if (url.protocol !== 'https:') {
    throw new Error('Only HTTPS URLs are allowed')
  }

  if (url.username || url.password) {
    throw new Error('URL credentials are not allowed')
  }

  const hostname = url.hostname.toLowerCase().replace(REGEX_TRAILING_DOT, '')

  if (!hostname) {
    throw new Error('Invalid hostname')
  }

  if (
    BLOCKED_HOST_SUFFIXES.some(suffix => hostname === suffix || hostname.endsWith(`.${suffix}`))
  ) {
    throw new Error('Internal hostname is not allowed')
  }

  // Direct IP address.
  if (isIP(hostname)) {
    if (isBlockedIP(hostname)) {
      throw new Error('Private or reserved IP address is not allowed')
    }

    return
  }

  // Resolve DNS and reject the hostname if any result is prohibited.
  const addresses = await lookup(hostname, {
    all: true,
    verbatim: true,
  })

  if (addresses.length === 0) {
    throw new Error('Hostname could not be resolved')
  }

  if (addresses.some(({ address }) => isBlockedIP(address))) {
    throw new Error('Hostname resolves to a private or reserved IP address')
  }
}
