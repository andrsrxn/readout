import type { Metadata, Viewport } from 'next'
import './globals.css'
import { cn } from 'cn'
import type { ReactNode } from 'react'
import { preconnect } from 'react-dom'
import { LayoutHeader } from '@/components/layout/header'
import { AppProvider } from '@/components/providers/app-provider'
import { Toaster } from '@/components/ui/toast'
import { baseMetadata, baseViewport } from '@/constants/metadata'
import { SERVICES } from '@/constants/services'
import { structuredData } from '@/constants/structured-data'
import { fontMono, fontSans } from '@/utils/fonts'

export const metadata: Metadata = baseMetadata
export const viewport: Viewport = baseViewport

export default function RootLayout({ children }: { children: ReactNode }) {
  preconnect(SERVICES.media, {
    crossOrigin: 'anonymous',
  })
  preconnect(SERVICES.api, { crossOrigin: 'use-credentials' })

  return (
    <html suppressHydrationWarning lang='en' className={cn(fontSans.variable, fontMono.variable)}>
      <body>
        <AppProvider>
          <LayoutHeader />
          {children}
          <script
            type='application/ld+json'
            // biome-ignore lint/security/noDangerouslySetInnerHtml: jsonLd is safe
            dangerouslySetInnerHTML={{
              // biome-ignore lint/style/useNamingConvention: react api
              __html: JSON.stringify(structuredData).replace(/</gu, '\\u003c'),
            }}
          />
          <Toaster />
        </AppProvider>
      </body>
    </html>
  )
}
