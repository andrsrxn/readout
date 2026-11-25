import { randomBytes } from 'node:crypto'

// Produces: "req_a7b9c1d2e3f4" (12 hex characters)
export function generateShortId({
  prefix = 'req',
  length = 12,
}: {
  prefix?: string
  length?: number
} = {}) {
  return `${prefix}_${randomBytes(length / 2).toString('hex')}`
}
