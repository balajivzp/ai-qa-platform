// Layer and feature boundary helpers shared by every TypeScript layer (REACT 2.9, NEXTJS 2.10, VUE 3.9, ANGULAR 2.9, NODE 3.10,
// NESTJS 3.10). One rule does the work: `import-x/no-restricted-paths` with one zone per forbidden direction.
//
// It works because eslint.base.mjs sets `import-x/resolver-next` to eslint-import-resolver-typescript: the rule resolves every import
// (`@/features/x`, `@app/shared`, `../orders/index.js` under NodeNext, `./Card.vue`) to a real file before it compares paths. Without
// that resolver the rule resolves nothing and reports nothing: a green lint that checks nothing. verify.sh proves it per layer.
//
// Feature folders are read from disk when ESLint loads the config, so a new feature is covered as soon as ESLint restarts
// (an editor needs a restart; `eslint .` in CI always does).
import { existsSync, readdirSync } from 'node:fs'
import path from 'node:path'

/** `.vue` is included: the Vue and Nuxt layers register the plugin and resolver for those files. */
export const BOUNDARY_FILES = ['**/*.{ts,tsx,mts,cts,vue}']

/** Folder names directly under `dir` (empty when it does not exist yet). */
export function subdirs(dir) {
  return existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true })
        .filter((e) => e.isDirectory())
        .map((e) => e.name)
    : []
}

/**
 * Feature-to-feature zones: feature A may not import feature B.
 *   mode 'ban'   nothing of B (REACT 2.9, VUE 3.9, ANGULAR 2.9: compose features in a page; the one allowed exception is written
 *                with a described `eslint-disable` next to the import, which base requires to carry a reason).
 *   mode 'entry' only B's entry files (NEXTJS 2.10, NODE 3.10, NESTJS 3.10).
 * @param {{ root: string, features: string[], mode: 'ban'|'entry', entry?: string[]|((dir: string) => string[]), message?: string }} o
 *   root: absolute path of the folder that holds the features. entry: file names (or a function of the feature's absolute folder).
 */
export function featureZones({ root, features, mode, entry = ['index.ts'], message }) {
  const zones = []
  for (const a of features)
    for (const b of features) {
      if (a === b) continue
      const names = typeof entry === 'function' ? entry(path.join(root, b)) : entry
      zones.push({
        target: path.join(root, a),
        from: path.join(root, b),
        ...(mode === 'entry' && { except: names.map((n) => `./${n}`) }),
        message:
          message ??
          (mode === 'ban'
            ? `Features do not import other features: compose them in a page, or move the shared piece into shared/ (${a} -> ${b}).`
            : `Import ${b} only through its entry point (${names.join(' or ')}), never its internals (${a} -> ${b}).`),
      })
    }
  return zones
}

/**
 * One flat-config block holding every zone. A single rule entry: a second block would replace it, not add to it.
 * A zone whose `target` or `from` list is empty (no features yet) is dropped: the rule's schema rejects an empty list.
 */
export function boundaryBlock({ tsconfigRootDir, zones }) {
  const used = zones.filter(
    (z) => ![z.target, z.from].some((v) => Array.isArray(v) && v.length === 0),
  )
  return {
    files: BOUNDARY_FILES,
    rules: {
      'import-x/no-restricted-paths': ['error', { basePath: tsconfigRootDir, zones: used }],
    },
  }
}

/** Database clients and ORMs (NODE 8.1, NESTJS 3.10, NEXTJS 14.3). Extend with the project's driver. */
export const DB_CLIENTS = [
  'pg',
  'node:sqlite',
  'postgres',
  'mysql2',
  'mongodb',
  'mongoose',
  '@prisma/client',
  'drizzle-orm',
  'kysely',
  'knex',
  'typeorm',
  'sequelize',
  '@nestjs/typeorm',
  '@nestjs/mongoose',
  '@nestjs/sequelize',
  '@mikro-orm/*',
]

/**
 * Option object for core `no-restricted-imports`: exact names go to `paths` (a bare `pg` must not catch `./pg`), names with `*`
 * go to `patterns`. Use `restrict([...A, ...B], message)` to combine lists: the rule keeps only the last config block that sets it.
 */
export function restrict(names, message) {
  return {
    paths: names.filter((n) => !n.includes('*')).map((name) => ({ name, message })),
    patterns: [{ group: names.filter((n) => n.includes('*')), message }].filter(
      (p) => p.group.length,
    ),
  }
}
