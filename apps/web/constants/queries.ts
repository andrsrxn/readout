/** biome-ignore-all lint/style/noMagicNumbers: miliseconds calculation */
export const QUERIES = {
  staleTime: 1000 * 60 * 5,
  gcTime: 1000 * 60 * 5,
  maxRetries: 2,
} as const
