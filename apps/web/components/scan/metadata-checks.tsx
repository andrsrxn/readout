/** biome-ignore-all lint/complexity/noExcessiveLinesPerFunction: allowed */
/** biome-ignore-all lint/style/useNamedCaptureGroup: unnecessary */
/** biome-ignore-all lint/complexity/noExcessiveCognitiveComplexity: allowed */

import { IconCheckCircle, IconExternalLink, IconWarningTriangle } from '@andrsrxn/icons'
import type { ScanReport } from '@readout/constants/scan'
import { CheckerCard } from '@/components/scan/checker-card'
import { Badge } from '@/components/ui/badge'

export const RECOMMENDED_JSON_LD_TYPES = [
  {
    type: 'Organization',
    reference: 'https://schema.org/Organization',
  },
  {
    type: 'WebSite',
    reference: 'https://schema.org/WebSite',
  },
  {
    type: 'WebPage',
    reference: 'https://schema.org/WebPage',
  },
  {
    type: 'BreadcrumbList',
    reference: 'https://schema.org/BreadcrumbList',
  },
  {
    type: 'Article',
    reference: 'https://schema.org/Article',
  },
  {
    type: 'FAQPage',
    reference: 'https://schema.org/FAQPage',
  },
  {
    type: 'Product',
    reference: 'https://schema.org/Product',
  },
  {
    type: 'LocalBusiness',
    reference: 'https://schema.org/LocalBusiness',
  },
] as const

const REGEX_NO_INDEX = /\b(noindex|nofollow|nosnippet|noarchive)\b/iu
const REGEX_VIEWPORT_USER_SCALABLE_NO = /user-scalable\s*=\s*no|maximum-scale\s*=\s*1(\.0)?\b/iu

