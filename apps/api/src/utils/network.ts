/** biome-ignore-all lint/style/noMagicNumbers: unnecessary */
/** biome-ignore-all lint/style/useNamedCaptureGroup: unnecessary */
/** biome-ignore-all lint/suspicious/noBitwiseOperators: necessary to check cidr */
import { lookup } from 'node:dns/promises'
import { isIP } from 'node:net'

const BLOCKED_V4 = [
  '0.0.0.0/8',
  '10.0.0.0/8',
  '100.64.0.0/10',
  '127.0.0.0/8',
  '169.254.0.0/16',
  '172.16.0.0/12',
  '192.0.0.0/24',
  '192.0.2.0/24',
  '192.168.0.0/16',
  '198.18.0.0/15',
  '224.0.0.0/4',
  '240.0.0.0/4',
]

const REGEX_IPV6_MULTICAST = /^fe[89ab]/u
const REGEX_IPV4_MAPPED_IPV6 = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/u

const v4ToInt = (ip: string) => ip.split('.').reduce((acc, o) => ((acc << 8) + Number(o)) >>> 0, 0)

function isBlockedIp(ip: string): boolean {
  const [clean] = ip.toLowerCase().split('%')
  if (!clean) {
    return true
  }

  const family = isIP(clean)
  if (family === 4) {
    const n = v4ToInt(clean)
    interface Ipv4CidrRule {
      network: number
      mask: number
    }

    function parseIpv4Cidr(cidr: string): Ipv4CidrRule {
      const [base = '0.0.0.0', bitsStr = '32'] = cidr.split('/')
      const bits = Number(bitsStr)
      const mask = bits === 0 ? 0 : (0xff_ff_ff_ff << (32 - bits)) >>> 0
      return {
        network: v4ToInt(base) & mask,
        mask,
      }
    }

    const BlockedV4Rules = BLOCKED_V4.map(parseIpv4Cidr)

    // Check:
    return BlockedV4Rules.some(rule => (n & rule.mask) === rule.network)
  }
  if (family === 6) {
    if (clean === '::' || clean === '::1') {
      return true
    }
    if (clean.startsWith('fc') || clean.startsWith('fd')) {
      return true
    }
    if (REGEX_IPV6_MULTICAST.test(clean) || clean.startsWith('ff')) {
      return true
    }
    const mapped = clean.match(REGEX_IPV4_MAPPED_IPV6)
    return mapped ? isBlockedIp(mapped[1] ?? '0') : false
  }
  return true
}

export async function resolvePublicTarget(rawUrl: string) {
  // WHATWG URL normalizes IDNs to punycode (xn--) and lowercases hostname
  const parsed = new URL(rawUrl)
  if (parsed.protocol !== 'https:') {
    throw new Error('HTTPS only')
  }
  if (parsed.port && parsed.port !== '443') {
    throw new Error('Port not allowed')
  }

  const host = parsed.hostname.toLowerCase()
  if (host === 'localhost' || host.endsWith('.localhost')) {
    throw new Error('Localhost blocked')
  }

  if (isIP(host) !== 0) {
    if (isBlockedIp(host)) {
      throw new Error('Blocked literal IP')
    }
    return { parsed, host, pinnedIp: host }
  }

  const records = await lookup(host, { all: true, verbatim: true })
  if (records.length === 0 || records.some(r => isBlockedIp(r.address))) {
    throw new Error('Non-public or empty DNS resolution')
  }

  return { parsed, host, pinnedIp: records[0]?.address }
}

export async function validateAndPinTarget(
  rawUrl: string,
  pinnedHostIps: Map<string, string>
): Promise<{ parsed: URL; host: string; pinnedIp: string | undefined }> {
  const target = await resolvePublicTarget(rawUrl)
  const existingPin = pinnedHostIps.get(target.host)

  if (existingPin && existingPin !== target.pinnedIp) {
    throw new Error(`DNS pin drift for ${target.host}`)
  }

  pinnedHostIps.set(target.host, target.pinnedIp ?? '0')
  return target
}
