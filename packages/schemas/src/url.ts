// biome-ignore lint/performance/noNamespaceImport: zod best practices
import * as z from 'zod'

const MAX_URL_LENGTH = 4096

const INVALID_URL_CHARACTERS = /[\p{White_Space}\p{Cc}\\]/u

const BLOCKED_HOST_SUFFIXES = [
  'localhost',
  'local',
  'internal',
  'test',
  'invalid',
  'example',
  'home.arpa',
  'onion',
] as const

const isBlockedHostname = (hostname: string) =>
  BLOCKED_HOST_SUFFIXES.some(suffix => hostname === suffix || hostname.endsWith(`.${suffix}`))

const httpsWebsiteUrlSchema = z.url({
  protocol: /^https$/u,
  hostname: z.regexes.domain,
  normalize: true,
  error: 'Enter a valid HTTPS website URL',
})

export const websiteUrlSchema = z.object({
  url: z
    .string({
      error: 'This field is required',
    })
    .max(MAX_URL_LENGTH, {
      error: `The URL cannot be longer than ${MAX_URL_LENGTH} characters.`,
    })
    .trim()
    .min(1, {
      error: 'Enter a HTTPS website URL',
    })
    .refine(value => !INVALID_URL_CHARACTERS.test(value), {
      error: 'URL contains whitespace or invalid characters.',
    })
    .pipe(httpsWebsiteUrlSchema)
    .superRefine((value, ctx) => {
      try {
        const url = new URL(value)

        if (url.username || url.password) {
          ctx.addIssue({
            code: 'custom',
            message: 'URLs containing credentials are not allowed.',
          })
        }

        if (url.port !== '') {
          ctx.addIssue({
            code: 'custom',
            message: 'Only the standard HTTPS port (443) is allowed.',
          })
        }

        if (isBlockedHostname(url.hostname)) {
          ctx.addIssue({
            code: 'custom',
            message: 'Domain not allowed.',
          })
        }

        if (value.length > MAX_URL_LENGTH) {
          ctx.addIssue({
            code: 'custom',
            message: `The URL cannot be longer than ${MAX_URL_LENGTH} characters.`,
          })
        }
      } catch {
        ctx.addIssue({
          code: 'custom',
          message: 'Invalid URL.',
        })
      }
    }),
})

export type WebsiteUrlInput = z.infer<typeof websiteUrlSchema>
