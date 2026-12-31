import type { StatusCodeContentless, StatusCodeSuccess } from './status'

export const SUCCESS_HTTP = {
  ok: {
    statusCode: 200,
    type: 'OK',
    message: 'OK',
  },
  created: {
    statusCode: 201,
    type: 'CREATED',
    message: 'Created',
  },
  accepted: {
    statusCode: 202,
    type: 'ACCEPTED',
    message: 'Accepted',
  },
} as const

export type SuccessType = (typeof SUCCESS_HTTP)[keyof typeof SUCCESS_HTTP]['type']

export interface SuccessHttp {
  statusCode: Exclude<StatusCodeSuccess, StatusCodeContentless>
  type: SuccessType
  message: string
}
