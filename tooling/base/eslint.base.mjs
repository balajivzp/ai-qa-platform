// Shared ESLint flat config for every TypeScript layer (React, Next.js, Node, NestJS, and later Vue/Angular).
// Usage in a layer:  export default defineConfig([...baseConfig({ tsconfigRootDir: import.meta.dirname }), { ...layer rules }])
// Every rule below names the guideline section it enforces. Lint runs with `--max-warnings 0`, so every rule is
// an error: "warnings are fixed, not ignored" (REACT 22.7, NODE 20.1, NESTJS 25.3).
import comments from '@eslint-community/eslint-plugin-eslint-comments'
import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript'
import importX from 'eslint-plugin-import-x'
import simpleImportSort from 'eslint-plugin-simple-import-sort'
import vitest from '@vitest/eslint-plugin'
import tseslint from 'typescript-eslint'

export const TS_FILES = ['**/*.{ts,tsx,mts,cts}']
export const TEST_FILES = ['**/*.{test,spec}.{ts,tsx}', '**/test/**/*.{ts,tsx}']

/**
 * @param {{ tsconfigRootDir: string, ignores?: string[], typeChecked?: object }} options
 *   tsconfigRootDir: pass `import.meta.dirname` of the project's eslint.config.mjs.
 *   ignores: extra global ignores (build output such as `.next` or `dist` is already ignored).
 *   typeChecked: the typescript-eslint type-checked preset; default `recommendedTypeChecked`
 *     (REACT 22.7, NESTJS 25.3). The Node layer passes `strictTypeChecked` (NODE 20.1).
 */
export function baseConfig({
  tsconfigRootDir,
  ignores = [],
  typeChecked = tseslint.configs.recommendedTypeChecked,
}) {
  return defineConfig([
    globalIgnores([
      '**/dist/**',
      '**/coverage/**',
      '**/node_modules/**',
      '**/.next/**',
      'tooling/**', // the vendored shared base (enforce/init.sh puts it here): not project code
      'commitlint.config.mjs',
      ...ignores,
    ]),

    // REACT 22.7 / NODE 20.1: a disable directive that no longer silences anything is itself an error.
    { linterOptions: { reportUnusedDisableDirectives: 'error' } },

    // Plain JS/MJS config files: @eslint/js recommended only (no type information).
    { files: ['**/*.{js,mjs,cjs}'], extends: [js.configs.recommended] },

    {
      files: TS_FILES,
      extends: [js.configs.recommended, typeChecked],
      languageOptions: {
        // Type-aware linting: no-floating-promises and no-misused-promises need it (REACT 3.8, 22.7).
        parserOptions: { projectService: true, tsconfigRootDir },
      },
      plugins: {
        '@eslint-community/eslint-comments': comments,
        'import-x': importX,
        'simple-import-sort': simpleImportSort,
      },
      settings: {
        // extensions + TS parser mapping (without them import-x/no-cycle silently finds nothing)
        ...importX.flatConfigs.typescript.settings,
        'import-x/resolver': undefined,
        // REACT 2.4 / NODE 3.5 / NESTJS 18.1: import-x/no-cycle needs the TypeScript resolver to follow
        // `.ts`/`.tsx` files and tsconfig `paths`.
        'import-x/resolver-next': [createTypeScriptImportResolver({ alwaysTryTypes: true })],
      },
      rules: {
        // --- TypeScript (REACT 3, NODE 4, NESTJS 4) ---
        '@typescript-eslint/no-explicit-any': 'error', // REACT 3.2, NODE 4.2, NESTJS 4.2
        '@typescript-eslint/no-floating-promises': 'error', // REACT 3.8, NODE 4.6, NESTJS 4.8
        '@typescript-eslint/no-misused-promises': 'error', // NODE 4.6, NESTJS 4.8 (the React layer relaxes JSX attributes, REACT 3.8)
        '@typescript-eslint/consistent-type-imports': [
          'error',
          { prefer: 'type-imports', fixStyle: 'inline-type-imports' }, // REACT 3.6, NODE 4.8
        ],
        '@typescript-eslint/no-non-null-assertion': 'error', // NODE 4.4, NESTJS 4.3; REACT 3.3 wants a reason: use `// eslint-disable-next-line ... -- reason`
        '@typescript-eslint/ban-ts-comment': [
          'error',
          {
            'ts-ignore': true, // NODE 25.2, NESTJS 25.3: @ts-ignore is never allowed
            'ts-expect-error': 'allow-with-description', // NESTJS 25.3: allowed only with a reason
            'ts-nocheck': true,
            'ts-check': false,
            minimumDescriptionLength: 10,
          },
        ],
        // eval and friends (REACT 18.2). The TS version of no-implied-eval replaces the core one.
        'no-eval': 'error',
        'no-implied-eval': 'off',
        '@typescript-eslint/no-implied-eval': 'error',
        'no-new-func': 'error',
        'no-nested-ternary': 'error', // REACT 22.1, NESTJS 22 (readability)

        // --- Disable comments (REACT 22.7, NODE 20.1, NESTJS 25.3) ---
        // Every eslint-disable names its rule(s) and carries a reason after ` -- `.
        '@eslint-community/eslint-comments/require-description': 'error',
        '@eslint-community/eslint-comments/no-unlimited-disable': 'error', // must name the rule
        '@eslint-community/eslint-comments/disable-enable-pair': [
          'error',
          { allowWholeFile: false },
        ], // NODE 20.1: never disable a whole file
        '@eslint-community/eslint-comments/no-duplicate-disable': 'error',

        // --- Imports (REACT 2.4 / 22.5, NODE 3.5, NESTJS 18.1) ---
        'import-x/no-cycle': 'error',
        'simple-import-sort/imports': 'error', // REACT 22.5: sorted automatically, not by hand
        'simple-import-sort/exports': 'error',
      },
    },

    // JS files must not be type-checked (no tsconfig covers them).
    { files: ['**/*.{js,mjs,cjs}'], extends: [tseslint.configs.disableTypeChecked] },

    {
      files: TEST_FILES,
      plugins: { vitest },
      rules: {
        'vitest/no-focused-tests': 'error', // NODE 17.6, NESTJS 21 (no `.only` in CI)
        'vitest/no-disabled-tests': 'error', // NODE 17.6 (no `.skip`; NESTJS: only with a linked ticket, then disable with a reason)
      },
    },
  ])
}
