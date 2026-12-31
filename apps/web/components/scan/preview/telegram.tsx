import { cn } from 'cn'
import { Media } from '@/components/scan/preview/shared'
import { type PreviewProps, resolvePreview } from '@/constants/open-graph'

/** Telegram incoming message with web page preview (accent bar, site name, title, text, media). */
export function TelegramPreview(props: PreviewProps) {
  const p = resolvePreview(props, 'og')

  return (
    <div
      className={cn(
        'flex w-full max-w-xl items-end justify-end bg-[#a5c19b] p-4 font-sans xl:max-w-2xl',
        props.className
      )}>
      <div className='max-w-[340px] rounded-[14px] rounded-br-[4px] bg-white px-2.5 py-1.5 shadow-sm'>
        <p className='text-sm leading-5 break-all text-[#168acd]'>{p.href}</p>
        <div className='mt-1 border-l-2 border-[#3390ec] pl-2'>
          <p className='truncate text-sm leading-5 font-medium text-[#3390ec]'>
            {p.siteName ?? p.hostname}
          </p>
          <p className='text-sm leading-5 font-medium text-black'>{p.title}</p>
          {p.description && (
            <p className='line-clamp-4 text-sm leading-5 text-black'>{p.description}</p>
          )}
          <Media
            image={p.image}
            video={p.video}
            className={cn(
              'mt-1.5 w-full rounded-[8px] bg-[#e8eef3]',
              p.video ? 'aspect-video' : 'aspect-[1.91/1]'
            )}
          />
        </div>
        <p className='mt-0.5 text-right text-[11px] leading-4 text-[#a0acb6]'>12:00</p>
      </div>
    </div>
  )
}
