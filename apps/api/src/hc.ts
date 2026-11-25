import type { ApiResponseError } from '@readout/constants/api'
import type { ApplyGlobalResponse } from 'hono/client'
import type { routes } from '@/index'

export type AppType = ApplyGlobalResponse<
  typeof routes,
  {
    // biome-ignore lint/style/useNamingConvention: false positive
    [key in 408 | 500]: { json: ApiResponseError }
  }
>
