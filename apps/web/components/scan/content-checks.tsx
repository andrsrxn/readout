/** biome-ignore-all lint/complexity/noExcessiveLinesPerFunction: allowed */

import { IconCheckCircle, IconExternalLink, IconWarningTriangle } from '@andrsrxn/icons'
import {
  MAX_INLINE_STYLES,
  MAX_OBSOLETE_ELEMENTS,
  OBSOLETE_HTML_ELEMENTS,
  type ScanReport,
  STRUCTURAL_HTML_CHECKS,
} from '@readout/constants/scan'
import { CheckerCard } from '@/components/scan/checker-card'
import { InlineStylesList } from '@/components/scan/inline-styles'
import { MisusedElementsList } from '@/components/scan/misused-elements'
import { Badge } from '@/components/ui/badge'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

const RECOMMENDED_IMAGE_FORMATS = ['avif', 'svg', 'webp'] as const
const RECOMMENDED_VIDEO_FORMATS = ['mp4', 'webm'] as const

const REGEX_DOT = /^\./u

// biome-ignore lint/complexity/noExcessiveCognitiveComplexity: allowed
export const Content = ({ contentData }: { contentData: ScanReport['content'] }) => {
  const {
    cookieConsent,
    indexability,
    headings,
    contacts,
    htmlQuality,
    metrics,
    links,
    images,
    videos,
  } = contentData

  // Flatten [{ avif: 3 }, { webp: 2 }] -> { avif: 3, webp: 2 }
  const imageFormatCounts = (images.formats ?? []).reduce<Record<string, number>>((acc, entry) => {
    for (const [format, count] of Object.entries(entry)) {
      const key = format.toLowerCase().replace(REGEX_DOT, '')
      acc[key] = (acc[key] ?? 0) + count
    }
    return acc
  }, {})

  const videoFormatCounts = (videos.formats ?? []).reduce<Record<string, number>>((acc, entry) => {
    for (const [format, count] of Object.entries(entry)) {
      const key = format.toLowerCase().replace(REGEX_DOT, '')
      acc[key] = (acc[key] ?? 0) + count
    }
    return acc
  }, {})

  const totalImageFormats = Object.values(imageFormatCounts).reduce((sum, n) => sum + n, 0)
  const totalVideoFormats = Object.values(videoFormatCounts).reduce((sum, n) => sum + n, 0)

  const recommendedImageSet = new Set<string>(RECOMMENDED_IMAGE_FORMATS)
  const nonRecommendedImageFormats = Object.entries(imageFormatCounts).filter(
    ([fmt, count]) => count > 0 && !recommendedImageSet.has(fmt)
  )

  const recommendedVideoSet = new Set<string>(RECOMMENDED_VIDEO_FORMATS)
  const nonRecommendedVideoFormats = Object.entries(videoFormatCounts).filter(
    ([fmt, count]) => count > 0 && !recommendedVideoSet.has(fmt)
  )

  const totalFrames =
    htmlQuality.framesCount.iframes +
    htmlQuality.framesCount.frames +
    htmlQuality.framesCount.framesets

  const hasExposedContacts = contacts.emails.length > 0 || contacts.phones.length > 0

  const isHealthyTextRatio = htmlQuality.textToHtmlRatio >= 0.1

  const { obsoleteElements, misusedElements, inlineStyles } = contentData.htmlQuality

  const misusedEntries = Object.entries(misusedElements ?? {}).filter(
    ([, items]) => items.length > 0
  )
  const totalMisusedCount = misusedEntries.reduce((sum, [, items]) => sum + items.length, 0)

  return (
    <div className='mt-8 grid'>
      <CheckerCard
        title={
          metrics.wordCount >= 300 ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> Substantive Copy Length
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Thin Copy Length
            </>
          )
        }
        value={<Badge variant='secondary'>{metrics.wordCount} words</Badge>}
        description={
          metrics.wordCount < 300 &&
          'Short pages can struggle for topical depth in search and answer engines.'
        }>
        <div className='text-muted-foreground flex flex-wrap gap-3 text-xs'>
          <span>{metrics.paragraphCount} paragraphs</span>
          <span>~{Math.round(metrics.averageWordsPerParagraph)} words / paragraph</span>
          <span>{metrics.readingTimeMinutes} min read</span>
        </div>
      </CheckerCard>

      {/* 4. Skipped Heading Levels (conditional) */}
      <CheckerCard
        title={
          headings.skippedLevels.length > 0 ? (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Skipped Heading Levels
            </>
          ) : (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> No Skipped Heading Levels
            </>
          )
        }
        value={<Badge variant='secondary'>{headings.skippedLevels.length} gaps</Badge>}
        description='Heading hierarchy jumps levels, which hurts document outline clarity and screen-reader navigation.'>
        <div className='flex flex-wrap gap-1.5'>
          {headings.skippedLevels.map(level => (
            <Badge key={level} variant='destructive'>
              H{level}
            </Badge>
          ))}
        </div>
      </CheckerCard>

      {/* 5. Empty Headings (conditional) */}
      <CheckerCard
        title={
          headings.empty > 0 ? (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Empty Headings Detected
            </>
          ) : (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> No Empty Headings
            </>
          )
        }
        value={<Badge variant='secondary'>{headings.empty}</Badge>}
        description='Remove or populate empty heading elements so assistive technologies do not announce blank landmarks.'
      />

      {/* 6. Exposed Contact Details */}
      <CheckerCard
        title={
          hasExposedContacts ? (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Raw Contact Info in HTML
            </>
          ) : (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> No Raw Contact Info Exposed
            </>
          )
        }
        value={
          hasExposedContacts ? (
            <Badge
              variant='secondary'

              className='max-w-full truncate leading-none xl:max-w-xl'>
              {contacts.emails.length + contacts.phones.length} found
            </Badge>
          ) : undefined
        }
        description={
          hasExposedContacts &&
          'Plaintext emails or phone numbers in markup can attract scrapers and spam.'
        }>
        {hasExposedContacts && (
          <div className='flex flex-wrap gap-1.5'>
            {contacts.emails.map(email => (
              <Badge key={email} variant='secondary'>
                {email}
              </Badge>
            ))}
            {contacts.phones.map(phone => (
              <Badge key={phone} variant='secondary'>
                {phone}
              </Badge>
            ))}
          </div>
        )}
      </CheckerCard>

      {/* 7. Duplicate IDs */}
      <CheckerCard
        title={
          htmlQuality.duplicateIds.length === 0 ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> No Duplicate Element IDs
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Duplicate Element IDs
            </>
          )
        }
        value={
          htmlQuality.duplicateIds.length > 0 ? (
            <Badge variant='secondary'>
              {htmlQuality.duplicateIds.length} ID
              {htmlQuality.duplicateIds.length === 1 ? '' : 's'}
            </Badge>
          ) : undefined
        }
        description={
          htmlQuality.duplicateIds.length > 0 &&
          'IDs should be unique per document to keep ARIA references, labels, and anchors reliable.'
        }>
        {htmlQuality.duplicateIds.length > 0 && (
          <ul className='flex flex-wrap gap-2'>
            {htmlQuality.duplicateIds.map(({ id, elements }) => (
              <li key={id}>
                <Badge variant='secondary'>#{id}</Badge>
                <Badge variant='destructive'>{elements.length} elements</Badge>
              </li>
            ))}
          </ul>
        )}
      </CheckerCard>

      {/* 1. Empty Links */}
      <CheckerCard
        title={
          links.empty === 0 ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> No Empty Links
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Empty Links Found
            </>
          )
        }
        value={links.empty > 0 ? <Badge variant='secondary'>{links.empty}</Badge> : undefined}
        description={
          links.empty > 0 &&
          'Links without visible text or accessible labels hurt SEO anchor signals and screen readers.'
        }
      />

      {/* 2. Links Missing href */}
      <CheckerCard
        title={
          links.missingHref === 0 ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> All Links Have href
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Links Missing href
            </>
          )
        }
        value={
          links.missingHref > 0 ? <Badge variant='secondary'>{links.missingHref}</Badge> : undefined
        }
        description={
          links.missingHref > 0 &&
          'Anchor tags without an href attribute are not crawlable links; use <button> for actions.'
        }
      />

      {/* 3. Lazy-Loaded Images */}
      <CheckerCard
        title={
          images.lazyLoaded > 0 ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> Lazy-Loaded Images Detected
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> No Lazy-Loaded Images
            </>
          )
        }
        value={images.lazyLoaded > 0 && <Badge variant='secondary'>{images.lazyLoaded}</Badge>}
        description={
          images.lazyLoaded === 0 &&
          'Using loading="lazy" on below-the-fold images is a good practice to reduce initial bandwidth.'
        }
      />

      {/* 4. Image Formats Fit (conditional: omitted when count is 0) */}
      {totalImageFormats > 0 && (
        <CheckerCard
          title={
            nonRecommendedImageFormats.length === 0 ? (
              <>
                <IconCheckCircle className='size-4 text-emerald-500' /> Recommended Image Formats
              </>
            ) : (
              <>
                <IconWarningTriangle className='size-4 text-amber-500' /> Non-Recommended Image
                Formats
              </>
            )
          }
          value={
            <Badge variant='secondary'>
              {totalImageFormats - nonRecommendedImageFormats.reduce((sum, [, n]) => sum + n, 0)}/
              {totalImageFormats}
            </Badge>
          }
          description={
            nonRecommendedImageFormats.length > 0 &&
            `Prefer ${RECOMMENDED_IMAGE_FORMATS.join(', ').toUpperCase()} for better compression on the web.`
          }>
          <div className='flex flex-wrap gap-1.5'>
            {Object.entries(imageFormatCounts).map(([format, count]) => {
              const isRecommended = recommendedImageSet.has(format)
              if (isRecommended) {
                // biome-ignore lint/complexity/noUselessUndefined: necessary on map
                return undefined
              }
              return (
                <div key={format}>
                  <Badge variant='secondary'>{format.toUpperCase()}</Badge>
                  <Badge variant='destructive'>{count}</Badge>
                </div>
              )
            })}
          </div>
        </CheckerCard>
      )}

      {/* 5. Video Formats Fit (conditional: omitted when count is 0) */}
      {totalVideoFormats > 0 && (
        <CheckerCard
          title={
            nonRecommendedVideoFormats.length === 0 ? (
              <>
                <IconCheckCircle className='size-4 text-emerald-500' /> Recommended Video Formats
              </>
            ) : (
              <>
                <IconWarningTriangle className='size-4 text-amber-500' /> Non-Recommended Video
                Formats
              </>
            )
          }
          value={
            <Badge variant='secondary'>
              {totalVideoFormats - nonRecommendedVideoFormats.reduce((sum, [, n]) => sum + n, 0)}/
              {totalVideoFormats}
            </Badge>
          }
          description={
            nonRecommendedVideoFormats.length > 0 &&
            `Prefer ${RECOMMENDED_VIDEO_FORMATS.join(', ').toUpperCase()} for broad browser playback and efficiency.`
          }>
          <div className='flex flex-wrap gap-1.5'>
            {Object.entries(videoFormatCounts).map(([format, count]) => {
              const isRecommended = recommendedVideoSet.has(format)

              if (isRecommended) {
                // biome-ignore lint/complexity/noUselessUndefined: necessary on map
                return undefined
              }
              return (
                <div key={format}>
                  <Badge variant='secondary'>{format.toUpperCase()}</Badge>
                  <Badge variant='destructive'>{count}</Badge>
                </div>
              )
            })}
          </div>
        </CheckerCard>
      )}

      {/* 8. HTML Minification */}
      <CheckerCard
        title={
          htmlQuality.isMinified ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> HTML Is Minified
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> HTML Not Minified
            </>
          )
        }
        description={
          !htmlQuality.isMinified &&
          'Minifying HTML trims whitespace and comments to reduce transfer size.'
        }
      />

      {/* 9. Text-to-HTML Ratio */}
      <CheckerCard
        title={
          isHealthyTextRatio ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> Healthy Text-to-HTML Ratio
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Low Text-to-HTML Ratio
            </>
          )
        }
        value={<Badge variant='secondary'>{(htmlQuality.textToHtmlRatio * 100).toFixed(1)}%</Badge>}
        description={
          !isHealthyTextRatio &&
          'Markup weight is high relative to visible text; consider reducing bloat or inline payloads.'
        }
      />

      {/* 10. Frames / Iframes / Framesets */}
      <CheckerCard
        title={
          totalFrames === 0 ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> No Frames or Iframes
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Frames Detected
            </>
          )
        }
        value={totalFrames > 0 ? <Badge variant='secondary'>{totalFrames} total</Badge> : undefined}
        description={
          totalFrames > 0 &&
          'Frames, framesets, and unnecessary iframes complicate accessibility, security, and crawling.'
        }>
        {totalFrames > 0 && (
          <ul className='flex flex-wrap gap-2'>
            {htmlQuality.framesCount.iframes > 0 && (
              <li>
                <Badge variant='secondary'>iframes</Badge>
                <Badge variant='destructive'>{htmlQuality.framesCount.iframes}</Badge>
              </li>
            )}

            {htmlQuality.framesCount.frames > 0 && (
              <li>
                <Badge variant='secondary'>frames</Badge>
                <Badge variant='destructive'>{htmlQuality.framesCount.frames}</Badge>
              </li>
            )}

            {htmlQuality.framesCount.framesets > 0 && (
              <li>
                <Badge variant='secondary'>framesets</Badge>
                <Badge variant='destructive'>{htmlQuality.framesCount.framesets}</Badge>
              </li>
            )}
          </ul>
        )}
      </CheckerCard>
      <CheckerCard
        title={
          cookieConsent ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> Cookie Consent
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> No Cookie Consent Signal
            </>
          )
        }

        description={
          !cookieConsent &&
          'If the page sets analytics, advertising, or non-essential cookies, warn users or add a consent banner.'
        }
      />

      {/* 2. Indexability */}
      <CheckerCard
        title={
          indexability.indexable ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> Page Is Indexable
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Page Blocked From robots.txt
            </>
          )
        }

        description={
          !indexability.indexable &&
          'Robots directives on meta tags block indexing or link following on this URL.'
        }
      />

      {/* 3. Search Index Status */}
      <CheckerCard
        title={
          indexability.indexed ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> Indexed in Google Search
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Not Found in Google Search
            </>
          )
        }

        description={
          !indexability.indexed && 'URL did not appear in search results for the checked provider.'
        }
      />

      {/* 11. Obsolete HTML Elements */}
      <CheckerCard
        title={
          obsoleteElements.length === 0 ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> No Obsolete HTML Elements
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Obsolete HTML Elements Found
            </>
          )
        }
        value={
          obsoleteElements.length > 0 ? (
            <Badge variant='secondary'>{obsoleteElements.length}</Badge>
          ) : undefined
        }
        description={
          obsoleteElements.length > 0 &&
          `Replace deprecated HTML tags with semantic elements and CSS. ${obsoleteElements.length === MAX_OBSOLETE_ELEMENTS ? `(Capped at ${MAX_OBSOLETE_ELEMENTS})` : ''}`.trim()
        }>
        {obsoleteElements.length > 0 && (
          <div className='flex flex-col'>
            {obsoleteElements.map(rawTag => {
              const normalizedTag = rawTag.trim().toLowerCase()
              const meta = OBSOLETE_HTML_ELEMENTS.find(
                item => item.tag.toLowerCase() === normalizedTag
              )

              const referenceHostname = meta?.reference
                ? (() => {
                    try {
                      return new URL(meta.reference).hostname
                    } catch {
                      return meta.reference
                    }
                  })()
                : null

              return (
                <div key={rawTag} className='bg-card flex items-start gap-2 border p-4'>
                  <div className='grid min-w-0 flex-1 gap-1'>
                    <p className='flex min-w-0 flex-wrap items-center gap-2'>
                      Replace
                      <Badge variant='destructive'>
                        <code>&lt;{meta?.tag ?? rawTag}&gt;</code>
                      </Badge>
                      With
                      {meta?.alternativeTag && (
                        <Badge className='bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'>
                          <code>{meta.alternativeTag}</code>
                        </Badge>
                      )}
                    </p>

                    <div className='flex min-w-0 items-center justify-between gap-4'>
                      {meta?.description ? (
                        <span className='text-muted-foreground min-w-0 flex-1 text-sm'>
                          {meta.description}
                        </span>
                      ) : (
                        <span className='text-muted-foreground min-w-0 flex-1 text-sm'>
                          Deprecated or non-standard HTML element. No replacement metadata
                          available.
                        </span>
                      )}

                      {meta?.reference && referenceHostname && (
                        <Tooltip>
                          <TooltipTrigger
                            render={
                              <a
                                href={meta.reference}
                                target='_blank'
                                rel='noopener noreferrer'
                                className='text-muted-foreground hover:text-foreground flex min-w-0 shrink-0 items-center gap-2 text-sm underline-offset-2 hover:underline'
                              />
                            }>
                            <span className='truncate'>{referenceHostname}</span>
                            <IconExternalLink className='size-4 shrink-0' />
                          </TooltipTrigger>
                          <TooltipContent>Reference Source</TooltipContent>
                        </Tooltip>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CheckerCard>

      {/* 13. Lorem Ipsum (conditional) */}
      {metrics.hasLoremIpsum && (
        <CheckerCard
          title={
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Placeholder Text Detected
            </>
          }
          value={
            <Badge variant='secondary' className='truncate text-left'>
              Lorem Ipsum
            </Badge>
          }
          description='Placeholder copy was found in the rendered page; replace before publishing.'
        />
      )}

      {/* 14. Duplicated Paragraphs (conditional) */}
      {metrics.duplicatedParagraphs.length > 0 && (
        <CheckerCard
          title={
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Duplicated Paragraphs
            </>
          }
          value={<Badge variant='secondary'>{metrics.duplicatedParagraphs.length}</Badge>}
          description='Repeated blocks of prose can dilute relevance and make scanning harder.'>
          <ul className='divide-y border text-sm'>
            {metrics.duplicatedParagraphs.map(({ content, count }) => (
              <li
                key={content}
                className='bg-card flex flex-wrap items-start justify-between gap-4 px-3 py-2'>
                <span className='line-clamp-2'>{content}</span>
                <Badge variant='destructive' className='shrink-0'>
                  Found {count} time{count === 1 ? '' : 's'}
                </Badge>
              </li>
            ))}
          </ul>
        </CheckerCard>
      )}

      {/* Misused HTML Elements */}
      <CheckerCard
        title={
          totalMisusedCount === 0 ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> No Misused HTML Elements
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Misused HTML Elements Found
            </>
          )
        }
        value={
          totalMisusedCount > 0 ? <Badge variant='secondary'>{totalMisusedCount}</Badge> : undefined
        }
        description={
          totalMisusedCount > 0 &&
          'Elements used outside their semantic role impact accessibility and SEO.'
        }>
        <MisusedElementsList entries={misusedEntries} checks={STRUCTURAL_HTML_CHECKS} />
      </CheckerCard>

      {/* Inline Styles */}
      <CheckerCard
        title={
          inlineStyles.length === 0 ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> No Inline Styles
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Inline Styles Detected
            </>
          )
        }
        value={
          inlineStyles.length > 0 ? (
            <Badge variant='secondary'>{inlineStyles.length}</Badge>
          ) : undefined
        }
        description={
          inlineStyles.length > 0 &&
          `Inline style attributes increase specificity overhead and make CSP and maintenance harder. ${inlineStyles.length === MAX_INLINE_STYLES ? `(Capped at ${MAX_INLINE_STYLES})` : ''}`.trim()
        }>
        <InlineStylesList styles={inlineStyles} />
      </CheckerCard>
    </div>
  )
}
