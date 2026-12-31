import { serveStatic } from '@hono/bun'
import { type ApiResponseError, TIMEOUT_REQUEST } from '@readout/constants/api'
import { COMPANY } from '@readout/constants/company'
import { ERRORS_HTTP } from '@readout/constants/errors'
import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { compress } from 'hono/compress'
import { cors } from 'hono/cors'
import { HTTPException } from 'hono/http-exception'
import { logger as requestLogger } from 'hono/logger'
import { requestId } from 'hono/request-id'
import { secureHeaders } from 'hono/secure-headers'
import { timeout } from 'hono/timeout'
import { env } from './config/env'
import { antiEmbed } from './middlewares/anti-embed'
import v1Routes from './routes/v1'
import { generateApiResponseError } from './utils/api'
import { isProdEnv } from './utils/env'
import { generateShortId } from './utils/tokens'

export const app = new Hono({
  strict: false,
})
  .basePath('/')
  .use('/favicon.ico', serveStatic({ path: './public/favicon.ico' }))
  .use(compress())
  .use(
    bodyLimit({
      // biome-ignore lint/style/noMagicNumbers: 1 MB
      maxSize: 1024 * 1024,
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
      removePoweredBy: true,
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

export const routes = app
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
    console.error('Global error: ', err)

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
