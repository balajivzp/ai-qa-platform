import { defineConfig, mergeConfig } from 'vitest/config'

import { baseVitest } from '../../tooling/base/vitest.base.ts'

// NODE 17: Vitest in the node environment. Integration tests use a REAL database (NODE 17.3): start one with
// `npm run db:test:start`. Each test gets its own empty database.
export default mergeConfig(
  baseVitest,
  defineConfig({
    test: {
      environment: 'node',
      include: ['src/**/*.{test,spec}.ts', 'test/**/*.{test,spec}.ts'],
      setupFiles: ['./test/setup.ts'],
      globalSetup: ['./test/global-setup.ts'], // checks PostgreSQL and builds the commands (NODE 17.3)
      // NODE 17.2: close what you open (app, pool, queue); a run that never exits has an open handle.
      teardownTimeout: 10_000,
    },
  }),
)
