import { cn } from 'cn'
import { Media } from '@/components/scan/preview/shared'
import { type PreviewProps, resolvePreview } from '@/constants/open-graph'

export interface WhatsAppPreviewProps extends PreviewProps {
  /** Outgoing (green) or incoming (white) bubble. */
  sent?: boolean
  time?: string
}

/** WhatsApp message with link preview. WhatsApp never plays video: image only. */
export function WhatsAppPreview({ sent = true, time = '12:00', ...props }: WhatsAppPreviewProps) {
  const p = resolvePreview(props, 'og')

  return (
    <div
      className={cn(
        'flex w-full max-w-xl bg-[#efeae2] p-4 font-sans xl:max-w-2xl',
        sent ? 'justify-end' : 'justify-start',
        props.className
      )}>
      <div
        className={cn(
          'w-[300px] max-w-full rounded-[12px] p-1 shadow-[0_1px_0.5px_rgba(11,20,26,0.13)]',
          sent ? 'bg-[#d9fdd3]' : 'bg-white'
        )}>
        <div className='overflow-hidden rounded-[10px] bg-black/[0.06]'>
          <Media image={p.image} video={p.video} className='aspect-[1.91/1] w-full' />
          <div className='px-2.5 py-2'>
            <p className='line-clamp-2 text-sm leading-[19px] font-medium text-[#111b21]'>
              {p.title}
            </p>
            {p.description && (
              <p className='line-clamp-2 text-[13px] leading-[18px] text-[#667781]'>
                {p.description}
              </p>
            )}
            <p className='truncate text-xs leading-4 text-[#667781]'>{p.hostname}</p>
          </div>
        </div>

        <p className='px-1.5 pt-1 text-sm leading-[19px] break-all text-[#027eb5]'>{p.href}</p>
        <div className='flex items-center justify-end gap-1 px-1.5 pb-0.5 text-[11px] leading-4 text-[#667781]'>
          <span>{time}</span>
          {sent && (
            <svg
              viewBox='0 0 18 12'
              className='h-3 w-[18px]'
              fill='none'
              stroke='#53bdeb'
              strokeWidth='1.6'
              strokeLinecap='round'
              strokeLinejoin='round'
              aria-hidden='true'>
              <path d='M1 6.5l3.5 3.5L11 2.5M7 9.5l1 1L15 2.5' />
            </svg>
          )}
        </div>
      </div>
    </div>
  )
}
