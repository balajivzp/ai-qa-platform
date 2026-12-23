import type { Kysely } from 'kysely'

import type { Schema } from './schema.js'

export type DatabaseKind = 'sqlite' | 'postgres'

export interface Database {
  readonly kind: DatabaseKind
  readonly db: Kysely<Schema>
  /** Runs `work` so that no other process can migrate at the same time, and keeps all of it or none of it. */
  readonly exclusively: <T>(work: () => Promise<T>) => Promise<T>
  readonly close: () => Promise<void>
}

/** Its message is written by us and is safe to print; the driver's own error is the `cause`. */
export class DatabaseError extends Error {
  override readonly name = 'DatabaseError'
}
