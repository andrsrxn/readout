/** biome-ignore-all lint/suspicious/noConditionalExpect: schema validation */
import { describe, expect, it } from 'vitest'
import { websiteUrlSchema } from '../src/url'

const MAX_URL_LENGTH = 4096

const parseUrl = (url: string) => websiteUrlSchema.safeParse({ url })

describe('websiteUrlSchema', () => {
  describe('valid URLs', () => {
    it.each([
      ['basic URL', 'https://example.com'],
      ['URL with www', 'https://www.example.com'],
      ['URL with subdomain', 'https://blog.example.com'],
      ['URL with nested subdomains', 'https://docs.api.example.com'],
      ['URL with path', 'https://example.com/blog/article'],
      ['URL with nested path', 'https://example.com/blog/2026/11/article'],
      ['URL with query parameters', 'https://example.com?page=2&sort=date'],
      [
        'URL with multiple query parameters',
        'https://example.com/search?q=technology&page=2&sort=relevance',
      ],
      ['URL with encoded query values', 'https://example.com/search?q=hello%20world'],
      ['URL with encoded special characters', 'https://example.com/search?q=%3Cscript%3E'],
      ['URL with fragment', 'https://example.com/article#comments'],
      [
        'URL with path and query parameters',
        'https://example.com/blog/article?source=google&lang=en',
      ],
      ['URL with path and fragment', 'https://example.com/blog/article#section-2'],
      ['URL with encoded path', 'https://example.com/blog/my%20article'],
      ['URL with Unicode path', 'https://example.com/blog/café'],
      ['URL with standard HTTPS port', 'https://example.com:443'],
      ['URL with standard HTTPS port and path', 'https://example.com:443/blog/article'],
      ['URL with surrounding whitespace', '  https://example.com/blog/article  '],
      ['URL with uppercase hostname', 'https://EXAMPLE.COM/blog'],
      ['URL with uppercase protocol', 'HTTPS://example.com/blog'],
      ['URL with a trailing slash', 'https://example.com/blog/'],
      ['URL with a long article title', `https://example.com/blog/${'a'.repeat(2000)}`],
      ['domain containing blocked suffix text', 'https://notlocalhost.com'],
      ['domain containing local text', 'https://my-local.com'],
      ['domain containing internal text', 'https://my-internal.com'],
      ['domain containing example text', 'https://notexample.com'],
    ])('accepts %s', (_, url) => {
      expect(parseUrl(url).success).toBe(true)
    })

    it('accepts a URL at the maximum input length', () => {
      const prefix = 'https://example.com/'
      const url = `${prefix}${'a'.repeat(MAX_URL_LENGTH - prefix.length)}`

      expect(url.length).toBe(MAX_URL_LENGTH)
      expect(parseUrl(url).success).toBe(true)
    })

    it('normalizes the URL', () => {
      const result = parseUrl('HTTPS://EXAMPLE.COM')

      expect(result).toEqual({
        success: true,
        data: {
          url: 'https://example.com/',
        },
      })
    })

    it('removes surrounding whitespace', () => {
      const result = parseUrl('  https://example.com/blog  ')

      expect(result).toEqual({
        success: true,
        data: {
          url: 'https://example.com/blog',
        },
      })
    })

    it('normalizes the standard HTTPS port', () => {
      const result = parseUrl('https://example.com:443/blog')

      expect(result).toEqual({
        success: true,
        data: {
          url: 'https://example.com/blog',
        },
      })
    })
  })

  describe('required input', () => {
    it('rejects an empty URL', () => {
      expect(parseUrl('')).toMatchObject({
        success: false,
      })
    })

    it('rejects whitespace-only input', () => {
      expect(parseUrl('   ')).toMatchObject({
        success: false,
      })
    })

    it('rejects a missing URL property', () => {
      expect(websiteUrlSchema.safeParse({}).success).toBe(false)
    })

    it('rejects a non-string URL', () => {
      expect(websiteUrlSchema.safeParse({ url: null }).success).toBe(false)
      expect(websiteUrlSchema.safeParse({ url: 123 }).success).toBe(false)
    })
  })

  describe('URL length', () => {
    it('rejects URLs exceeding the input length limit', () => {
      const prefix = 'https://example.com/'
      const url = `${prefix}${'a'.repeat(MAX_URL_LENGTH - prefix.length + 1)}`

      expect(url.length).toBe(MAX_URL_LENGTH + 1)
      expect(parseUrl(url).success).toBe(false)
    })

    it('rejects URLs exceeding the normalized length limit', () => {
      // Unicode characters are percent-encoded during URL normalization.
      // The original input is within the limit, but the normalized URL isn't.
      const url = `https://example.com/${'é'.repeat(700)}`

      expect(url.length).toBeLessThan(MAX_URL_LENGTH)
      expect(parseUrl(url).success).toBe(false)
    })
  })

  describe('protocol validation', () => {
    it.each([
      ['HTTP protocol', 'http://example.com'],
      ['FTP protocol', 'ftp://example.com'],
      ['JavaScript protocol', 'javascript:alert(1)'],
      ['data protocol', 'data:text/html,<h1>Hello</h1>'],
      ['file protocol', 'file:///etc/passwd'],
      ['missing protocol', 'example.com'],
      ['protocol-relative URL', '//example.com'],
    ])('rejects %s', (_, url) => {
      expect(parseUrl(url).success).toBe(false)
    })
  })

  describe('hostname validation', () => {
    it.each([
      ['missing hostname', 'https:///blog/article'],
      ['invalid hostname', 'https://invalid_domain.com'],
      ['hostname with spaces', 'https://example .com'],
      ['single-label hostname', 'https://localhost'],
      ['IPv4 address', 'https://127.0.0.1'],
      ['public IPv4 address', 'https://8.8.8.8'],
      ['IPv6 loopback address', 'https://[::1]'],
      ['IPv6 address', 'https://[2001:db8::1]'],
    ])('rejects %s', (_, url) => {
      expect(parseUrl(url).success).toBe(false)
    })
  })

  describe('blocked hostname suffixes', () => {
    it.each([
      ['localhost suffix', 'https://app.localhost'],
      ['local suffix', 'https://service.local'],
      ['internal suffix', 'https://service.internal'],
      ['test suffix', 'https://website.test'],
      ['invalid suffix', 'https://website.invalid'],
      ['example suffix', 'https://website.example'],
      ['home.arpa suffix', 'https://router.home.arpa'],
      ['onion suffix', 'https://example.onion'],
    ])('rejects %s', (_, url) => {
      expect(parseUrl(url).success).toBe(false)
    })
  })

  describe('credentials', () => {
    it.each([
      ['username', 'https://user@example.com'],
      ['username and password', 'https://user:password@example.com'],
      ['encoded username', 'https://user%40example.com@example.com'],
    ])('rejects URLs containing %s', (_, url) => {
      expect(parseUrl(url).success).toBe(false)
    })
  })

  describe('port validation', () => {
    it.each([
      ['port 8443', 'https://example.com:8443'],
      ['port 8080', 'https://example.com:8080'],
      ['port 3000', 'https://example.com:3000'],
      ['port 80', 'https://example.com:80'],
      ['port 8000', 'https://example.com:8000'],
      ['port 65535', 'https://example.com:65535'],
    ])('rejects non-standard HTTPS %s', (_, url) => {
      expect(parseUrl(url).success).toBe(false)
    })
  })

  describe('invalid characters', () => {
    it.each([
      ['internal whitespace', 'https://example.com/blog/my article'],
      ['tab character', 'https://example.com/blog/\tarticle'],
      ['newline character', 'https://example.com/blog/\narticle'],
      ['carriage return', 'https://example.com/blog/\rarticle'],
      ['null character', 'https://example.com/blog/\u0000article'],
      ['control character', 'https://example.com/blog/\u001Farticle'],
      ['delete character', 'https://example.com/blog/\u007Farticle'],
      ['backslash', 'https://example.com\\@evil.com'],
      ['backslash in path', 'https://example.com/blog\\article'],
    ])('rejects %s', (_, url) => {
      expect(parseUrl(url).success).toBe(false)
    })
  })

  describe('error messages', () => {
    it('returns the required URL message for empty input', () => {
      const result = parseUrl('')

      expect(result.success).toBe(false)

      if (!result.success) {
        expect(result.error.issues).toContainEqual(
          expect.objectContaining({
            message: 'Enter a URL',
          })
        )
      }
    })

    it('returns the credentials error for URLs containing credentials', () => {
      const result = parseUrl('https://user:password@example.com')

      expect(result.success).toBe(false)

      if (!result.success) {
        expect(result.error.issues).toContainEqual(
          expect.objectContaining({
            message: 'URLs containing credentials are not allowed.',
          })
        )
      }
    })

    it('returns the port error for non-standard ports', () => {
      const result = parseUrl('https://example.com:8443')

      expect(result.success).toBe(false)

      if (!result.success) {
        expect(result.error.issues).toContainEqual(
          expect.objectContaining({
            message: 'Only the standard HTTPS port (443) is allowed.',
          })
        )
      }
    })

    it('returns the domain error for blocked suffixes', () => {
      const result = parseUrl('https://service.internal')

      expect(result.success).toBe(false)

      if (!result.success) {
        expect(result.error.issues).toContainEqual(
          expect.objectContaining({
            message: 'Domain not allowed.',
          })
        )
      }
    })
  })
})
