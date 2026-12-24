import { parseArgs } from 'node:util'

import { InvalidConfigError, loadConfig } from './config.js'
import { DatabaseError, migrateDatabase, openDatabase } from './shared/db/index.js'
import { createSqliteFile } from './shared/db/sqlite.js'

/** `npm run db:migrate`: applies pending migrations. `--create` also makes a new, empty SQLite file first. */
async function run(): Promise<string> {
  const { values } = parseArgs({ options: { create: { type: 'boolean', default: false } } })
  const { database: config } = loadConfig()
  if (values.create) {
    if (config.kind !== 'sqlite') {
      throw new DatabaseError('--create is only for SQLite. Create the PostgreSQL database first.')
    }
    createSqliteFile(config.path)
  }
  const database = openDatabase(config)
  try {
    const applied = await migrateDatabase(database)
    return applied.length === 0 ? 'Already up to date.' : `Applied: ${applied.join(', ')}`
  } finally {
    await database.close()
  }
}

/** The driver's reason helps the operator; it never holds the connection string. */
function describe(error: unknown): string {
  if (error instanceof InvalidConfigError) return error.message
  if (!(error instanceof Error)) return 'Unknown error'
  if (!(error instanceof DatabaseError)) return `The update failed.\nReason: ${error.message}`
  const { cause } = error
  return cause instanceof Error ? `${error.message}\nReason: ${cause.message}` : error.message
}

try {
  process.stdout.write(`${await run()}\n`)
} catch (error) {
  process.stderr.write(`${describe(error)}\n`)
  process.exitCode = 1
}
