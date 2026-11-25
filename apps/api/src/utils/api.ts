import type { ApiResponseError, ApiResponseSuccess, ResponseError } from '@readout/constants/api'
import type { ERRORS_HTTP } from '@readout/constants/errors'
import { SUCCESS_HTTP } from '@readout/constants/success'
import type { Context } from 'hono'

export function generateApiResponseError({
  error,
  c,
  details,
  errors,
}: {
  error: (typeof ERRORS_HTTP)[keyof typeof ERRORS_HTTP]
  c: Context
  details?: ResponseError['details']
  errors?: ResponseError['errors']
}) {
  return c.json<ApiResponseError>(
    {
      data: null,
      error: {
        message: error.message,
        statusCode: error.statusCode,
        type: error.type,
        requestId: c.get('requestId'),
        details,
        errors,
      },
    },
    error.statusCode
  )
}

export function generateApiResponseSuccess<T>({
  data,
  success,
  c,
}: {
  data: T
  success?: (typeof SUCCESS_HTTP)[keyof typeof SUCCESS_HTTP]
  c: Context
}) {
  return c.json<ApiResponseSuccess<T>>(
    {
      data,
      error: null,
    },
    success?.statusCode || SUCCESS_HTTP.ok.statusCode
  )
}
