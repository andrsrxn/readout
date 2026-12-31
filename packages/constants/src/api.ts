import type { ErrorField, ErrorType } from './errors'
import type { StatusCodeContentful } from './status'

export interface ResponseError {
  statusCode: StatusCodeContentful
  type: ErrorType
  message: string
  requestId: string
  details?: string
  errors?: ErrorField[]
}

export interface ApiResponseSuccess<T> {
  data: T
  error: null
}

export interface ApiResponseError {
  data: null
  error: ResponseError
}

export type ApiResponse<T> = ApiResponseSuccess<T> | ApiResponseError

export type ApiSSEResponse<T> = ApiResponseSuccess<T> | ApiResponseError

export const TIMEOUT_REQUEST = 20_000
