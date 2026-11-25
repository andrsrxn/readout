import { env } from '../config/env'

export const API = {
  baseUrl: env.BASE_URL,
  domain: new URL(env.BASE_URL).hostname,
} as const
