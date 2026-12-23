import { mergeConfig } from 'vitest/config'

import { baseVitest } from '../../tooling/base/vitest.base.ts'
import viteConfig from './vite.config.ts'

// REACT 21 (Should): Vitest + jsdom + Testing Library; MSW in test/setup.ts (21.4).
export default mergeConfig(mergeConfig(viteConfig, baseVitest), {
  test: {
    environment: 'jsdom',
    setupFiles: ['./test/setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
  },
})
