import { createHash } from 'node:crypto'

import type { CompiledQuery, Kysely, SchemaModule } from 'kysely'
import { Migrator } from 'kysely/migration'

import { type Columns, columnsFor } from './columns.js'
import { type Database, DatabaseError } from './database.js'

interface Statement {
  compile: () => CompiledQuery
}

export interface MigrationContext {
  readonly schema: SchemaModule
  readonly columns: Columns
  /** For raw SQL: `{ compile: () => sql`...`.compile(db) }`. */
  readonly db: Kysely<unknown>
}

/** A migration is a list of statements, not free code, so that what it does can be compared with what was applied. */
export interface Migration {
  readonly name: string
  readonly statements: (context: MigrationContext) => readonly Statement[]
}

function compile(database: Database, migration: Migration): CompiledQuery[] {
  const db = database.db as unknown as Kysely<unknown>
  const context = { schema: db.schema, columns: columnsFor(database.kind), db }
  return migration.statements(context).map((statement) => statement.compile())
}

export function checksum(database: Database, migration: Migration): string {
  const content = compile(database, migration).map((query) => [query.sql, query.parameters])
  return createHash('sha256').update(JSON.stringify(content)).digest('hex')
}

function migratorFor(database: Database, migrations: readonly Migration[]): Migrator {
  const entries = migrations.map((migration) => [
    migration.name,
    {
      up: async (trx: Kysely<unknown>): Promise<void> => {
        for (const query of compile(database, migration)) await trx.executeQuery(query)
        await (trx as unknown as Database['db'])
          .insertInto('migration_checksums')
          .values({ name: migration.name, checksum: checksum(database, migration) })
          .execute()
      },
    },
  ])
  return new Migrator({
    db: database.db,
    provider: {
      getMigrations: () =>
        Promise.resolve(Object.fromEntries(entries) as Record<string, { up: () => Promise<void> }>),
    },
  })
}

/** Names of the migrations that have not been applied yet. Changes nothing. */
export async function pendingMigrations(
  database: Database,
  migrations: readonly Migration[],
): Promise<string[]> {
  const known = await migratorFor(database, migrations).getMigrations()
  return known.filter((migration) => migration.executedAt === undefined).map(({ name }) => name)
}

async function refuseEdited(database: Database, migrations: readonly Migration[]): Promise<void> {
  const pending = await pendingMigrations(database, migrations)
  if (pending.length === migrations.length) return // nothing applied yet, so no checksums either
  const applied = await database.db.selectFrom('migration_checksums').selectAll().execute()
  for (const migration of migrations) {
    const saved = applied.find(({ name }) => name === migration.name)
    if (saved !== undefined && saved.checksum !== checksum(database, migration)) {
      throw new DatabaseError(
        `Migration ${migration.name} was edited after it was applied. Restore it and add a new migration instead.`,
      )
    }
  }
}

/** Applies all pending migrations or none, and returns the names of those it applied. */
export async function migrate(
  database: Database,
  migrations: readonly Migration[],
): Promise<string[]> {
  return database.exclusively(async () => {
    await refuseEdited(database, migrations)
    const { error, results = [] } = await migratorFor(database, migrations).migrateToLatest()
    if (error !== undefined) {
      const failed = results.find((result) => result.status === 'Error')
      const what =
        failed === undefined
          ? 'The applied migrations do not match the ones in this version'
          : `Migration ${failed.migrationName} failed`
      throw new DatabaseError(`${what}. Nothing was changed.`, { cause: error })
    }
    return results.map((result) => result.migrationName)
  })
}
