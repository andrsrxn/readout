import reactConfig from '@readout/vitest-config/react'
import { defineConfig, mergeConfig } from 'vitest/config'

export default mergeConfig(
  reactConfig,
  defineConfig({
    test: {
      name: 'readout-web',
      include: ['__tests__'],
    },
  })
)
