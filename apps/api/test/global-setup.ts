import { execFile } from 'node:child_process'
import path from 'node:path'
import { promisify } from 'node:util'

import { requirePostgres } from '../src/shared/db/testing/test-database.js'

/** Fails the whole run, instead of skipping tests, when PostgreSQL is missing; then builds the commands under test. */
export default async function setup(): Promise<void> {
  const root = path.resolve(import.meta.dirname, '..')
  const tsc = path.resolve(root, '../../node_modules/typescript/bin/tsc')
  await Promise.all([
    requirePostgres(),
    promisify(execFile)(
      process.execPath,
      [tsc, '-p', 'tsconfig.build.json', '--outDir', 'dist-test'],
      { cwd: root },
    ),
  ])
}
