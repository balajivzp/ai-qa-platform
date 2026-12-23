import { sql } from 'kysely'
import { describe, expect, it } from 'vitest'

import type { Database } from './database.js'
import { migrations } from './migrations/index.js'
import { checksum, migrate, type Migration, pendingMigrations } from './migrator.js'
import { KINDS, newDatabase } from './testing/test-database.js'

const addTable = (name: string, table: string): Migration => ({
  name,
  statements: ({ schema, columns }) => [
    schema.createTable(table).addColumn('id', ...columns.id('id')),
  ],
})
const breaksHalfway: Migration = {
  name: '0003-breaks',
  statements: ({ schema, columns, db }) => [
    schema.createTable('half').addColumn('id', ...columns.id('id')),
    { compile: () => sql`insert into no_such_table values (1)`.compile(db) },
  ],
}
const names = migrations.map(({ name }) => name)

async function tableNames({ db }: Database): Promise<string[]> {
  return (await db.introspection.getTables()).map(({ name }) => name)
}

describe.each(KINDS)('migrations on %s', (kind) => {
  it('apply to an empty database, and a second run changes nothing', async () => {
    const database = await newDatabase(kind)
    expect(await pendingMigrations(database, migrations)).toEqual(names)
    expect(await migrate(database, migrations)).toEqual(names)
    expect(await pendingMigrations(database, migrations)).toEqual([])
    expect(await migrate(database, migrations)).toEqual([])
  })

  it('add only what is new to a database that is already in use', async () => {
    const database = await newDatabase(kind)
    await migrate(database, migrations)
    expect(await migrate(database, [...migrations, addTable('0002-extra', 'extra')])).toEqual([
      '0002-extra',
    ])
    expect(await tableNames(database)).toContain('extra')
  })

  it('leave nothing behind when one fails half-way, including those before it', async () => {
    const database = await newDatabase(kind)
    await migrate(database, migrations)
    const failing = [...migrations, addTable('0002-extra', 'extra'), breaksHalfway]
    await expect(migrate(database, failing)).rejects.toThrow('0003-breaks failed')
    const tables = await tableNames(database)
    expect(tables).not.toContain('extra')
    expect(tables).not.toContain('half')
    expect(await pendingMigrations(database, failing)).toEqual(['0002-extra', '0003-breaks'])
  })

  it('are refused when an applied one was edited', async () => {
    const database = await newDatabase(kind)
    await migrate(database, [...migrations, addTable('0002-extra', 'extra')])
    const edited = [...migrations, addTable('0002-extra', 'changed'), addTable('0003-new', 'later')]
    await expect(migrate(database, edited)).rejects.toThrow('0002-extra was edited')
    expect(await tableNames(database)).not.toContain('later')
  })

  it('are refused when an applied one is missing', async () => {
    const database = await newDatabase(kind)
    await migrate(database, [...migrations, addTable('0002-extra', 'extra')])
    await expect(migrate(database, migrations)).rejects.toThrow('do not match')
  })
})

// Fails if a Kysely upgrade changes the SQL of a migration that is already applied somewhere.
it('keep the same checksums', async () => {
  const actual: Record<string, string[]> = {}
  for (const kind of KINDS) {
    const database = await newDatabase(kind)
    actual[kind] = migrations.map((migration) => checksum(database, migration))
  }
  expect(actual).toMatchInlineSnapshot(`
    {
      "postgres": [
        "06553ff80b26862bf9baadf387f47095aee6ce0ca02b12325a3a021e901dc208",
      ],
      "sqlite": [
        "06553ff80b26862bf9baadf387f47095aee6ce0ca02b12325a3a021e901dc208",
      ],
    }
  `)
})
