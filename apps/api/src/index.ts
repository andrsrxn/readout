import { env } from './config/env'
import { handleFatalCrash, handleShutdown } from './utils/errors'
import { app } from './app'
import process from 'node:process'

const server = Bun.serve({
  port: env.PORT,
  fetch: app.fetch,
  idleTimeout: 30,
})

console.log(`Server running on port ${server.port}`)

// Graceful shutdown
process.on('SIGINT', () => handleShutdown({ signal: 'SIGINT', server }))
process.on('SIGTERM', () => handleShutdown({ signal: 'SIGTERM', server }))

// Handle fatal crashes
process.on('uncaughtException', err =>
  handleFatalCrash({ type: 'uncaughtException', error: err, server })
)
process.on('unhandledRejection', reason =>
  handleFatalCrash({ type: 'unhandledRejection', error: reason, server })
)
