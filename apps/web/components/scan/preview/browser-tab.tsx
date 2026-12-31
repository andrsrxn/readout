import { IconLock, IconPlus, IconX } from '@andrsrxn/icons'
import { cn } from 'cn'
import { Favicon } from '@/components/scan/preview/shared'
import { getHostname, type PreviewTheme } from '@/constants/open-graph'

export interface BrowserTabProps {
  faviconUrl?: string | null
  /** Site URL, shown in the address bar. */
  url: string
  /** Falls back to the hostname. */
  title?: string | null
  theme?: PreviewTheme
  className?: string
}

/** Chrome-style tab strip + address bar. */
export function BrowserTab({
  faviconUrl = null,
  url,
  title,
  theme = 'light',
  className,
}: BrowserTabProps) {
  const dark = theme === 'dark'
  const host = getHostname(url)
  const label = title?.trim() || host

  return (
    <div
      className={cn(
        'w-full max-w-xl overflow-hidden font-sans select-none xl:max-w-2xl',
        dark ? 'dark: bg-[#202124]' : 'bg-[#dee1e6]',
        className
      )}>
      <div className='flex items-end gap-1 px-2 pt-2'>
        <div
          className={cn(
            'flex h-9 w-60 items-center gap-2 rounded-t-[12px] px-3',
            dark ? 'bg-[#35363a] text-[#e8eaed]' : 'bg-white text-[#3c4043]'
          )}>
          <Favicon src={faviconUrl} className='h-4 w-4' />
          <span className='min-w-0 flex-1 truncate text-xs'>{label}</span>
          <IconX className='size-4 opacity-70' />
        </div>
        <IconPlus
          className={cn('mb-2.5 ml-2 h-4 w-4', dark ? 'text-[#9aa0a6]' : 'text-[#5f6368]')}
        />
      </div>

      <div className={cn('flex h-10 items-center px-3', dark ? 'bg-[#35363a]' : 'bg-white')}>
        <div
          className={cn(
            'flex h-7 flex-1 items-center gap-2 rounded-full px-3 text-xs',
            dark ? 'bg-[#202124] text-[#e8eaed]' : 'bg-[#f1f3f4] text-[#202124]'
          )}>
          <IconLock className='size-3.5 opacity-70' />
          <span className='truncate'>{host}</span>
        </div>
      </div>
    </div>
  )
}
