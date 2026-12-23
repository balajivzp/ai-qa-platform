import { defineConfig, mergeConfig } from 'vitest/config'

import { baseVitest } from '../../tooling/base/vitest.base.ts'

// NODE 17: Vitest in the node environment. Integration tests use a REAL database (NODE 17.3): start one with
// Testcontainers or a Docker Compose service, run the real migrations in globalSetup, and isolate each test
// (rollback transaction or truncate). Do not use an in-memory fake of a different engine.
export default mergeConfig(
  baseVitest,
  defineConfig({
    test: {
      environment: 'node',
      include: ['src/**/*.{test,spec}.ts', 'test/**/*.{test,spec}.ts'],
      setupFiles: ['./test/setup.ts'],
      // globalSetup: ['./test/global-setup.ts'], // start the database container + run migrations (NODE 17.3, 19.2 item 9)
      // NODE 17.2: close what you open (app, pool, queue); a run that never exits has an open handle.
      teardownTimeout: 10_000,
    },
  }),
)
