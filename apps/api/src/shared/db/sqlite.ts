import { closeSync, mkdirSync, openSync } from 'node:fs'
import path from 'node:path'
import { DatabaseSync, type SQLInputValue } from 'node:sqlite'
import { pathToFileURL } from 'node:url'

import { Kysely, type SqliteDatabase, SqliteDialect } from 'kysely'

import { type Database, DatabaseError } from './database.js'
import type { Schema } from './schema.js'

/** How long a second writer waits. Node's SQLite is synchronous, so the whole process waits with it. */
const BUSY_TIMEOUT_MS = 5000

type Row = Record<string, unknown>

/** SQLite result codes: https://www.sqlite.org/rescode.html */
const REASONS: Readonly<Record<number, string>> = {
  5: 'is locked by another program',
  8: 'is read-only',
  14: 'does not exist or cannot be opened; to create it, run: npm run db:migrate -- --create',
  26: 'is not a SQLite database',
}

function explain(file: string, error: unknown): DatabaseError {
  const code = error instanceof Error && 'errcode' in error ? Number(error.errcode) : 0
  // The low byte is the main code; the rest only adds detail.
  const reason = REASONS[code & 0xff] ?? 'cannot be used'
  return new DatabaseError(`The SQLite file ${file} ${reason}.`, { cause: error })
}

/** Creates an empty database. Refuses when the file exists, so two commands can't both set it up. */
export function createSqliteFile(file: string): void {
  try {
    // eslint-disable-next-line security/detect-non-literal-fs-filename -- the path is the operator's own setting
    mkdirSync(path.dirname(file), { recursive: true })
    // eslint-disable-next-line security/detect-non-literal-fs-filename -- the path is the operator's own setting
    closeSync(openSync(file, 'wx', 0o600))
  } catch (error) {
    const exists = error instanceof Error && 'code' in error && error.code === 'EEXIST'
    const reason = exists ? 'already exists; run the command without --create' : 'cannot be created'
    throw new DatabaseError(`The SQLite file ${file} ${reason}.`, { cause: error })
  }
  const raw = new DatabaseSync(file)
  raw.exec('pragma journal_mode = wal') // readers keep working while one process writes
  raw.close()
}

function toInput(value: unknown): SQLInputValue {
  return (typeof value === 'boolean' ? Number(value) : value) as SQLInputValue
}

/** Gives Kysely the interface it expects, and turns columns declared BOOLEAN back into true and false. */
function adapt(raw: DatabaseSync): SqliteDatabase {
  return {
    close: () => {
      raw.close()
    },
    prepare: (sql) => {
      const statement = raw.prepare(sql)
      const columns = statement.columns()
      const booleans = columns
        .filter((column) => column.type?.toLowerCase() === 'boolean')
        .map((column) => column.name)
      const convert = (row: Row): Row => {
        for (const name of booleans) if (row[name] !== null) row[name] = row[name] === 1
        return row
      }
      return {
        reader: columns.length > 0,
        all: (values) => statement.all(...values.map(toInput)).map(convert),
        run: (values) => statement.run(...values.map(toInput)),
        *iterate(values) {
          for (const row of statement.iterate(...values.map(toInput))) yield convert(row)
        },
      }
    },
  }
}

/** Opens an existing file and proves it can be read and written. Never creates one. */
export function openSqlite(file: string): Database {
  let raw: DatabaseSync | undefined
  try {
    raw = new DatabaseSync(`${pathToFileURL(file).href}?mode=rw`, {
      timeout: BUSY_TIMEOUT_MS,
      enableForeignKeyConstraints: true,
    })
    // A real change, undone at once: taking the write lock alone succeeds on a read-only file.
    raw.exec('begin immediate; create table ai_qa_write_check (id text); rollback')
  } catch (error) {
    raw?.close()
    throw explain(file, error)
  }
  const connection = raw
  const db = new Kysely<Schema>({ dialect: new SqliteDialect({ database: adapt(connection) }) })
  return {
    kind: 'sqlite',
    db,
    exclusively: async (work) => {
      try {
        connection.exec('begin immediate') // takes the write lock now, not at the first change
      } catch (error) {
        throw explain(file, error)
      }
      try {
        const result = await work()
        connection.exec('commit')
        return result
      } catch (error) {
        if (connection.isTransaction) connection.exec('rollback')
        throw error
      }
    },
    close: async () => {
      await db.destroy() // does nothing if no query ran
      if (connection.isOpen) connection.close()
    },
  }
}
