export const NODE_ENV = {
  dev: 'development',
  test: 'test',
  prod: 'production',
} as const

export type NodeEnv = (typeof NODE_ENV)[keyof typeof NODE_ENV]
