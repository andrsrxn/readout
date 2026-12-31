import { createMiddleware } from 'hono/factory'
import { env } from '../config/env'
import { createClientIp } from '../utils/ip'

export interface ClientIpEnv {
  // biome-ignore lint/style/useNamingConvention: Hono naming convention
  Variables: {
    ip: string | null
    ipKey: string
  }
}

/**
 * Hono adapter. Sets c.get('ip') and c.get('ipKey').
 *
 *   app.use('/api/*', validateIp({ trust: 'vercel', secret: env.IP_HASH_SECRET }))
 *
 * Other frameworks: createClientIp(opts).identify(name => request.headers.get(name))
 */
export function validateIp() {
  const ci = createClientIp({
    secret: env.IP_HASH_SECRET,
    trust: 'cloudflare',
    fallbackIp: '127.0.0.1',
  })
  return createMiddleware<ClientIpEnv>(async (c, next) => {
    const { ip, key } = ci.identify(name => c.req.header(name))
    c.set('ip', ip)
    c.set('ipKey', key)
    await next()
  })
}
