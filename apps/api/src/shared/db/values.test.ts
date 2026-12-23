import { type Kysely, sql } from 'kysely'
import { describe, expect, it } from 'vitest'

import type { DatabaseKind } from './database.js'
import { migrations } from './migrations/index.js'
import { migrate, type Migration } from './migrator.js'
import { KINDS, newDatabase } from './testing/test-database.js'

interface TestSchema {
  parents: { id: string; name: string; made_at: string; active: boolean; amount: number }
  children: { id: string; parent_id: string }
}

const testTables: Migration = {
  name: '9999-test-tables',
  statements: ({ schema, columns }) => [
    schema
      .createTable('parents')
      .addColumn('id', ...columns.id('id'))
      .addColumn('name', ...columns.text('name', 5))
      .addColumn('made_at', ...columns.time('made_at'))
      .addColumn('active', ...columns.flag('active'))
      .addColumn('amount', ...columns.wholeNumber('amount'))
      .addPrimaryKeyConstraint('parents_pk', ['id'])
      .addUniqueConstraint('parents_name_unique', ['name']),
    schema
      .createTable('children')
      .addColumn('id', ...columns.id('id'))
      .addColumn('parent_id', ...columns.id('parent_id'))
      .addPrimaryKeyConstraint('children_pk', ['id'])
      .addForeignKeyConstraint('children_parent_fk', ['parent_id'], 'parents', ['id']),
  ],
}

const id = (last: number): string => `0193f0c0-0000-7000-8000-${String(last).padStart(12, '0')}`
const parent = {
  id: id(1),
  name: 'héllo',
  made_at: '2026-12-23T10:11:12.345Z',
  active: true,
  amount: Number.MAX_SAFE_INTEGER,
}

async function withTables(kind: DatabaseKind): Promise<Kysely<TestSchema>> {
  const database = await newDatabase(kind)
  await migrate(database, [...migrations, testTables])
  return database.db as unknown as Kysely<TestSchema>
}

describe.each(KINDS)('values on %s', (kind) => {
  it('read back exactly as written', async () => {
    const db = await withTables(kind)
    const other = { ...parent, id: id(2), name: '', active: false, amount: -1 }
    const returned = await db.insertInto('parents').values([parent, other]).returningAll().execute()
    expect(returned).toEqual([parent, other])
    const rows = await db.selectFrom('parents').selectAll().orderBy('id').execute()
    expect(rows).toEqual([parent, other])
    const active = await db.selectFrom('parents').select('id').where('active', '=', true).execute()
    expect(active).toEqual([{ id: parent.id }])
  })

  it.each([
    ['a duplicate id', { name: 'other' }],
    ['a duplicate name', { id: id(2) }],
    ['text that is too long', { id: id(2), name: 'sixsix' }],
    ['an id of the wrong length', { id: 'short', name: 'other' }],
    ['a time that is not a time', { id: id(2), name: 'other', made_at: 'not a time' }],
    ['an endless time', { id: id(2), name: 'other', made_at: 'infinity' }],
    ['a fraction as a whole number', { id: id(2), name: 'other', amount: 1.5 }],
    ['a missing value', { id: id(2), name: null }],
  ])('the database refuses %s', async (_case, change) => {
    const db = await withTables(kind)
    await db.insertInto('parents').values(parent).execute()
    const row = { ...parent, ...change } as typeof parent
    await expect(db.insertInto('parents').values(row).execute()).rejects.toThrow()
    expect(await db.selectFrom('parents').selectAll().execute()).toEqual([parent])
  })

  it('the database refuses broken links in both directions', async () => {
    const db = await withTables(kind)
    const child = { id: id(9), parent_id: parent.id }
    await expect(db.insertInto('children').values(child).execute()).rejects.toThrow()
    await db.insertInto('parents').values(parent).execute()
    await db.insertInto('children').values(child).execute()
    await expect(db.deleteFrom('parents').execute()).rejects.toThrow()
  })

  it('an unsafe whole number is an error, never a rounded value', async () => {
    const { db } = await newDatabase(kind)
    await expect(sql`select 9007199254740993 as amount`.execute(db)).rejects.toThrow(/too large/i)
  })

  it('a missing flag stays missing', async () => {
    const db = await withTables(kind)
    await db.insertInto('parents').values(parent).execute()
    const row = await db
      .selectFrom('parents as p')
      .leftJoin('parents as none', 'none.name', 'p.id')
      .select('none.active')
      .executeTakeFirst()
    expect(row).toEqual({ active: null })
  })

  it('a failed transaction keeps nothing', async () => {
    const db = await withTables(kind)
    const work = db.transaction().execute(async (trx) => {
      await trx.insertInto('parents').values(parent).execute()
      throw new Error('stop')
    })
    await expect(work).rejects.toThrow('stop')
    expect(await db.selectFrom('parents').selectAll().execute()).toEqual([])
  })
})
