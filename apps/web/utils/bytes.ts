export interface FormatBytesOptions {
  /** Number of decimal places for units >= 1 KB/KiB. Default: 1 */
  decimals?: number
  /** `binary` (1024: KiB/MiB or KB/MB labels) or `decimal` (1000: kB/MB). Default: 'binary' */
  base?: 'binary' | 'decimal'
  /** Use IEC labels (`KiB`, `MiB`) instead of SI-style (`KB`, `MB`). Default: false */
  iec?: boolean
  /** Drop trailing `.0` (e.g. `2 MB` instead of `2.0 MB`). Default: true */
  trimZeroDecimals?: boolean
}

const IEC_UNITS = ['B', 'KiB', 'MiB', 'GiB', 'TiB', 'PiB'] as const
const SI_UNITS = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'] as const

export function formatBytes({
  bytes,
  options = {},
}: {
  bytes: number
  options?: FormatBytesOptions
}): string {
  if (!Number.isFinite(bytes)) {
    return '0 B'
  }
  if (bytes === 0) {
    return '0 B'
  }

  const { decimals = 1, base = 'binary', iec = false, trimZeroDecimals = true } = options

  const step = base === 'decimal' ? 1000 : 1024
  const units = iec ? IEC_UNITS : SI_UNITS

  const sign = bytes < 0 ? '-' : ''
  const absBytes = Math.abs(bytes)

  if (absBytes < step) {
    return `${sign}${Math.round(absBytes)} B`
  }

  const rawIndex = Math.floor(Math.log(absBytes) / Math.log(step))
  let unitIndex = Math.min(rawIndex, units.length - 1)

  const factor = 10 ** decimals
  let value = Math.round((absBytes / step ** unitIndex) * factor) / factor

  // Guard against boundary rounding (e.g. 1023.96 KB -> 1024 KB -> 1 MB)
  if (value >= step && unitIndex < units.length - 1) {
    unitIndex += 1
    value = Math.round((absBytes / step ** unitIndex) * factor) / factor
  }

  const numStr = trimZeroDecimals ? String(value) : value.toFixed(decimals)
  return `${sign}${numStr} ${units[unitIndex]}`
}
