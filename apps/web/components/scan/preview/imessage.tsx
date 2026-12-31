import { cn } from 'cn'
import { Media } from '@/components/scan/preview/shared'
import { type PreviewProps, type PreviewTheme, resolvePreview } from '@/constants/open-graph'

export interface IMessagePreviewProps extends PreviewProps {
  theme?: PreviewTheme
}

/** iMessage rich link card: image, title, domain. (No description, no inline video.) */
export function IMessagePreview({ theme = 'light', ...props }: IMessagePreviewProps) {
  const p = resolvePreview(props, 'og')

  return (
    <div
      className={cn(
        'flex aspect-video w-full max-w-xl items-end justify-end border p-4 font-sans xl:max-w-2xl',
        'bg-white dark:bg-black',
        props.className
      )}>
      <div
        className={cn(
          'w-[270px] overflow-hidden rounded-[18px]',
          'bg-[#e9e9eb] dark:bg-[#26252a]'
        )}>
        <Media image={p.image} video={p.video} className='aspect-[1.91/1] w-full' />
        <div className='px-3 py-2'>
          <p
            className={cn(
              'line-clamp-2 text-[15px] leading-5 font-semibold',
              'text-black dark:text-white'
            )}>
            {p.title}
          </p>
          <p
            className={cn(
              'truncate text-[13px] leading-[18px]',
              'text-[#8a8a8e] dark:text-[#98989d]'
            )}>
            {p.hostname}
          </p>
        </div>
      </div>
    </div>
  )
}
