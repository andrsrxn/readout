import { cn } from 'cn'
import { Media } from '@/components/scan/preview/shared'
import { type PreviewProps, type PreviewTheme, resolvePreview } from '@/constants/open-graph'

export interface InstagramDmPreviewProps extends PreviewProps {
  theme?: PreviewTheme
  /** Sent (gradient bubble) or received (grey bubble). */
  sent?: boolean
}

/** Instagram DM: link text bubble + link card. Instagram shows image, title and domain only (no video). */
export function InstagramDmPreview({
  theme = 'light',
  sent = false,
  ...props
}: InstagramDmPreviewProps) {
  const p = resolvePreview(props, 'og')
  const dark = theme === 'dark'

  return (
    <div
      className={cn(
        'flex aspect-video w-full max-w-xl flex-1 shrink-0 flex-col items-end justify-end gap-2 border p-4 font-sans xl:max-w-2xl',
        sent ? 'items-end' : 'items-start',
        'bg-white dark:bg-black',
        props.className
      )}>
      <p
        className={cn(
          'max-w-[260px] rounded-[22px] px-3.5 py-2 text-sm leading-[18px] break-all',
          sent
            ? 'bg-gradient-to-br from-[#8a3ffc] to-[#4c5bfa] text-white'
            : dark
              ? 'bg-[#262626] text-white'
              : 'bg-[#efefef] text-black'
        )}>
        {p.href}
      </p>

      <div
        className={cn(
          'w-[260px] overflow-hidden rounded-[22px]',
          dark ? 'bg-[#262626]' : 'bg-[#efefef]'
        )}>
        <Media image={p.image} video={p.video} className='aspect-[1.91/1] w-full' />
        <div className='px-3.5 py-2.5'>
          <p
            className={cn(
              'line-clamp-2 text-sm leading-[18px] font-semibold',
              dark ? 'text-white' : 'text-black'
            )}>
            {p.title}
          </p>
          <p
            className={cn(
              'truncate text-xs leading-4',
              dark ? 'text-[#a8a8a8]' : 'text-[#737373]'
            )}>
            {p.hostname}
          </p>
        </div>
      </div>
    </div>
  )
}
