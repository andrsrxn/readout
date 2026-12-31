import { NODE_ENV } from '@readout/constants/env'
import * as z from 'zod'

const DEFAULT_PORT = 8000

const envSchema = z.object({
  PORT: z.coerce.number().default(DEFAULT_PORT),
  BASE_URL: z.url(),
  WEB_URL: z.url(),
  NODE_ENV: z.enum(Object.values(NODE_ENV)),
  IP_HASH_SECRET: z.string(),
  KV_REST_API_READ_ONLY_TOKEN: z.string(),
  KV_REST_API_URL: z.url(),
  KV_REST_API_TOKEN: z.string(),
  KV_URL: z.url(),
  REDIS_URL: z.url(),
})

export const env = envSchema.parse(process.env)
