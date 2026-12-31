import { Redis } from '@upstash/redis'

export const redisDB = Redis.fromEnv({
  enableTelemetry: false,
  retry: {
    retries: 2,
  },
})
