export interface FormatDurationOptions {
  /** Number of decimal places for non-ms units. Default: 1 */
  decimals?: number
  /** Compact (`2.5h`), short (`2.5 hr`), or long (`2.5 hours`). Default: 'compact' */
  style?: 'compact' | 'short' | 'long'
  /** Drop trailing `.0` (e.g. `2h` instead of `2.0h`). Default: true */
  trimZeroDecimals?: boolean
}

const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
// Average lengths for duration display (avoid calendar-drift surprises)
const YEAR = 365.25 * DAY
const MONTH = YEAR / 12

const UNITS = [
  { key: 'year', ms: YEAR, compact: 'y', short: 'yr', long: ['year', 'years'] },
  { key: 'month', ms: MONTH, compact: 'mo', short: 'mo', long: ['month', 'months'] },
  { key: 'day', ms: DAY, compact: 'd', short: 'day', long: ['day', 'days'] },
  { key: 'hour', ms: HOUR, compact: 'h', short: 'hr', long: ['hour', 'hours'] },
  { key: 'minute', ms: MINUTE, compact: 'm', short: 'min', long: ['minute', 'minutes'] },
  { key: 'second', ms: SECOND, compact: 's', short: 'sec', long: ['second', 'seconds'] },
] as const

export function formatDuration({
  ms,
  options = {},
}: {
  ms: number
  options?: FormatDurationOptions
}): string {
  if (!Number.isFinite(ms)) {
    return '0 ms'
  }
  if (ms === 0) {
    return '0 ms'
  }

  const { decimals = 1, style = 'compact', trimZeroDecimals = true } = options

  const sign = ms < 0 ? '-' : ''
  const absMs = Math.abs(ms)

  const unit = UNITS.find(u => absMs >= u.ms)
  if (!unit) {
    return `${sign}${Math.round(absMs)} ms`
  }

  const factor = 10 ** decimals
  let value = Math.round((absMs / unit.ms) * factor) / factor

  // Guard against boundary rounding (e.g. 59.96s -> 60s -> 1m)
  const nextUnitIndex = UNITS.indexOf(unit) - 1
  if (nextUnitIndex >= 0 && value * unit.ms >= (UNITS[nextUnitIndex]?.ms ?? 1)) {
    const promoted = UNITS[nextUnitIndex]
    value = Math.round((absMs / (promoted?.ms ?? 1)) * factor) / factor
    return formatUnitValue({
      sign,
      value,
      unit: promoted ?? unit,
      style,
      decimals,
      trimZeroDecimals,
    })
  }

  return formatUnitValue({ sign, value, unit, style, decimals, trimZeroDecimals })
}

function formatUnitValue({
  sign,
  value,
  unit,
  decimals,
  style,
  trimZeroDecimals,
}: {
  sign: string
  value: number
  unit: (typeof UNITS)[number]
  style: NonNullable<FormatDurationOptions['style']>
  decimals: number
  trimZeroDecimals: boolean
}): string {
  const numStr = trimZeroDecimals ? String(value) : value.toFixed(decimals)

  if (style === 'compact') {
    return `${sign}${numStr} ${unit.compact}`
  }
  if (style === 'short') {
    return `${sign}${numStr} ${unit.short}`
  }

  const [singular, plural] = unit.long
  const label = value === 1 ? singular : plural
  return `${sign}${numStr} ${label}`
}
