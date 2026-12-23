import { Kysely, PostgresDialect } from 'kysely'
import pg from 'pg'

import type { Database } from './database.js'
import type { Schema } from './schema.js'

function toSafeInteger(text: string): number {
  const value = Number(text)
  if (!Number.isSafeInteger(value)) throw new RangeError('whole number is too large to read safely')
  return value
}

const toUtcText = (text: string): string => new Date(text).toISOString()

/** Makes values read back the same as from SQLite. Keys are PostgreSQL's fixed type ids. */
const PARSERS: ReadonlyMap<number, (text: string) => unknown> = new Map<
  number,
  (text: string) => unknown
>([
  [20, toSafeInteger], // int8
  [1184, toUtcText], // timestamptz
])

const types: pg.CustomTypesConfig = {
  getTypeParser: (id, format): ((text: string) => unknown) =>
    PARSERS.get(id) ?? (pg.types.getTypeParser(id, format) as (text: string) => unknown),
}

/** Connects on the first query, so the API can start, and recover, while PostgreSQL is down. */
export function openPostgres(url: string, onLost: (error: Error) => void): Database {
  const pool = new pg.Pool({
    connectionString: url,
    max: 10,
    connectionTimeoutMillis: 1000,
    idleTimeoutMillis: 30_000,
    keepAlive: true,
    lock_timeout: 5000, // give up instead of queueing behind a long lock (DATABASE.md 6.8)
    types,
  })
  // Without these listeners, a lost connection would stop the process: the first covers idle connections,
  // the second those running a query.
  pool.on('error', onLost)
  pool.on('connect', (client) => client.on('error', onLost))
  const db = new Kysely<Schema>({ dialect: new PostgresDialect({ pool }) })
  return {
    kind: 'postgres',
    db,
    exclusively: (work) => work(), // Kysely locks and uses one transaction itself on PostgreSQL
    close: async () => {
      await db.destroy()
      if (!pool.ended) await pool.end()
    },
  }
}
