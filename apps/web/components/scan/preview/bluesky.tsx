import { IconGlobe } from '@andrsrxn/icons'
import { cn } from 'cn'
import { Media } from '@/components/scan/preview/shared'
import { type PreviewProps, resolvePreview } from '@/constants/open-graph'
/** Bluesky external link card (image, title, description, domain footer). */
export function BlueskyPreview(props: PreviewProps) {
  const p = resolvePreview(props, 'og')

  return (
    <div
      className={cn(
        'w-full max-w-xl overflow-hidden rounded-[12px] border border-[#d4dbe2] bg-white font-sans xl:max-w-2xl',
        props.className
      )}>
      <Media image={p.image} video={p.video} className='aspect-[1.91/1] w-full bg-[#eaeff3]' />
      <div className='px-3 py-2.5'>
        <p className='line-clamp-3 text-[15px] leading-5 font-semibold text-[#0b0f14]'>{p.title}</p>
        {p.description && (
          <p className='mt-0.5 line-clamp-2 text-sm leading-5 text-[#42576c]'>{p.description}</p>
        )}
      </div>
      <div className='flex items-center gap-1.5 border-t border-[#d4dbe2] px-3 py-2 text-xs leading-4 text-[#6f869f]'>
        <IconGlobe className='h-3.5 w-3.5' />
        <span className='truncate'>{p.hostname}</span>
      </div>
    </div>
  )
}
