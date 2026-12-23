// React (Vite) layer: base rules + react-hooks (v6+ recommended, includes the React Compiler rules) + jsx-a11y.
// Copy mode: keep `../base/` next to this folder. Vendored mode: call reactConfig() from your own root config.
import path from 'node:path'

import { defineConfig } from 'eslint/config'
import jsxA11y from 'eslint-plugin-jsx-a11y'
import reactHooks from 'eslint-plugin-react-hooks'
import globals from 'globals'

import { baseConfig } from '../../tooling/base/eslint.base.mjs'
import { boundaryBlock, featureZones, subdirs } from '../../tooling/base/boundaries.mjs'
import { xssBlock } from '../../tooling/base/xss.mjs'

const HTTP_CLIENTS = ['axios', 'ky', 'ofetch', 'got', 'superagent', 'node-fetch']

function networkBlocks(srcDir) {
  return [
    // REACT 2.9 (Must): only api.ts and shared/lib talk to the network; components and hooks call a feature hook or api.ts.
    {
      files: ['**/*.{ts,tsx}'],
      rules: {
        'no-restricted-globals': [
          'error',
          { name: 'fetch', message: 'Use the feature api.ts or shared/lib/ (REACT 2.9, 10.1).' },
        ],
        'no-restricted-imports': [
          'error',
          {
            paths: HTTP_CLIENTS.map((name) => ({
              name,
              message: 'Use the feature api.ts or shared/lib/ (REACT 2.9, 10.1).',
            })),
          },
        ],
      },
    },
    {
      files: [
        `${srcDir}/**/api.ts`,
        `${srcDir}/shared/lib/**`,
        '**/*.{test,spec}.{ts,tsx}',
        'test/**',
        'e2e/**',
      ],
      rules: { 'no-restricted-globals': 'off', 'no-restricted-imports': 'off' },
    },
  ]
}

// srcDir: the folder that holds app/, features/ and shared/ (REACT 2.7).
// registerPlugins: false is for the Next.js layer, because eslint-config-next already registers react-hooks and
// jsx-a11y (ESLint refuses a second registration: "Cannot redefine plugin"). Rules still apply, at "error".
export function reactConfig({
  tsconfigRootDir,
  ignores = [],
  registerPlugins = true,
  srcDir = 'src',
  featureImports = 'ban', // 'ban' (REACT 2.9) or 'entry' (index.ts only, NEXTJS 2.10)
  entry = ['index.ts', 'index.tsx'], // a feature's entry files when featureImports is 'entry'
  restrictNetwork = true, // false for Next.js: server.ts files call fetch on purpose (NEXTJS 5)
}) {
  const featuresDir = path.join(tsconfigRootDir, srcDir, 'features')
  return defineConfig([
    ...baseConfig({ tsconfigRootDir, ignores }),
    {
      files: ['**/*.{ts,tsx}'],
      // REACT 9.1 + 9.2 (Must): rules-of-hooks is an error; the flat `recommended` set of eslint-plugin-react-hooks 6+
      // also carries the React Compiler rules (purity, immutability, refs, static-components, ...).
      // REACT 16.5 (Should): jsx-a11y in the lint step; `recommended` has click-events-have-key-events and
      // no-static-element-interactions (a clickable <div>, REACT 16.1).
      extends: registerPlugins
        ? [reactHooks.configs.flat.recommended, jsxA11y.flatConfigs.recommended]
        : [],
      languageOptions: { globals: globals.browser },
      rules: {
        ...(registerPlugins
          ? {}
          : {
              ...reactHooks.configs.flat.recommended.rules,
              ...jsxA11y.flatConfigs.recommended.rules,
            }),
        // The recommended preset marks these three as "warn". REACT 22.7: warnings are fixed, not ignored.
        'react-hooks/exhaustive-deps': 'error',
        'react-hooks/incompatible-library': 'error',
        'react-hooks/unsupported-syntax': 'error',
        // REACT 3.8: async handlers such as onClick={handleSave} must be allowed in JSX attributes.
        '@typescript-eslint/no-misused-promises': [
          'error',
          { checksVoidReturn: { attributes: false } },
        ],
      },
    },

    // REACT 2.9 (Must): imports go one way, app -> features -> shared. One zone per forbidden direction; the TypeScript
    // resolver in the base lets the rule see `@/features/...` aliases and `.tsx` files.
    boundaryBlock({
      tsconfigRootDir,
      zones: [
        {
          target: `./${srcDir}/shared`,
          from: [`./${srcDir}/features`, `./${srcDir}/app`],
          message: 'shared/ must not import features or app (REACT 2.9).',
        },
        {
          target: `./${srcDir}/features`,
          from: `./${srcDir}/app`,
          message: 'Features must not import app (REACT 2.9).',
        },
        ...featureZones({
          root: featuresDir,
          features: subdirs(featuresDir),
          mode: featureImports,
          entry,
        }),
      ],
    }),

    // REACT 18.2 (Must): no raw HTML sinks without a described disable. The Next.js layer sets its own `no-restricted-syntax` and spreads XSS_SYNTAX in.
    xssBlock(),

    ...(restrictNetwork ? networkBlocks(srcDir) : []),
  ])
}

export default reactConfig({ tsconfigRootDir: import.meta.dirname })
