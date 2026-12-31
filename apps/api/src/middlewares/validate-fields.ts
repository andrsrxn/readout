import { zValidator } from '@hono/zod-validator'
import { websiteUrlSchema } from '@readout/schemas/url'
import { sendFieldValidationErrors } from '../utils/errors'

export const validateScanWebsiteInput = zValidator('json', websiteUrlSchema, (result, c) => {
  if (!result.success) {
    return sendFieldValidationErrors({ errors: result.error, c })
  }
})
