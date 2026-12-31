import nodeConfig from '@readout/vitest-config/node'
import { defineConfig, mergeConfig } from 'vitest/config'

export default mergeConfig(
  nodeConfig,
  defineConfig({
    test: {
      name: '@readout/schemas',
    },
  })
)
