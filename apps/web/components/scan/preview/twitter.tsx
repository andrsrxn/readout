import type { TwitterMetadata } from '@readout/constants/scan'
import { cn } from 'cn'
import { Media } from '@/components/scan/preview/shared'
import {
  type PreviewProps,
  type PreviewTheme,
  type ResolvedPreview,
  resolvePreview,
} from '@/constants/open-graph'

export interface TwitterPreviewProps extends PreviewProps {
  theme?: PreviewTheme
  /** Force a card type. Defaults to metadata.twitter.card. */
  card?: TwitterMetadata['card']
  /** player card: render the twitter:player iframe. false = poster + play badge only. */
  embedPlayer?: boolean
}

type Variant = 'large' | 'player' | 'summary'

/**
 * X / Twitter card.
 * - summary_large_image: large image, title overlay, "From domain"
 * - player: 16:9 video (or poster) with play badge
 * - summary / app / missing / unknown: compact horizontal card (X's default)
 * Falls back to `summary` when the media a variant needs is missing.
 */
function pickVariant(card: string | null, p: ResolvedPreview, hasPlayer: boolean): Variant {
  if (card === 'player' && (hasPlayer || p.video || p.image)) {
    return 'player'
  }
  if (card === 'summary_large_image' && p.image) {
    return 'large'
  }
  return 'summary'
}

// biome-ignore lint/complexity/noExcessiveCognitiveComplexity: allowed
export function TwitterPreview({
  theme = 'light',
  card,
  embedPlayer = true,
  ...props
}: TwitterPreviewProps) {
  const p = resolvePreview(props, 'twitter')
  const tw = props.metadata.twitter
  const playerUrl = tw?.playerUrl?.trim() || null
  const playerRatio =
    tw?.playerWidth && tw?.playerHeight ? `${tw.playerWidth} / ${tw.playerHeight}` : '16 / 9'
  const variant = pickVariant(card ?? p.twitterCard, p, Boolean(playerUrl))

  const border = 'dark:border-[#2f3336] border-[#cfd9de]'
  const text = 'dark:text-[#e7e9ea] text-[#0f1419]'
  const muted = 'dark:text-[#71767b] text-[#536471]'

  if (variant === 'summary') {
    return (
      <div
        className={cn(
          'w-full max-w-xl font-sans xl:max-w-2xl',
          'dark:bg-black',
          'bg-white',
          props.className
        )}>
        <div
          className={cn(
            'flex overflow-hidden rounded-[16px] border',
            border,
            p.image && 'h-[125px]'
          )}>
          {p.image && (
            <Media
              image={p.image}
              className={cn(
                'h-full w-[125px] shrink-0 border-r',
                border,
                'bg-[#eff3f4] dark:bg-[#16181c]'
              )}
            />
          )}
          <div className='flex min-w-0 flex-1 flex-col justify-center px-3 py-2 text-[15px] leading-5'>
            <span className={cn('truncate', muted)}>{p.hostname}</span>
            <span className={cn('truncate', text)}>{p.title}</span>
            {p.description && <span className={cn('line-clamp-2', muted)}>{p.description}</span>}
          </div>
        </div>
      </div>
    )
  }

  const player = variant === 'player'
  return (
    <div className={cn('w-full max-w-xl font-sans xl:max-w-2xl', props.className)}>
      <div className={cn('relative overflow-hidden rounded-[16px] border', border)}>
        {player && playerUrl && embedPlayer ? (
          <iframe
            src={playerUrl}
            title={p.title}
            loading='lazy'
            sandbox='allow-scripts allow-same-origin allow-presentation'
            allow='fullscreen; picture-in-picture'
            className='block w-full border-0 bg-black'
            // biome-ignore lint/style/noInlineStyles: based on variable
            style={{ aspectRatio: playerRatio }}
          />
        ) : (
          <Media
            image={p.image}
            video={player ? p.video : null}
            forcePlay={player}
            style={player ? { aspectRatio: playerRatio } : undefined}
            className={cn(
              'w-full',
              player ? 'bg-black' : 'aspect-[1.91/1]',
              'dark:bg-[#16181c]',
              'bg-[#eff3f4]'
            )}>
            {!player && (
              <span className='absolute bottom-2 left-2 max-w-[calc(100%-1rem)] truncate rounded bg-black/70 px-1.5 py-px text-[13px] leading-4 text-white'>
                {p.title}
              </span>
            )}
          </Media>
        )}
      </div>
      <p className={cn('mt-0.5 truncate text-[13px] leading-4', muted)}>From {p.hostname}</p>
    </div>
  )
}
