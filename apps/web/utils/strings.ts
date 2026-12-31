export interface CapitalizeOptions {
  /** Lowercase the rest of the string after the first character. Default: false */
  lowerRest?: boolean
  /** Optional BCP 47 locale (e.g. `'en-US'`, `'es'`) for Turkish `i`/`İ` or accented casing. */
  locale?: string
  /** Trim leading whitespace before capitalizing. Default: false */
  trimStart?: boolean
}

export function formatRuleTitle(rule: string) {
  return rule
    .split('-')
    .filter(Boolean)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}

export function capitalize({
  value,
  options = {},
}: {
  value: string | null | undefined
  options?: CapitalizeOptions
}): string {
  if (!value) {
    return ''
  }

  const { lowerRest = false, locale, trimStart = false } = options
  const input = trimStart ? value.trimStart() : value
  if (!input) {
    return ''
  }

  const [first, ...rest] = [...input]
  const head = locale ? first?.toLocaleUpperCase(locale) : first?.toUpperCase()

  const tailStr = rest.join('')
  const tail = lowerRest
    ? locale
      ? tailStr.toLocaleLowerCase(locale)
      : tailStr.toLowerCase()
    : tailStr

  return `${head}${tail}`
}
