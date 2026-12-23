import { defineConfig, mergeConfig, type ViteUserConfig } from 'vitest/config'

/**
 * Shared Vitest settings. Layers call `mergeConfig(baseVitest, {...})` (see ../react/vitest.config.ts).
 * Test setup files live in `test/setup.ts` (REACT 21.4); each layer registers its own in `setupFiles`.
 */
export const baseVitest = defineConfig({
  test: {
    // REACT 21.6 / NODE 17.5 (Must): deterministic tests. No retries to hide a flaky test; random order in CI
    // shakes out order dependence.
    retry: 0,
    sequence: { shuffle: process.env.CI === 'true' },
    // NODE 17.6: `.only` must fail CI. Vitest's own default is the same; stated so nobody flips it.
    allowOnly: process.env.CI !== 'true',
    passWithNoTests: false,
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary', 'lcov'],
      // REACT 21.8 / NODE 17.6 / NESTJS 21.9: the floor applies to LOGIC code. Widen or narrow `include`
      // to the project's logic folders (utilities, schemas, stores, hooks with logic).
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.d.ts',
        'src/**/*.test.{ts,tsx}',
        'src/**/*.spec.{ts,tsx}',
        'src/**/index.ts',
        // Bootstrap and wiring hold no logic (core/TESTING.md): the entry points and Nest modules.
        'src/main.{ts,tsx}',
        'src/server.ts',
        'src/**/*.module.ts',
      ],
      // MINIMUM COVERAGE 80% (core/TESTING.md; REACT 21.8, NODE 17.6, NESTJS 21.9). Never lowered to get a change
      // through: lowering it is "weakening a check" (REACT 23.2). A project may set a HIGHER number.
      // An existing project below 80% sets each number to its CURRENT coverage, records the plan to reach 80
      // in CLAUDE.md, and raises the numbers as coverage grows. Keep this file under CODEOWNERS.
      thresholds: { statements: 80, branches: 80, functions: 80, lines: 80 },
    },
  },
}) satisfies ViteUserConfig

export { defineConfig, mergeConfig }
