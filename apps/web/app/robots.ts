import type { MetadataRoute } from 'next'
import { SITE } from '@/constants/site'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api', '/terms', '/privacy', '/*?q='],
    },
    sitemap: `${SITE.baseUrl}/sitemap.xml`,
  }
}
