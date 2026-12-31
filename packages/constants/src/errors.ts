import type { StatusCodeClientError, StatusCodeServerError } from './status'

export const ERRORS_HTTP = {
  unknown: {
    statusCode: 500,
    type: 'UNKNOWN',
    message: 'An unexpected error occurred',
  },
  badGateway: {
    statusCode: 502,
    type: 'BAD_GATEWAY',
    message: 'The server received an invalid response from the server',
  },
  networkError: {
    statusCode: 500,
    type: 'NETWORK_ERROR',
    message: 'An error occurred while connecting to the server',
  },
  notFound: {
    statusCode: 404,
    type: 'NOT_FOUND',
    message: 'The requested resource could not be found',
  },
  payloadTooLarge: {
    statusCode: 413,
    type: 'PAYLOAD_TOO_LARGE',
    message: 'The request body is too large',
  },
  unauthorized: {
    statusCode: 401,
    type: 'UNAUTHORIZED',
    message: 'You are not authorized to access this resource',
  },
  forbidden: {
    statusCode: 403,
    type: 'FORBIDDEN',
    message: 'You do not have permission to access this resource',
  },
  cors: {
    statusCode: 403,
    type: 'CORS',
    message: 'Origin not allowed by CORS Policy',
  },
  badRequest: {
    statusCode: 400,
    type: 'BAD_REQUEST',
    message: 'The request was invalid or could not be understood',
  },
  validationError: {
    statusCode: 422,
    type: 'VALIDATION_ERROR',
    message: 'The request could not be processed due to invalid data',
  },
  requestTimeout: {
    statusCode: 408,
    type: 'REQUEST_TIMEOUT',
    message: 'The request took too long to complete',
  },
  conflict: {
    statusCode: 409,
    type: 'CONFLICT',
    message: 'There was a conflict with the current state of the resource',
  },
  gone: {
    statusCode: 410,
    type: 'GONE',
    message: 'The requested resource is no longer available',
  },
  unprocessableEntity: {
    statusCode: 422,
    type: 'UNPROCESSABLE_ENTITY',
    message: 'The request was valid, but the server could not process it',
  },
  tooManyRequests: {
    statusCode: 429,
    type: 'TOO_MANY_REQUESTS',
    message: 'You have exceeded the rate limit',
  },
  serverError: {
    statusCode: 500,
    type: 'INTERNAL_ERROR',
    message: 'An unexpected error occurred',
  },
  notImplemented: {
    statusCode: 501,
    type: 'NOT_IMPLEMENTED',
    message: 'The requested functionality is not implemented yet',
  },
  serviceUnavailable: {
    statusCode: 503,
    type: 'SERVICE_UNAVAILABLE',
    message: 'The server is temporarily unable to handle the request',
  },
  gatewayTimeout: {
    statusCode: 504,
    type: 'GATEWAY_TIMEOUT',
    message: 'The server took too long to respond',
  },
} as const

export interface ErrorField {
  field: string
  message: string
}

export type ErrorType = (typeof ERRORS_HTTP)[keyof typeof ERRORS_HTTP]['type']

export interface ErrorHttp {
  statusCode: StatusCodeClientError | StatusCodeServerError
  type: ErrorType
  message: string
}
