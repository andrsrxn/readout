import { defineConfig } from 'vitest/config'

const baseConfig = defineConfig({
  resolve: {
    tsconfigPaths: true,
  },

  test: {
    pool: 'typescript',
    globals: true,
    passWithNoTests: true,
    reporters: ['verbose'],
  },
})

export default baseConfig
