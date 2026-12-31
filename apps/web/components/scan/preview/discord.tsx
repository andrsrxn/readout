import { cn } from 'cn'
import { Media } from '@/components/scan/preview/shared'
import { type PreviewProps, resolvePreview } from '@/constants/open-graph'

export interface DiscordPreviewProps extends PreviewProps {
  /** <meta name="theme-color">; colors the embed's left border. */
  themeColor?: string | null
  /** Show the pasted link above the embed (like in chat). */
  showMessageUrl?: boolean
}

/**
 * Discord embed. twitter:card="summary" gives a small right thumbnail,
 * everything else a large image. og:video plays inline (poster + play here).
 */
export function DiscordPreview({
  themeColor,
  showMessageUrl = true,
  ...props
}: DiscordPreviewProps) {
  const p = resolvePreview(props, 'og')
  const thumb = p.twitterCard === 'summary' && Boolean(p.image) && !p.video

  return (
    <div
      className={cn(
        'w-full max-w-xl bg-[#313338] p-4 font-sans text-[#dbdee1] xl:max-w-2xl',
        props.className
      )}>
      {showMessageUrl && (
        <p className='mb-1 text-base leading-[22px] break-all text-[#00a8fc]'>{p.href}</p>
      )}

      <div
        className='flex max-w-[432px] overflow-hidden rounded border-l-4 bg-[#2b2d31]'
        // biome-ignore lint/style/noInlineStyles: based on variable
        style={{ borderLeftColor: themeColor || '#1e1f22' }}>
        <div className='grid min-w-0 flex-1 gap-2 py-2 pr-4 pb-4 pl-3'>
          <div className='min-w-0'>
            {p.siteName && (
              <p className='truncate text-xs leading-4 text-[#b5bac1]'>{p.siteName}</p>
            )}
            <p className='mt-1 text-base leading-[22px] font-semibold text-[#00a8fc]'>{p.title}</p>
          </div>
          {p.description && <p className='line-clamp-4 text-sm leading-[18px]'>{p.description}</p>}
          {!thumb && (
            <Media
              image={p.image}
              video={p.video}
              className={cn(
                'mt-1 w-full max-w-[400px] rounded bg-[#1e1f22]',
                p.video ? 'aspect-video' : 'aspect-[1.91/1]'
              )}
            />
          )}
        </div>
        {thumb && (
          <div className='py-2 pr-4'>
            <Media image={p.image} className='mt-1 h-20 w-20 rounded bg-[#1e1f22]' />
          </div>
        )}
      </div>
    </div>
  )
}
