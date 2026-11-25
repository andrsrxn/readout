import { env } from './config/env'
import { isProdEnv } from './utils/env'
import { serveStatic } from '@hono/bun'
import { COMPANY } from '@readout/constants/company'
import { Hono } from 'hono'
import { compress } from 'hono/compress'
import { secureHeaders } from 'hono/secure-headers'
import { logger as requestLogger } from 'hono/logger'
import { cors } from 'hono/cors'
import type { ApplyGlobalResponse } from 'hono/client'
import { TIMEOUT_REQUEST, type ApiResponseError } from '@readout/constants/api'
import { ERRORS_HTTP } from '@readout/constants/errors'
import { timeout } from 'hono/timeout'
import { HTTPException } from 'hono/http-exception'
import { handleFatalCrash, handleShutdown } from './utils/errors'
import { antiEmbed } from './middlewares/anti-embed'
import type { StatusCodeClientError, StatusCodeServerError } from '@readout/constants/status'
import { bodyLimit } from 'hono/body-limit'
import { generateApiResponseError } from '@/utils/api'
import { requestId } from 'hono/request-id'
import { generateShortId } from '@/utils/tokens'
import v1Routes from '@/routes/v1'

const app = new Hono({
  strict: false,
})
  .basePath('/')
  .use('/favicon.ico', serveStatic({ path: './public/favicon.ico' }))
  .use(compress())
  .use(
    bodyLimit({
      maxSize: 1024 * 1024, // 1MB global limit
      onError: c => {
        return generateApiResponseError({ error: ERRORS_HTTP.payloadTooLarge, c })
      },
    })
  )
  .use(
    cors({
      origin: [env.WEB_URL],
      allowMethods: ['POST', 'GET', 'OPTIONS', 'PUT', 'PATCH', 'DELETE'],
      allowHeaders: ['Content-Type', 'Authorization'],
      exposeHeaders: ['Content-Length', 'X-Request-Id'],
      maxAge: 7200,
      credentials: true,
    })
  )
  .use(requestId({ generator: () => generateShortId() }))
  .use(
    secureHeaders({
      referrerPolicy: 'strict-origin-when-cross-origin',
      xDnsPrefetchControl: 'on',
      xPermittedCrossDomainPolicies: 'none',
      xDownloadOptions: 'noopen',
      xContentTypeOptions: 'nosniff',
      xXssProtection: '1; mode=block',
      xFrameOptions: 'DENY',
      contentSecurityPolicy: {
        defaultSrc: ["'none'"], // API should not load anything
        frameAncestors: ["'none'"], // API cannot be framed
      },
      originAgentCluster: isProdEnv(env.NODE_ENV) ? '?1' : undefined,
      strictTransportSecurity: isProdEnv(env.NODE_ENV)
        ? 'max-age=15552000; includeSubDomains; preload'
        : undefined,
    })
  )
  .use(requestLogger())
  .use(antiEmbed)
  .use(timeout(TIMEOUT_REQUEST, new HTTPException(ERRORS_HTTP.requestTimeout.statusCode)))

const routes = app
  .get('/', c => c.text(`${COMPANY.fullName} API is running!`))
  .get('/health', c => c.text('OK'))
  .route('/v1', v1Routes)
  .notFound(c => {
    return c.json<ApiResponseError>(
      {
        data: null,
        error: {
          message: ERRORS_HTTP.notFound.message,
          statusCode: ERRORS_HTTP.notFound.statusCode,
          type: ERRORS_HTTP.notFound.type,
          requestId: c.get('requestId'),
        },
      },
      ERRORS_HTTP.notFound.statusCode
    )
  })
  .onError((err, c) => {
    console.error(err)

    if (err instanceof HTTPException) {
      // if is request time out throw error
      if (err.status === ERRORS_HTTP.requestTimeout.statusCode) {
        return c.json<ApiResponseError>(
          {
            data: null,
            error: {
              message: err.message,
              statusCode: err.status,
              type: ERRORS_HTTP.requestTimeout.type,
              requestId: c.get('requestId'),
            },
          },
          ERRORS_HTTP.requestTimeout.statusCode
        )
      }

      // else throw unknown error
      return c.json<ApiResponseError>(
        {
          data: null,
          error: {
            message: err.message,
            statusCode: err.status,
            type: ERRORS_HTTP.unknown.type,
            requestId: c.get('requestId'),
          },
        },
        ERRORS_HTTP.unknown.statusCode
      )
    }

    return c.json<ApiResponseError>(
      {
        data: null,
        error: {
          message: ERRORS_HTTP.serverError.message,
          statusCode: ERRORS_HTTP.serverError.statusCode,
          type: ERRORS_HTTP.serverError.type,
          requestId: c.get('requestId'),
        },
      },
      ERRORS_HTTP.serverError.statusCode
    )
  })

// For client RPC
export type AppType = ApplyGlobalResponse<
  typeof routes,
  {
    [key in StatusCodeClientError | StatusCodeServerError]: { json: ApiResponseError }
  }
>

const server = Bun.serve({
  port: env.PORT,
  fetch: app.fetch,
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
