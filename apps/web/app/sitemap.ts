import type { MetadataRoute } from 'next'
import { SITE } from '@/constants/site'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE.baseUrl,
      lastModified: new Date('2026-11-24'),
      changeFrequency: 'monthly',
      priority: 1,
    },
  ]
}
