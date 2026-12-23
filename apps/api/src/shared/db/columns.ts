import { type ColumnDefinitionBuilder, type RawBuilder, sql } from 'kysely'

import type { DatabaseKind } from './database.js'

type Build = (column: ColumnDefinitionBuilder) => ColumnDefinitionBuilder
/** The type and rules of one column; spread it into `addColumn(name, ...)`. */
type Column = [type: RawBuilder<unknown>, build: Build]

export interface Columns {
  /** UUIDv7 as text. */
  id: (name: string) => Column
  text: (name: string, maxLength: number) => Column
  /** UTC, to the millisecond, as `2026-12-23T10:11:12.345Z`. */
  time: (name: string) => Column
  flag: (name: string) => Column
  wholeNumber: (name: string) => Column
}

/** Column types that hold and return the same values on both databases. All are NOT NULL. */
export function columnsFor(kind: DatabaseKind): Columns {
  const sqlite = kind === 'sqlite'
  const column = (type: string, check?: RawBuilder<unknown>): Column => [
    sql.raw(type),
    (build) => (check === undefined ? build.notNull() : build.notNull().check(check)),
  ]
  return {
    id: (name) => column('text', sql`length(${sql.ref(name)}) = 36`),
    text: (name, maxLength) =>
      column('text', sql`length(${sql.ref(name)}) <= ${sql.lit(maxLength)}`),
    time: (name) =>
      sqlite
        ? column('text', sql`strftime('%Y-%m-%dT%H:%M:%fZ', ${sql.ref(name)}) is ${sql.ref(name)}`)
        : column('timestamptz(3)', sql`isfinite(${sql.ref(name)})`),
    flag: (name) =>
      sqlite ? column('boolean', sql`${sql.ref(name)} in (0, 1)`) : column('boolean'),
    wholeNumber: (name) =>
      sqlite ? column('integer', sql`typeof(${sql.ref(name)}) = 'integer'`) : column('bigint'),
  }
}