export const MetadataChecks = ({ metadataData }: { metadataData: ScanReport['metadata'] }) => {
  const {
    basic,
    canonical,
    openGraph,
    twitter,
    robots,
    hasPreconnectLinks,
    hasPreloadLinks,
    manifestUrl,
    icons,
    jsonLdTypes,
    duplicated,
  } = metadataData

  // Open Graph mandatory check
  const missingOgTags = [
    !openGraph.title && 'og:title',
    !openGraph.type && 'og:type',
    !openGraph.imageUrl && 'og:image',
    !openGraph.url && 'og:url',
  ].filter(Boolean) as string[]

  // Twitter / X Card check (with OG fallback)
  const effectiveTwitterTitle = twitter.title ?? openGraph.title
  const effectiveTwitterDesc = twitter.description ?? openGraph.description
  const effectiveTwitterImage = twitter.imageUrl ?? openGraph.imageUrl
  const missingTwitterTags = [
    !twitter.card && 'twitter:card',
    !effectiveTwitterTitle && 'twitter:title (or og:title)',
    !effectiveTwitterDesc && 'twitter:description (or og:description)',
    !effectiveTwitterImage && 'twitter:image (or og:image)',
  ].filter(Boolean) as string[]

  // Robots head directives
  const robotsDirectives = [
    robots.content && { label: 'robots', value: robots.content },
    robots.googlebot && { label: 'googlebot', value: robots.googlebot },
    robots.bingbot && { label: 'bingbot', value: robots.bingbot },
    robots.slurp && { label: 'slurp', value: robots.slurp },
    robots.otherBots && { label: 'other', value: robots.otherBots },
  ].filter(Boolean) as { label: string; value: string }[]

  const hasRestrictiveRobots = robotsDirectives.some(d => REGEX_NO_INDEX.test(d.value))

  const normalizedDetected = new Set(jsonLdTypes.map(t => t.toLowerCase()))
  const missingRecommended = RECOMMENDED_JSON_LD_TYPES.filter(
    item => !normalizedDetected.has(item.type.toLowerCase())
  )

  return (
    <div className='grid'>
      {/* 1. HTML Lang */}
      <CheckerCard
        title={
          metadataData.document.htmlLang ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> Has HTML Language
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Missing HTML Language
            </>
          )
        }
        value={
          metadataData.document.htmlLang ? (
            <Badge variant='secondary'>{metadataData.document.htmlLang}</Badge>
          ) : undefined
        }
        description={
          !metadataData.document.htmlLang &&
          'Add an explicit lang attribute to your HTML tag to improve SEO and accessibility.'
        }
      />

      {/* 2. HTML Dir */}
      <CheckerCard
        title={
          metadataData.document.htmlDir ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> Has HTML Direction
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Missing HTML Direction
            </>
          )
        }
        value={
          metadataData.document.htmlDir ? (
            <Badge variant='secondary'>{metadataData.document.htmlDir}</Badge>
          ) : undefined
        }
        description={
          !metadataData.document.htmlDir &&
          'It is a good practice to add an explicit dir attribute to your HTML tag to specify the reading direction for screen readers.'
        }
      />

      {/* 3. Basic: Title */}
      <CheckerCard
        title={
          basic.title ? (
            <>
              {basic.title.length < 30 || basic.title.length > 60 ? (
                <IconWarningTriangle className='size-4 text-amber-500' />
              ) : (
                <IconCheckCircle className='size-4 text-emerald-500' />
              )}{' '}
              Page Title
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Missing Page Title
            </>
          )
        }
        value={
          basic.title ? <Badge variant='secondary'>{basic.title.length} chars</Badge> : undefined
        }
        description={
          basic.title
            ? basic.title.length < 30 || basic.title.length > 60
              ? 'Recommended title length is between 30 and 60 characters for optimal SERP display.'
              : undefined
            : 'Add a descriptive <title> tag for search results and browser tabs.'
        }>
        {basic.title && (
          <p className='text-muted-foreground line-clamp-2 max-w-3xl text-sm text-pretty'>
            <span className='text-foreground font-medium'>Current Title: </span>"{basic.title}"
          </p>
        )}
      </CheckerCard>

      {/* 4. Basic: Description */}
      <CheckerCard
        title={
          basic.description ? (
            <>
              {basic.description.length < 70 || basic.description.length > 160 ? (
                <IconWarningTriangle className='size-4 text-amber-500' />
              ) : (
                <IconCheckCircle className='size-4 text-emerald-500' />
              )}{' '}
              Meta Description
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Missing Meta Description
            </>
          )
        }
        value={
          basic.description ? (
            <Badge variant='secondary'>{basic.description.length} chars</Badge>
          ) : undefined
        }
        description={
          basic.description
            ? basic.description.length < 70 || basic.description.length > 160
              ? 'Recommended description length is between 70 and 160 characters.'
              : undefined
            : 'Add a <meta name="description"> tag to summarize the page in search snippets.'
        }>
        {basic.description && (
          <p className='text-muted-foreground line-clamp-3 max-w-3xl text-sm text-pretty'>
            <span className='text-foreground font-medium'>Current Description: </span> "
            {basic.description}"
          </p>
        )}
      </CheckerCard>

      {/* 5. Basic: Viewport */}
      <CheckerCard
        title={
          basic.viewport ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> Has Viewport Meta Tag
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Missing Viewport Meta Tag
            </>
          )
        }
        value={basic.viewport ? <Badge variant='secondary'>{basic.viewport}</Badge> : undefined}
        description={
          basic.viewport
            ? REGEX_VIEWPORT_USER_SCALABLE_NO.test(basic.viewport)
              ? 'Avoid disabling pinch-to-zoom (user-scalable=no / maximum-scale=1) for accessibility.'
              : undefined
            : 'Add a <meta name="viewport"> tag so the page scales properly on mobile devices.'
        }
      />

      {/* 6.  Generator */}
      {basic.generator && (
        <CheckerCard
          title={
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Generator Detected
            </>
          }
          value={<Badge variant='secondary'>{basic.generator}</Badge>}
          description='Consider removing the tag that identifies the tool or framework that built the page. '
        />
      )}

      {/* 7. Canonical URL */}
      <CheckerCard
        title={
          canonical.url ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> Has Canonical URL
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Missing Canonical URL
            </>
          )
        }
        value={
          canonical.url ? (
            <Badge
              variant='secondary'
              className='inline-block max-w-full truncate leading-none xl:max-w-xl'>
              {canonical.url}
            </Badge>
          ) : undefined
        }
        description={
          !canonical.url &&
          'Add a <link rel="canonical"> tag to prevent duplicate content issues across URLs.'
        }>
        {canonical.hasHreflangRels ? null : (
          <span className='text-foreground text-sm'>
            If this is a multilingual site, consider adding hreflang tags to improve international
            SEO.
          </span>
        )}
      </CheckerCard>

      {/* 8. Open Graph */}
      <CheckerCard
        title={
          missingOgTags.length === 0 ? (
            <>
              {missingOgTags.length > 0 ? (
                <IconWarningTriangle className='size-4 text-amber-500' />
              ) : (
                <IconCheckCircle className='size-4 text-emerald-500' />
              )}{' '}
              Open Graph Tags
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Incomplete Open Graph Tags
            </>
          )
        }
        value={<Badge variant='secondary'>{4 - missingOgTags.length}/4 required</Badge>}
        description={
          missingOgTags.length > 0
            ? 'Add the missing required Open Graph tags for rich previews on social platforms.'
            : openGraph.description
              ? undefined
              : 'All required tags are present. Consider adding og:description for better snippets.'
        }>
        {missingOgTags.length > 0 && (
          <div className='flex flex-wrap gap-2'>
            <span>
              <strong>Missing:</strong>
            </span>{' '}
            {missingOgTags.map(tag => (
              <Badge key={tag} variant='destructive'>
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </CheckerCard>

      {/* 9. Twitter / X Card */}
      <CheckerCard
        title={
          missingTwitterTags.length === 0 ? (
            <>
              {missingTwitterTags.length > 0 ? (
                <IconWarningTriangle className='size-4 text-amber-500' />
              ) : (
                <IconCheckCircle className='size-4 text-emerald-500' />
              )}{' '}
              Twitter / X Card
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Incomplete Twitter / X Card
            </>
          )
        }
        value={twitter.card ? <Badge variant='secondary'>{twitter.card}</Badge> : undefined}
        description={
          missingTwitterTags.length > 0 &&
          'X/Twitter falls back to Open Graph for title, description, and image, but twitter:card is required.'
        }>
        {missingTwitterTags.length > 0 && (
          <div className='flex flex-wrap gap-1.5'>
            {missingTwitterTags.map(tag => (
              <Badge
                key={tag}

                variant='destructive'>
                Missing {tag}
              </Badge>
            ))}
          </div>
        )}
      </CheckerCard>

      {/* 10. Robots Meta Tags */}
      <CheckerCard
        title={
          hasRestrictiveRobots ? (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Restrictive Robots Meta
              Directives
            </>
          ) : (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> Robots Meta Directives
            </>
          )
        }
        value={
          <Badge variant='secondary'>
            {robotsDirectives.length > 0
              ? `${robotsDirectives.length} defined`
              : 'Default (index, follow)'}
          </Badge>
        }
        description={
          hasRestrictiveRobots &&
          'One or more robots meta tags restrict indexing, following links, or snippets.'
        }>
        {robotsDirectives.length > 0 && (
          <div className='flex flex-wrap gap-1.5'>
            {robotsDirectives.map(d => (
              <Badge key={d.label} variant='secondary'>
                {d.label}: {d.value}
              </Badge>
            ))}
          </div>
        )}
      </CheckerCard>

      {/* 11. Preconnect Links */}
      <CheckerCard
        title={
          hasPreconnectLinks ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> Has Preconnect Links
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> No Preconnect Links
            </>
          )
        }
        description={
          !hasPreconnectLinks &&
          'Consider adding <link rel="preconnect"> for critical third-party origins (fonts, CDNs, APIs) to speed up initial connections.'
        }
      />

      {/* 12. Preload Links */}
      <CheckerCard
        title={
          hasPreloadLinks ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> Has Preload Links
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> No Preload Links
            </>
          )
        }
        description={
          !hasPreloadLinks &&
          'Consider using <link rel="preload"> for above-the-fold critical assets like hero images or primary fonts.'
        }
      />

      {/* 13. Web App Manifest */}
      <CheckerCard
        title={
          manifestUrl ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> Has Web App Manifest
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Missing Web App Manifest
            </>
          )
        }
        value={
          manifestUrl ? (
            <Badge
              variant='secondary'
              className='inline-block max-w-full truncate leading-none xl:max-w-xl'>
              {manifestUrl}
            </Badge>
          ) : undefined
        }
        description={
          !manifestUrl &&
          'Add a <link rel="manifest"> file to define app icons, theme colors, and PWA installability.'
        }
      />

      {/* 14. Favicon */}
      <CheckerCard
        title={
          icons.favicon ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> Has Favicon
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Missing Favicon
            </>
          )
        }
        value={
          icons.favicon ? (
            <Badge
              variant='secondary'
              className='inline-block max-w-full truncate leading-none xl:max-w-xl'
              title={icons.favicon}>
              {icons.favicon}
            </Badge>
          ) : undefined
        }
        description={
          !icons.favicon &&
          'Add a <link rel="icon"> tag (SVG or .ico/PNG) so your site is identifiable in browser tabs and bookmarks.'
        }
      />

      {/* 15. Apple Touch Icon */}
      <CheckerCard
        title={
          icons.appleTouch ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> Has Apple Touch Icon
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Missing Apple Touch Icon
            </>
          )
        }
        value={
          icons.appleTouch ? (
            <Badge
              variant='secondary'
              className='inline-block max-w-full truncate leading-none xl:max-w-xl'
              title={icons.appleTouch}>
              {icons.appleTouch}
            </Badge>
          ) : undefined
        }
        description={
          !icons.appleTouch &&
          'Add a <link rel="apple-touch-icon"> (180x180 PNG) for crisp icons when saved to iOS home screens.'
        }
      />

      {/* 16. JSON-LD Structured Data */}
      <CheckerCard
        title={
          jsonLdTypes.length > 0 ? (
            <>
              <IconCheckCircle className='size-4 text-emerald-500' /> Has JSON-LD Structured Data
            </>
          ) : (
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Missing JSON-LD Structured
              Data
            </>
          )
        }
        value={<Badge variant='secondary'>{jsonLdTypes.length} detected</Badge>}
        description={
          jsonLdTypes.length === 0
            ? 'Add JSON-LD Schema.org markup to help search engines and AI crawlers understand your page entity and content.'
            : missingRecommended.length > 0
              ? 'Detected schema types are listed below alongside common recommended types not found on this page.'
              : undefined
        }>
        <div className='flex flex-col gap-3'>
          {jsonLdTypes.length > 0 && (
            <div className='flex flex-wrap items-center gap-2'>
              <span className='text-foreground text-sm font-medium'>Found:</span>
              {jsonLdTypes.map(type => (
                <Badge key={type} variant='secondary'>
                  {type}
                </Badge>
              ))}
            </div>
          )}

          {missingRecommended.length > 0 && (
            <div className='flex max-w-2xl flex-wrap items-center gap-2'>
              <span className='text-foreground text-sm font-medium'>Recommended:</span>
              {missingRecommended.map(({ type, reference }) => (
                <Badge
                  key={type}
                  variant='secondary'
                  className='flex items-center gap-2'
                  render={<a href={reference} target='_blank' rel='noopener noreferrer' />}>
                  {type} <IconExternalLink className='size-4' />
                </Badge>
              ))}
            </div>
          )}
        </div>
      </CheckerCard>

      {/* 17. Duplicated Head Tags */}

      {duplicated.length > 0 ? (
        <CheckerCard
          title={
            <>
              <IconWarningTriangle className='size-4 text-amber-500' /> Duplicated Head Tags
            </>
          }
          value={<Badge variant='secondary'>{duplicated.length} duplicated</Badge>}
          description={
            'Multiple identical tags in <head> can cause search engines and social scrapers to pick the wrong value.'
          }>
          <ul className='flex max-w-2xl flex-wrap items-center gap-2 text-sm'>
            {duplicated.map(({ attribute, count }) => (
              <li key={attribute} className='flex items-center justify-between'>
                <Badge variant='secondary'>{attribute}</Badge>
                <Badge variant='destructive'>{count}</Badge>
              </li>
            ))}
          </ul>
        </CheckerCard>
      ) : null}
    </div>
  )
}
