import { hc } from 'hono/client'
import { envClient } from '@/config/env-client'
import type { AppType } from '../../api/src/index'

export const API_CLIENT = hc<AppType>(envClient.NEXT_PUBLIC_API_URL, {
  init: {
    credentials: 'include',
  },
})
