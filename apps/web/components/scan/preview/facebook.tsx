import { cn } from 'cn'
import { Media } from '@/components/scan/preview/shared'
import { type PreviewProps, resolvePreview } from '@/constants/open-graph'

/** Facebook feed link card. og:video renders as an inline player (poster + play). */
export function FacebookPreview(props: PreviewProps) {
  const p = resolvePreview(props, 'og')
  const hasMedia = Boolean(p.image || p.video)

  return (
    <div
      className={cn(
        'w-full max-w-xl overflow-hidden border border-[#ced0d4] bg-[#f0f2f5] font-sans xl:max-w-2xl',
        props.className
      )}>
      <Media image={p.image} video={p.video} className='aspect-[1.91/1] w-full bg-[#e4e6eb]' />
      <div className={cn('space-y-2 px-3 py-2.5', hasMedia && 'border-t border-[#ced0d4]')}>
        <p className='truncate text-[13px] leading-4 text-[#65676b] uppercase'>{p.hostname}</p>
        <p className='line-clamp-2 text-base leading-5 font-semibold text-[#050505]'>{p.title}</p>
        {p.description && (
          <p className='line-clamp-1 text-sm leading-5 text-[#65676b]'>{p.description}</p>
        )}
      </div>
    </div>
  )
}
