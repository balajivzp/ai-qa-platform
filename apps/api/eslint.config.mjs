// Node.js (Express / Fastify) layer. NODE 20.1: typescript-eslint STRICT type-checked + eslint-plugin-n + eslint-plugin-security.
// Needs ../base next to this folder. Vendored mode: call nodeConfig() from your own root eslint.config.mjs.
import path from 'node:path'

import { defineConfig } from 'eslint/config'
import n from 'eslint-plugin-n'
import security from 'eslint-plugin-security'
import globals from 'globals'
import tseslint from 'typescript-eslint'

import { baseConfig } from '../../tooling/base/eslint.base.mjs'
import * as boundaries from '../../tooling/base/boundaries.mjs'
const { boundaryBlock, DB_CLIENTS, featureZones, restrict, subdirs } = boundaries

// NODE 3.2 (Must): services, repositories and domain code never import the HTTP framework.
const HTTP_FRAMEWORKS = ['express', 'fastify', '@fastify/*']
const HTTP_MESSAGE =
  'Services, repositories and domain code do not import the HTTP framework (NODE 3.2).'
// NODE 8.1 (Must): the database client is imported only by repository files (DB_CLIENTS: base/boundaries.mjs, extend it there).
const DB_MESSAGE = 'Only *.repository.ts files (and shared/db) talk to the database (NODE 8.1).'

export function nodeConfig({ tsconfigRootDir, ignores = [], srcDir = 'src' }) {
  const featuresDir = path.join(tsconfigRootDir, srcDir, 'features')
  const layer = (suffix) => `./${srcDir}/features/**/*.${suffix}.ts`
  return defineConfig([
    ...baseConfig({ tsconfigRootDir, ignores, typeChecked: tseslint.configs.strictTypeChecked }),
    {
      files: ['**/*.{ts,mts,cts}'],
      extends: [security.configs.recommended],
      languageOptions: { globals: globals.node },
      plugins: { n },
      rules: {
        // --- Types (NODE 4) ---
        // strictTypeChecked already has the four no-unsafe-* rules (NODE 4.2) and only-throw-error (NODE 6.2).
        '@typescript-eslint/explicit-module-boundary-types': 'error', // NODE 4.5
        '@typescript-eslint/switch-exhaustiveness-check': 'error', // NODE 4.9
        '@typescript-eslint/no-floating-promises': 'error', // NODE 4.6 (Express 5 + 15.1)
        '@typescript-eslint/only-throw-error': 'error', // NODE 6.2: throw Error objects only

        // --- Runtime hygiene ---
        'no-console': 'error', // NODE 11.1: use the structured logger (pino)
        'no-empty': 'error', // NODE 6.1: never an empty catch
        'n/no-process-env': 'error', // NODE 7.1: only config.ts reads process.env (override below)
        'n/no-sync': 'error', // NODE 15.1: no blocking calls on the request path (override below for startup code)
        'n/prefer-node-protocol': 'error', // NODE 2.4: import 'node:fs', not 'fs'

        // --- Security (NODE 10; eslint-plugin-security, recommended set) ---
        // detect-child-process = NODE 10.6 (no shell with user input); detect-unsafe-regex = 10.7 (ReDoS);
        // detect-non-literal-fs-filename = 10.6 (path traversal); detect-eval-with-expression; detect-possible-timing-attacks.
        // detect-object-injection is off: it flags every `obj[key]` and is the plugin's best-known false positive
        // (NODE 20.1: "keep the rule set your team will actually act on"). Prototype pollution (10.9) stays a review item.
        'security/detect-object-injection': 'off',

        // --- Layers (NODE 3.2, 8.1) ---
        'no-restricted-imports': ['error', restrict(DB_CLIENTS, DB_MESSAGE)],
      },
    },
    // NODE 7.1: the one file allowed to read process.env; NODE 12.3 / startup code may use sync APIs.
    {
      files: ['src/config.ts'],
      rules: { 'n/no-process-env': 'off', 'no-console': 'off' }, // NODE 11.1: config.ts runs before the logger exists
    },
    {
      files: ['src/server.ts', 'src/shared/db/**/*.ts'],
      rules: { 'n/no-sync': 'off' },
    },
    // NODE 8.1: repositories and the db helper may import the database client.
    {
      files: ['**/*.repository.ts', 'src/shared/db/**/*.ts'],
      rules: { 'no-restricted-imports': 'off' },
    },
    // NODE 3.2 + 8.1 (Must): a repository may import the database client, not the HTTP framework.
    {
      files: ['**/*.repository.ts'],
      rules: { 'no-restricted-imports': ['error', restrict(HTTP_FRAMEWORKS, HTTP_MESSAGE)] },
    },
    // NODE 3.2 + 8.1 + 3.3 (Must): services and pure domain code import neither (the rule keeps only the last block that
    // sets it, so each list is restated in full).
    {
      files: ['**/*.service.ts', '**/*.domain.ts'],
      rules: {
        'no-restricted-imports': [
          'error',
          restrict([...HTTP_FRAMEWORKS, ...DB_CLIENTS], `${HTTP_MESSAGE} ${DB_MESSAGE}`),
        ],
      },
    },
    // NODE 3.10 (Must): imports go one way, handler -> service -> (domain, repository, clients). One zone per forbidden
    // direction; base/boundaries.mjs explains why the TypeScript resolver makes this work with `.js` specifiers.
    boundaryBlock({
      tsconfigRootDir,
      zones: [
        {
          target: [layer('domain')],
          from: [
            layer('service'),
            layer('repository'),
            layer('handlers'),
            layer('routes'),
            layer('client'),
            `./${srcDir}/shared/http/**`,
            `./${srcDir}/shared/db/**`,
          ],
          message:
            'domain.ts imports nothing from the framework, the database or other layers (NODE 3.10).',
        },
        {
          target: `./${srcDir}/features/**/*.domain.ts`,
          from: `./${srcDir}/config.ts`,
          message: 'domain.ts does not read configuration (NODE 3.10).',
        },
        {
          target: [layer('repository')],
          from: [layer('service'), layer('handlers'), layer('routes')],
          message: 'A repository imports no service and no handler (NODE 3.10).',
        },
        {
          target: [layer('service')],
          from: [layer('handlers'), layer('routes')],
          message: 'A service imports no handler (NODE 3.10).',
        },
        {
          target: `./${srcDir}/shared`,
          from: `./${srcDir}/features`,
          message: 'shared/ imports no feature (NODE 3.10).',
        },
        ...featureZones({
          root: featuresDir,
          features: subdirs(featuresDir),
          mode: 'entry',
        }),
      ],
    }),
    {
      files: ['**/*.{test,spec}.ts', 'test/**/*.ts'],
      rules: {
        'n/no-process-env': 'off',
        'no-console': 'off',
        '@typescript-eslint/no-non-null-assertion': 'error',
      },
    },
  ])
}

export default nodeConfig({ tsconfigRootDir: import.meta.dirname, ignores: ['dist-test/**'] })
