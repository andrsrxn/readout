/** biome-ignore-all lint/style/noInlineStyles: calculate progress */
import type { ScanReport } from '@readout/constants/scan'
import { cn } from 'cn'
import { ButtonCopy } from '@/components/shared/button-copy'
import { Badge } from '@/components/ui/badge'

const REGEX_SPACES = /\s+/u

interface UsageItem {
  value: string
  usageCharacters: number
}

type Kind =
  'text' | 'background' | 'border' | 'scheme' | 'font' | 'fontSize' | 'fontWeight' | 'lineHeight'

interface Tile {
  kind: Kind
  value: string
  caption?: string // small label above the value
  share?: number | null // 0-100
  chars?: number
  fontStack?: string // font tile preview
}

// light checkerboard so transparent / white colors stay visible
const CHECKER = 'bg-[repeating-conic-gradient(#e5e5e5_0%_25%,#ffffff_0%_50%)] bg-[length:12px_12px]'
const GRID = 'grid gap-3 grid-cols-[repeat(auto-fill,minmax(150px,1fr))]'

const colorTiles = (kind: 'text' | 'background' | 'border', values: string[]): Tile[] =>
  values.map(value => ({ kind, value }))

// turns usage counts into % of the group's total
const usageTiles = (kind: Kind, list: UsageItem[]): Tile[] => {
  const total = list.reduce((sum, item) => sum + item.usageCharacters, 0)
  return list.map(item => ({
    kind,
    value: item.value,
    chars: item.usageCharacters,
    share: total ? (item.usageCharacters / total) * 100 : null,
  }))
}

export function StyleSection({
  style,
  className,
}: {
  style: ScanReport['style']
  className?: string
}) {
  const { themeColor, colorScheme, fontFamilies, colors, typography } = style

  const groups: { title: string; tiles: Tile[] }[] = [
    {
      title: 'Theme',
      tiles: [
        ...(themeColor
          ? [{ kind: 'background', value: themeColor, caption: 'Theme Color' } satisfies Tile]
          : []),
        ...(colorScheme
          ? [{ kind: 'scheme', value: colorScheme, caption: 'Color Scheme' } satisfies Tile]
          : []),
      ],
    },
    {
      title: 'Fonts',
      tiles: fontFamilies.map(font => ({
        kind: 'font',
        value: font.family,
        share: font.usagePercentage, // assumed 0-100; multiply by 100 if yours is 0-1
        chars: font.usageCharacters,
        fontStack: font.stacks[0] ?? `"${font.family}"`,
      })),
    },
    { title: 'Font sizes', tiles: usageTiles('fontSize', typography.fontSizes) },
    { title: 'Font weights', tiles: usageTiles('fontWeight', typography.fontWeights) },
    { title: 'Line heights', tiles: usageTiles('lineHeight', typography.lineHeights) },
    { title: 'Text colors', tiles: colorTiles('text', colors.text) },
    { title: 'Background colors', tiles: colorTiles('background', colors.background) },
    { title: 'Border colors', tiles: colorTiles('border', colors.border) },
  ]

  return (
    <div className={cn('grid gap-8', className)}>
      {groups
        .filter(group => group.tiles.length > 0) // nothing passed, nothing rendered
        .map(({ title, tiles }) => (
          <section key={title} className='grid gap-3'>
            <h3 className='flex items-center gap-2 font-medium'>
              {title} <Badge variant='secondary'>{tiles.length}</Badge>
            </h3>

            <div className={GRID}>
              {tiles.map(({ kind, value, caption, share, chars, fontStack }) => (
                <div
                  key={`${kind}-${value}`}
                  className='group relative min-w-0 border'
                  title={fontStack ?? value}>
                  {/* preview */}
                  {kind === 'background' && (
                    <div className={cn('relative h-16', CHECKER)}>
                      <div className='absolute inset-0' style={{ backgroundColor: value }} />
                    </div>
                  )}
                  {kind === 'text' && (
                    <div className='grid h-16 grid-cols-2 text-2xl font-semibold'>
                      <span className='grid place-items-center bg-white' style={{ color: value }}>
                        Aa
                      </span>
                      <span className='grid place-items-center bg-black' style={{ color: value }}>
                        Aa
                      </span>
                    </div>
                  )}
                  {kind === 'border' && (
                    <div className={cn('grid h-16 place-items-center', CHECKER)}>
                      <div className='size-10 border-4' style={{ borderColor: value }} />
                    </div>
                  )}
                  {kind === 'scheme' && (
                    <div className='flex h-16 flex-wrap content-center items-center justify-center gap-1.5 px-2'>
                      {value.split(REGEX_SPACES).map(token => (
                        <span
                          key={token}
                          className='bg-card inline-flex items-center gap-1.5 border px-2 py-0.5 text-xs'>
                          <span
                            className={cn(
                              'border-border size-2 rounded-full border',
                              token === 'dark'
                                ? 'bg-black'
                                : token === 'light'
                                  ? 'bg-white'
                                  : 'hidden'
                            )}
                          />
                          {token}
                        </span>
                      ))}
                    </div>
                  )}
                  {kind === 'font' && (
                    <div
                      className='grid h-16 place-items-center overflow-hidden px-2 text-3xl'
                      style={{ fontFamily: fontStack }}>
                      Aa
                    </div>
                  )}
                  {kind === 'fontSize' && (
                    <div className='grid h-16 place-items-center overflow-hidden px-2'>
                      <span className='leading-none' style={{ fontSize: value }}>
                        Aa
                      </span>
                    </div>
                  )}
                  {kind === 'fontWeight' && (
                    <div className='grid h-16 place-items-center text-3xl'>
                      <span style={{ fontWeight: value }}>Aa</span>
                    </div>
                  )}
                  {kind === 'lineHeight' && (
                    <div
                      className='text-muted-foreground h-16 overflow-hidden px-2 py-1 text-xs'
                      style={{ lineHeight: value }}>
                      Lorem ipsum dolor sit amet consectetur adipiscing elit
                    </div>
                  )}

                  {share !== null && (
                    <div className='bg-muted h-1'>
                      <div
                        className='bg-primary h-full'
                        style={{ width: `${Math.min(share ?? 0, 100)}%` }}
                      />
                    </div>
                  )}

                  {/* footer: directive/value + usage */}

                  <div className='bg-card grid gap-0.5 border-t px-2 py-1.5'>
                    {caption && (
                      <span className='text-muted-foreground text-sm font-medium'>{caption}</span>
                    )}
                    <span className='truncate text-sm font-medium'>{value}</span>
                    {share && (
                      <span className='text-muted-foreground flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums'>
                        <span>{share < 1 ? '<1' : Math.round(share)}%</span>
                        {chars && (
                          <span>
                            {chars.toLocaleString()} {chars === 1 ? 'char' : 'chars'}
                          </span>
                        )}
                      </span>
                    )}
                    <ButtonCopy
                      className='absolute top-0 right-0 z-20 opacity-0 group-hover:opacity-100 focus-visible:opacity-100'
                      size='icon-sm'
                      variant='secondary'
                      value={value}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
    </div>
  )
}
