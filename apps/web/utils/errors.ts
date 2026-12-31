import type { ApiResponseError } from '@readout/constants/api'
import { COMPANY } from '@readout/constants/company'
import { toast } from '@/components/ui/toast'

export class ApiHttpError extends Error {
  readonly status: number
  readonly payload: ApiResponseError

  constructor(status: number, payload: ApiResponseError) {
    super(payload.error.message)

    this.name = 'ApiHttpError'
    this.status = status
    this.payload = payload
  }
}

export const handleApiError = (error: unknown) => {
  if (error instanceof ApiHttpError) {
    toast.add({ description: error.payload.error.message, type: 'error', priority: 'high' })
    return
  }

  if (error instanceof Error && error.name === 'AbortError') {
    return
  }

  toast.add({
    description: `Unable to connect to ${COMPANY.fullName} API. Please try again.`,
    type: 'error',
    priority: 'high',
  })
}
