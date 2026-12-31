/** biome-ignore-all lint/style/noMagicNumbers: unnecessary */
const SECOND = 1
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const WEEK = 7 * DAY
const MONTH = 30.4375 * DAY
const YEAR = 365.25 * DAY

const UNITS: readonly { unit: Intl.RelativeTimeFormatUnit; seconds: number }[] = [
  { unit: 'year', seconds: YEAR },
  { unit: 'month', seconds: MONTH },
  { unit: 'week', seconds: WEEK },
  { unit: 'day', seconds: DAY },
  { unit: 'hour', seconds: HOUR },
  { unit: 'minute', seconds: MINUTE },
  { unit: 'second', seconds: SECOND },
]

export function formatRelativeTime(
  input: Date | string | number,
  options?: {
    now?: Date | string | number
    numeric?: Intl.RelativeTimeFormatNumeric
    style?: Intl.RelativeTimeFormatStyle
    fallback?: string
  }
): string {
  const targetMs = input instanceof Date ? input.getTime() : new Date(input).getTime()
  if (Number.isNaN(targetMs)) {
    return options?.fallback ?? ''
  }

  const nowInput = options?.now ?? Date.now()
  const nowMs = nowInput instanceof Date ? nowInput.getTime() : new Date(nowInput).getTime()
  if (Number.isNaN(nowMs)) {
    return options?.fallback ?? ''
  }

  const diffSeconds = (targetMs - nowMs) / 1000
  const absSeconds = Math.abs(diffSeconds)

  const formatter = new Intl.RelativeTimeFormat('en', {
    numeric: options?.numeric ?? 'auto',
    style: options?.style ?? 'long',
  })

  if (absSeconds < 5) {
    return formatter.format(0, 'second') // "now" with numeric: 'auto'
  }

  for (const { unit, seconds } of UNITS) {
    if (absSeconds >= seconds || unit === 'second') {
      const value = Math.round(diffSeconds / seconds)
      return formatter.format(value, unit)
    }
  }

  return options?.fallback ?? ''
}
