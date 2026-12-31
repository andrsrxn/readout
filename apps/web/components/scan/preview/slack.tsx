import { cn } from 'cn'
import { Favicon, Media } from '@/components/scan/preview/shared'
import { type PreviewProps, resolvePreview } from '@/constants/open-graph'

/** Slack link unfurl. Video gets a poster with a play badge (Slack expands it inline). */
export function SlackPreview(props: PreviewProps) {
  const p = resolvePreview(props, 'og')
  const thumb = p.twitterCard === 'summary' && Boolean(p.image) && !p.video

  return (
    <div
      className={cn(
        'w-full max-w-xl bg-white p-4 font-sans text-[15px] text-[#1d1c1d] xl:max-w-2xl',
        props.className
      )}>
      <p className='mb-1 leading-[22px] break-all text-[#1264a3]'>{p.href}</p>

      <div className='mt-2 flex gap-3'>
        <div className='w-1 shrink-0 rounded-full bg-[#dddddd]' />
        <div className='flex max-w-[520px] min-w-0 flex-1 gap-3'>
          <div className='min-w-0 flex-1'>
            <div className='flex items-center gap-1.5 text-[13px] leading-[18px] font-bold'>
              <Favicon src={p.favicon} className='h-4 w-4 rounded-[4px]' />
              <span className='truncate'>{p.siteName ?? p.hostname}</span>
            </div>
            <p className='leading-[22px] font-bold text-[#1264a3]'>{p.title}</p>
            {p.description && <p className='line-clamp-5 leading-[22px]'>{p.description}</p>}
            {!thumb && (
              <Media
                image={p.image}
                video={p.video}
                className='mt-2 aspect-[1.91/1] w-full max-w-[360px] rounded-[12px] bg-[#f0f0f0]'
              />
            )}
          </div>
          {thumb && (
            <Media
              image={p.image}
              className='h-[75px] w-[75px] shrink-0 rounded-[12px] bg-[#f0f0f0]'
            />
          )}
        </div>
      </div>
    </div>
  )
}
