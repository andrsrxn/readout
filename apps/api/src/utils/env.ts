import { NODE_ENV, type NodeEnv } from '@readout/constants/env'

export const isProdEnv = (env: NodeEnv) => env === NODE_ENV.prod

export const isDevEnv = (env: NodeEnv) => env === NODE_ENV.dev

export const isTestEnv = (env: NodeEnv) => env === NODE_ENV.test
