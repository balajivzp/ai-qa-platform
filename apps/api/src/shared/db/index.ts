import type { DatabaseConfig } from '../../config.js'
import { type Database, DatabaseError } from './database.js'
import { migrations } from './migrations/index.js'
import { migrate, pendingMigrations } from './migrator.js'
import { openPostgres } from './postgres.js'
import { openSqlite } from './sqlite.js'

export { type Database, DatabaseError } from './database.js'

export function openDatabase(
  config: DatabaseConfig,
  onConnectionLost: (error: Error) => void = () => undefined,
): Database {
  return config.kind === 'sqlite'
    ? openSqlite(config.path)
    : openPostgres(config.url, onConnectionLost)
}

/** Rejects with the reason when the database can't be reached or is waiting for `db:migrate`. */
export async function checkDatabase(database: Database): Promise<void> {
  const pending = await pendingMigrations(database, migrations)
  if (pending.length > 0) {
    throw new DatabaseError(`Run npm run db:migrate. Waiting: ${pending.join(', ')}`)
  }
}

export async function migrateDatabase(database: Database): Promise<string[]> {
  return migrate(database, migrations)
}
