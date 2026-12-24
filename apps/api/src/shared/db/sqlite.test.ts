import { chmodSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'

import { sql } from 'kysely'
import { describe, expect, it } from 'vitest'

import { createSqliteFile, openSqlite } from './sqlite.js'
import { newSqlitePath, openForTest } from './testing/test-database.js'

/* eslint-disable security/detect-non-literal-fs-filename -- the test makes these paths itself */
describe('opening a SQLite file', () => {
  it('never creates a missing one', () => {
    const file = newSqlitePath()
    mkdirSync(path.dirname(file))
    expect(() => openSqlite(file)).toThrow('does not exist')
    expect(existsSync(file)).toBe(false)
  })

  it('refuses a file that is not a database', () => {
    const file = newSqlitePath()
    mkdirSync(path.dirname(file))
    writeFileSync(file, 'just some text, long enough to be read as a header'.repeat(10))
    expect(() => openSqlite(file)).toThrow('is not a SQLite database')
  })

  it('refuses a read-only file', () => {
    const file = newSqlitePath()
    createSqliteFile(file)
    chmodSync(file, 0o400)
    expect(() => openSqlite(file)).toThrow('is read-only')
  })

  it('refuses to create a file twice', () => {
    const file = newSqlitePath()
    createSqliteFile(file)
    expect(() => {
      createSqliteFile(file)
    }).toThrow('already exists')
  })
})
/* eslint-enable security/detect-non-literal-fs-filename -- end of the tests that make files */

describe('two writers', () => {
  it('the second waits about 5 seconds, then gets a clear error and can go on', async () => {
    const file = newSqlitePath()
    createSqliteFile(file)
    const database = openForTest({ kind: 'sqlite', path: file })
    const other = new DatabaseSync(file)
    other.exec('begin immediate')
    const started = performance.now()
    await expect(database.exclusively(() => Promise.resolve())).rejects.toThrow('is locked')
    expect(performance.now() - started).toBeGreaterThan(4500)
    other.close()
    expect((await sql`select 1 as one`.execute(database.db)).rows).toEqual([{ one: 1 }])
  }, 15_000)
})
