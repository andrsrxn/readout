import type { NextConfig } from 'next'
import { SERVICES } from '@/constants/services'

// biome-ignore lint/style/noProcessEnv: only way to check
// biome-ignore lint/correctness/noProcessGlobal: only way to check
const isDev = process.env.NODE_ENV === 'development'

const connectServices = `${SERVICES.media} ${SERVICES.analytics} ${SERVICES.api}`
const scriptServices = `${SERVICES.analytics}`
const imgServices = `${SERVICES.media}`

const cspHeader = ` 
    default-src 'self';
    script-src 'self' 'unsafe-inline' ${isDev ? "'unsafe-eval' blob:" : ''} ${scriptServices} ;
    connect-src 'self' ${connectServices};
    style-src 'self';
    frame-src 'self';
    img-src 'self' blob: data: ${imgServices};
    media-src ${imgServices};
    object-src 'none';
    font-src 'self';
    worker-src 'self' ${isDev ? ' blob:' : ''};
    base-uri 'self';
    form-action 'self';
    frame-ancestors 'none';
    script-src-attr 'none';
    ${isDev ? '' : 'upgrade-insecure-requests'}
    `

const headers = [
  {
    key: 'Content-Security-Policy',
    value: cspHeader.replace(/\n/gu, ''),
  },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin',
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=31536000; includeSubDomains; preload',
  },
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
  { key: 'X-Download-Options', value: 'noopen' },
  {
    key: 'X-Permitted-Cross-Domain-Policies',
    value: 'none',
  },
]

if (!isDev) {
  headers.push(
    {
      key: 'Origin-Agent-Cluster',
      value: '?1',
    },
    {
      key: 'Strict-Transport-Security',
      value: 'max-age=31536000; includeSubDomains; preload',
    }
  )
}

const nextConfig: NextConfig = {
  // biome-ignore lint/suspicious/useAwait: next js headers() must return a promise.
  async headers() {
    return [
      {
        source: '/((?!api|_next|_vercel|url|.*\\..*).*)',
        headers,
      },
    ]
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  trailingSlash: false,
  poweredByHeader: false,
  experimental: {
    staleTimes: {
      static: 30,
      dynamic: 60,
    },
    optimizePackageImports: ['@andrsrxn/icons'],
  },
  typedRoutes: false,
  images: {
    unoptimized: true,
  },
}

export default nextConfig
