import type { ScanReport } from '@readout/constants/scan'
import type { ReactNode } from 'react'
import { BrowserTab } from '@/components/scan/preview/browser-tab'

export const PreviewCell = ({ children, label }: { label?: string; children: ReactNode }) => (
  <div className='outline-border flex w-full min-w-0 flex-col gap-2'>
    {label && <h3 className='text-sm font-medium text-neutral-500'>{label}</h3>}
    {children}
  </div>
)

export const FaviconPreview = ({
  title,
  icons,
  url,
}: {
  title: string | null
  icons: ScanReport['metadata']['icons']
  url: string
}) => {
  return (
    <div className='grid gap-8 md:grid-cols-2'>
      <PreviewCell label='Browser tab (light)'>
        <BrowserTab
          className='lg:zoom-120'
          title={title}
          faviconUrl={icons.favicon ?? icons.appleTouch ?? null}
          url={url}
          theme='light'
        />
      </PreviewCell>
      <PreviewCell label='Browser tab (dark)'>
        <BrowserTab
          className='lg:zoom-120'
          title={title}
          faviconUrl={icons.faviconDark ?? icons.favicon ?? icons.appleTouch ?? null}
          url={url}
          theme='dark'
        />
      </PreviewCell>
    </div>
  )
}
