import process from 'node:process'
import { ERRORS_HTTP } from '@readout/constants/errors'
import type { Context } from 'hono'
import type { $ZodError } from 'zod/v4/core'
import { generateApiResponseError } from './api'

let isShuttingDown = false
const SHUTDOWN_TIMEOUT = 10_000

export async function handleShutdown({
  signal,
  server,
}: {
  signal: string
  server: Bun.Server<undefined>
}) {
  if (isShuttingDown) {
    return
  }
  isShuttingDown = true

  console.log(`\nReceived ${signal}. Starting graceful shutdown...`)

  // Force exit safety if the server takes too long
  const forceExitTimeout = setTimeout(() => {
    console.error('Graceful shutdown timed out. Forcefully terminating.')
    process.exit(1)
  }, SHUTDOWN_TIMEOUT)

  try {
    // Stop accepting new connections and wait for active requests to finish
    await server.stop()
    console.log('HTTP server closed.')

    // Close Database or Redis connections here
    // await db.end()
    // await redis.quit()

    clearTimeout(forceExitTimeout)
    console.log('Graceful shutdown completed.')
    process.exit(0)
  } catch (error) {
    console.error('Error during graceful shutdown:', error)
    process.exit(1)
  }
}

export function handleFatalCrash({
  type,
  error,
  server,
}: {
  type: string
  error: unknown | Error
  server: Bun.Server<undefined>
}) {
  console.error(`Fatal ${type}:`, error)
  // Force stop immediately (true = don't wait for in-flight requests)
  try {
    server.stop(true)
  } catch {}

  process.exit(1)
}

export function sendFieldValidationErrors({ errors, c }: { errors: $ZodError; c: Context }) {
  const byField = new Map<string, string>()

  for (const issue of errors.issues) {
    const field = issue.path.map(String).join('.') // 'url', or 'items.0.name' for nested fields
    if (!byField.has(field)) {
      byField.set(field, issue.message)
    }
  }

  const fieldErrors = [...byField].map(([field, message]) => ({ field, message }))

  return generateApiResponseError({ error: ERRORS_HTTP.badRequest, c, errors: fieldErrors })
}
