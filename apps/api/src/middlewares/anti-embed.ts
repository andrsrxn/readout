import { createMiddleware } from 'hono/factory'
import { HTTPException } from 'hono/http-exception'
import { ERRORS_HTTP } from '@readout/constants/errors'

const BLOCKED_DESTINATIONS = new Set(['iframe', 'frame', 'embed', 'object'])

/**
 * Middleware that blocks requests attempting to embed API endpoints in HTML elements
 * (such as <iframe>, <frame>, <embed>, or <object>) using standard W3C Fetch Metadata.
 */
export const antiEmbed = createMiddleware(async (c, next) => {
  const dest = c.req.header('sec-fetch-dest')

  if (dest && BLOCKED_DESTINATIONS.has(dest.toLowerCase())) {
    throw new HTTPException(ERRORS_HTTP.forbidden.statusCode, {
      message: 'Embedding API endpoints in iframe, embed, or object is forbidden',
    })
  }

  await next()
})
