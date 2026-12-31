import { cn } from 'cn'
import { Favicon } from '@/components/scan/preview/shared'
import { formatBreadcrumb, type PreviewProps, resolvePreview } from '@/constants/open-graph'

export interface GoogleSearchPreviewProps extends PreviewProps {}

/** Google SERP result. Prefers <title> / meta description, then falls back to OG. */
export function GoogleSearchPreview({ ...props }: GoogleSearchPreviewProps) {
  const p = resolvePreview(props, 'basic')

  return (
    <div
      className={cn(
        'w-full max-w-xl border p-4 font-sans xl:max-w-2xl',
        'bg-white dark:bg-[#202124]',
        props.className
      )}>
      <div className='flex items-center gap-3'>
        <span
          className={cn(
            'grid h-7 w-7 shrink-0 place-items-center rounded-full',
            'overflow-hidden rounded-full bg-[#f1f3f4] dark:bg-[#3c4043]'
          )}>
          <Favicon
            src={p.appleTouchIcon ?? p.favicon}
            className={cn(
              'h-[18px] w-[18px]',
              p.appleTouchIcon ? 'size-full rounded-full object-cover' : ''
            )}
          />
        </span>
        <div className='min-w-0'>
          <p className={cn('truncate text-sm leading-5', 'text-[#202124] dark:text-[#dadce0]')}>
            {p.siteName ?? p.hostname}
          </p>
          <p
            className={cn('truncate text-xs leading-[18px]', 'text-[#4d5156] dark:text-[#bdc1c6]')}>
            {formatBreadcrumb(p.href)}
          </p>
        </div>
      </div>
      <p
        className={cn(
          'mt-2 truncate text-xl leading-[26px]',
          'text-[#1a0dab] dark:text-[#8ab4f8]'
        )}>
        {p.title}
      </p>
      {p.description && (
        <p
          className={cn(
            'mt-1 line-clamp-2 text-sm leading-[22px]',
            'text-[#4d5156] dark:text-[#bdc1c6]'
          )}>
          {p.description}
        </p>
      )}
    </div>
  )
}
