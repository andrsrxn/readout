import { COMPANY } from '@readout/constants/company'
import { SITE } from '@/constants/site'

export const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE.baseUrl}/#website`,
      url: SITE.baseUrl,
      name: COMPANY.fullName,
      description: COMPANY.description,
      inLanguage: 'en',
    },
  ],
} as const
