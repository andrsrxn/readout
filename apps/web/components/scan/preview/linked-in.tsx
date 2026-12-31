import { cn } from 'cn'
import { Media } from '@/components/scan/preview/shared'
import { type PreviewProps, resolvePreview } from '@/constants/open-graph'

/** LinkedIn feed link card: image, title and domain (description is not shown). No video for og:video. */
export function LinkedInPreview(props: PreviewProps) {
  const p = resolvePreview(props, 'og')

  return (
    <div
      className={cn(
        'w-full max-w-xl overflow-hidden border border-black/10 bg-[#edf3f8] font-sans xl:max-w-2xl',
        props.className
      )}>
      <Media image={p.image} video={p.video} className='aspect-[1.91/1] w-full bg-[#dce6f1]' />
      <div className='px-3 py-2.5'>
        <p className='line-clamp-2 text-sm leading-5 font-semibold text-black/90'>{p.title}</p>
        <p className='truncate text-xs leading-4 text-black/60'>{p.hostname}</p>
      </div>
    </div>
  )
}
