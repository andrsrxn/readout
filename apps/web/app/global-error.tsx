'use client'

import { fontMono, fontSans } from '@/utils/fonts'
import './globals.css'
import { cn } from 'cn'
import type { Metadata, Viewport } from 'next'
import { baseMetadata, baseViewport } from '@/constants/metadata'

export const metadata: Metadata = baseMetadata
export const viewport: Viewport = baseViewport

export default function ErrorPage({
  retry,
}: {
  error: Error & { digest?: string }
  retry: () => void
}) {
  return (
    <html lang='en' className={cn(fontSans.variable, fontMono.variable)}>
      <body>
        <main>
          <h1>Global Error</h1>
          <button type='button' onClick={retry}>
            Retry
          </button>
        </main>
      </body>
    </html>
  )
}
