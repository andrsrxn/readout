import type { BasicMetadata, OpenGraphMetadata, TwitterMetadata } from '@readout/constants/scan'

export type PreviewTheme = 'light' | 'dark'

export interface IconsMeta {
  favicon: string | null
  appleTouch: string | null
}

/** Every group and every field is optional, so `basic: {}` or missing groups are fine. */
export interface PageMetadata {
  icons?: Partial<IconsMeta>
  openGraph?: Partial<OpenGraphMetadata>
  twitter?: Partial<TwitterMetadata>
  basic?: Partial<BasicMetadata>
}

/** og:video / twitter:player. Only rendered by platforms that really play it. */
export interface PreviewVideo {
  url: string
  type?: string | null
  width?: number | null
  height?: number | null
}

export interface PreviewProps {
  metadata: PageMetadata
  /** The scanned page URL. Used for the domain and as a base for relative URLs. */
  url: string
  video?: PreviewVideo | null
  className?: string
}

type Source = 'og' | 'twitter' | 'basic'

/** Fallback order per platform: the first source with a value wins. */
const ORDER: Record<Source, Source[]> = {
  og: ['og', 'twitter', 'basic'],
  twitter: ['twitter', 'og', 'basic'],
  basic: ['basic', 'og', 'twitter'],
}

const clean = (v?: string | null): string | null => {
  const t = v?.trim()
  return t ? t : null
}

const group = (m: PageMetadata, s: Source) =>
  s === 'og' ? m.openGraph : s === 'twitter' ? m.twitter : m.basic

function absolute(src: string | null, base: string): string | null {
  if (!src) {
    return null
  }
  try {
    return new URL(src, base).href
  } catch {
    return src
  }
}

const REGEX_WWW = /^www\./u

export function getHostname(url?: string | null): string {
  const raw = clean(url)
  if (!raw) {
    return ''
  }
  try {
    return new URL(raw).hostname.replace(REGEX_WWW, '')
  } catch {
    try {
      return new URL(`https://${raw}`).hostname.replace(REGEX_WWW, '')
    } catch {
      return raw
    }
  }
}

/** `https://example.com › blog › post` (Google style). */
export function formatBreadcrumb(href: string): string {
  try {
    const u = new URL(href)
    return [u.origin, ...u.pathname.split('/').filter(Boolean)].join(' › ')
  } catch {
    return href
  }
}

export interface ResolvedPreview {
  /** Never empty: falls back to the hostname. */
  title: string
  description: string | null
  image: string | null
  video: PreviewVideo | null
  favicon: string | null
  /** Only the real og:site_name (null if absent). */
  siteName: string | null
  hostname: string
  href: string
  twitterCard: string | null
  appleTouchIcon: string | null
}

export function resolvePreview(
  { metadata: m, url, video }: PreviewProps,
  prefer: Source = 'og'
): ResolvedPreview {
  const text = (field: 'title' | 'description') => {
    for (const s of ORDER[prefer]) {
      const v = clean(group(m, s)?.[field])
      if (v) {
        return v
      }
    }
    return null
  }

  const images =
    prefer === 'twitter'
      ? [m.twitter?.imageUrl, m.openGraph?.imageUrl]
      : [m.openGraph?.imageUrl, m.twitter?.imageUrl]
  const image = absolute(images.map(clean).find(Boolean) ?? null, url)

  const href = absolute(clean(m.openGraph?.url), url) ?? url
  const hostname = getHostname(href) || getHostname(url)

  return {
    title: text('title') ?? hostname,
    description: text('description'),
    image,
    video: video?.url ? { ...video, url: absolute(video.url, url) ?? video.url } : null,
    favicon: absolute(clean(m.icons?.favicon) ?? clean(m.icons?.appleTouch), url),
    siteName: clean(m.openGraph?.siteName),
    hostname,
    href,
    appleTouchIcon: absolute(clean(m.icons?.appleTouch), url),
    twitterCard: clean(m.twitter?.card),
  }
}
