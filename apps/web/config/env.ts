import { NODE_ENV } from '@readout/constants/env'
import * as z from 'zod'

const envSchema = z.object({
  NODE_ENV: z.enum(Object.values(NODE_ENV)),
})

export const env = envSchema.parse(process.env)
