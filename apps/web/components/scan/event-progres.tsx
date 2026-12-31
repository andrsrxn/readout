'use client'

import { IconCheckCircle, IconSpinner, IconWarningCircle, IconXCircle } from '@andrsrxn/icons'
import type { ScanEvent } from '@readout/constants/scan'

export type ScanProgressEvent = ScanEvent | 'waiting' | 'redirecting'

interface ScanEventProgressProps {
  events: readonly ScanProgressEvent[]
  labels?: Partial<Record<ScanProgressEvent, { title: string; description: string }>>
}

const EVENT_META: Record<ScanProgressEvent, { title: string; description: string }> = {
  waiting: {
    title: 'Waiting',
    description: 'Starting scan soon...',
  },
  http: {
    title: 'HTTP and Network',
    description: 'Inspecting headers, redirects, and timing',
  },
  metadata: {
    title: 'Metadata',
    description: 'Collecting SEO tags, icons, and structured data',
  },
  'public-files': {
    title: 'Public Files',
    description: 'Checking robots.txt, manifests, and candidates',
  },
  'tech-stack': {
    title: 'Tech Stack',
    description: 'Detecting frameworks, libraries, and runtime signals',
  },
  style: {
    title: 'Styles and Typography',
    description: 'Sampling computed fonts, colors, and layout metrics',
  },
  content: {
    title: 'Content and HTML',
    description: 'Analyzing headings, media, links, and markup quality',
  },
  accessibility: {
    title: 'Accessibility',
    description: 'Running WCAG checks with axe-core',
  },
  security: {
    title: 'Security',
    description: 'Auditing headers, CSP, forms, and WAF indicators',
  },
  infrastructure: {
    title: 'Infrastructure',
    description: 'Inspecting TLS certificates and DNS records',
  },
  screenshot: {
    title: 'Screenshot',
    description: 'Capturing and optimizing the page preview',
  },
  completed: {
    title: 'Completed',
    description: 'Scan report is ready',
  },
  error: {
    title: 'Scan Failed',
    description: 'The scan stopped due to an error',
  },
  redirecting: {
    title: 'Redirecting',
    description: 'Opening your scan report',
  },
  canceled: {
    title: 'Scan Canceled',
    description: 'The scan was canceled',
  },
}

export const ScanEventProgress = ({ events, labels }: ScanEventProgressProps) => {
  if (events.length === 0) {
    return null
  }

  const lastIndex = events.length - 1

  return (
    <div className='wrapper absolute top-0 left-1/2 z-10 mt-12 h-[50dvh] max-w-md -translate-x-1/2 mask-t-from-70% lg:mt-2'>
      <div className='flex h-full scrollbar-none flex-col-reverse gap-4 overflow-y-auto pt-28'>
        {[...events].reverse().map((event, reversedIndex) => {
          const originalIndex = lastIndex - reversedIndex
          const isLast = originalIndex === lastIndex
          const isError = event === 'error'
          const isCompleted = event === 'completed'
          const isCanceled = event === 'canceled'
          const isRedirecting = event === 'redirecting'
          const isSpinning = isLast && (isRedirecting || !(isError || isCompleted || isCanceled))

          const meta = labels?.[event] ??
            EVENT_META[event] ?? {
              title: event,
              description: '',
            }

          return (
            <div
              key={`${event}-${originalIndex}`}
              data-variant={isError ? 'error' : 'default'}
              className='bg-card data-[variant=error]:border-destructive/50 animate-in fade-in zoom-in-80 flex w-full shrink-0 gap-4 border p-4 duration-300 ease-in-out'>
              <div>
                {isError ? (
                  <IconXCircle className='text-destructive animate-in zoom-in size-6 duration-350 ease-in-out' />
                ) : isSpinning ? (
                  <IconSpinner className='text-primary size-6 animate-spin' />
                ) : isCanceled ? (
                  <IconWarningCircle className='animate-in zoom-in size-6 text-amber-500 duration-350 ease-in-out' />
                ) : (
                  <IconCheckCircle className='animate-in zoom-in size-6 text-emerald-500 duration-350 ease-in-out' />
                )}
              </div>
              <div>
                <span className='font-semibold'>{meta.title}</span>
                {meta.description ? (
                  <p className='text-muted-foreground line-clamp-1 text-sm'>{meta.description}</p>
                ) : null}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
