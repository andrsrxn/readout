import { randomBytes } from 'node:crypto'

// Produces: "req_a7b9c1d2e3f4" (12 hex characters)
export function generateShortId(prefix: string = 'req') {
  return `${prefix}_${randomBytes(6).toString('hex')}`
}
