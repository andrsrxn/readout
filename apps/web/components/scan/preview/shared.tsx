import { IconGlobe } from '@andrsrxn/icons'
import { cn } from 'cn'
import type { ComponentProps, ReactNode } from 'react'
import type { PreviewVideo } from '@/constants/open-graph'

/** Favicon image, or a globe when there is none. */
export function Favicon({ src, className }: { src: string | null; className?: string }) {
  return src ? (
    <img
      crossOrigin='anonymous'
      src={src}
      alt=''
      className={cn('shrink-0 object-contain', className)}
    />
  ) : (
    <IconGlobe className={cn('text-muted-foreground', className)} />
  )
}

export function PlayBadge({ className }: { className?: string }) {
  return (
    <span
      aria-hidden='true'
      className='pointer-events-none absolute inset-0 grid place-items-center'>
      <span
        className={cn(
          'grid h-14 w-14 place-items-center rounded-full bg-black/60 text-white',
          className
        )}>
        <svg viewBox='0 0 24 24' className='-ml-0.5 h-7 w-7' fill='currentColor'>
          <path d='M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5z' />
        </svg>
      </span>
    </span>
  )
}

/**
 * Image or (static) video frame. The caller sets size/aspect/rounding via `className`.
 * Renders nothing when there is no media. A video shows its poster + play badge.
 */
export function Media({
  image,
  video,
  className,
  forcePlay = false,
  style,
  children,
  ...props
}: ComponentProps<'div'> & {
  image: string | null
  video?: PreviewVideo | null
  className?: string
  forcePlay?: boolean

  children?: ReactNode
}) {
  if (!(image || video)) {
    return null
  }
  return (
    <div className={cn('relative overflow-hidden', className)} {...props}>
      {video ? (
        <video
          poster={image ?? undefined}
          crossOrigin='anonymous'
          muted
          autoPlay
          playsInline
          preload='metadata'
          className='h-full w-full object-cover'>
          <source src={video.url} type={video.type ?? undefined} />
        </video>
      ) : (
        <img
          src={image ?? undefined}
          alt=''
          decoding='async'
          crossOrigin='anonymous'
          className='h-full w-full object-cover'
        />
      )}
      {(video || forcePlay) && <PlayBadge />}
      {children}
    </div>
  )
}
