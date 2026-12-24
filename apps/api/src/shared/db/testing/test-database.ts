import { randomUUID } from 'node:crypto'
import { rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { sql } from 'kysely'
import { onTestFinished } from 'vitest'

import type { DatabaseConfig } from '../../../config.js'
import type { Database, DatabaseKind } from '../database.js'
import { openDatabase } from '../index.js'
import { openPostgres } from '../postgres.js'
import { createSqliteFile } from '../sqlite.js'

export const KINDS: readonly DatabaseKind[] = ['sqlite', 'postgres']

const ADMIN_URL = 'postgres://postgres:postgres@127.0.0.1:54329/postgres'

async function asAdmin(statement: string): Promise<void> {
  const admin = openPostgres(ADMIN_URL, () => undefined)
  try {
    await sql.raw(statement).execute(admin.db)
  } finally {
    await admin.close()
  }
}

export async function requirePostgres(): Promise<void> {
  try {
    await asAdmin('select 1')
  } catch (cause) {
    throw new Error('The tests need PostgreSQL. Start Docker, then run: npm run db:test:start', {
      cause,
    })
  }
}

/** A path for a SQLite file that doesn't exist yet; removed after the test. */
export function newSqlitePath(): string {
  const file = path.join(tmpdir(), `ai-qa-test-${randomUUID()}`, 'test.sqlite')
  onTestFinished(() => {
    rmSync(path.dirname(file), { recursive: true, force: true })
  })
  return file
}

/** A new, empty database for one test. */
export async function newDatabaseConfig(kind: DatabaseKind): Promise<DatabaseConfig> {
  if (kind === 'sqlite') {
    const file = newSqlitePath()
    createSqliteFile(file)
    return { kind, path: file }
  }
  const name = `test_${randomUUID().replaceAll('-', '')}`
  await asAdmin(`create database ${name}`)
  onTestFinished(() => asAdmin(`drop database ${name} with (force)`))
  const url = new URL(ADMIN_URL)
  url.pathname = name
  return { kind, url: url.href }
}

export function toEnv(config: DatabaseConfig): { DATABASE_URL: string } {
  return { DATABASE_URL: config.kind === 'sqlite' ? `sqlite:${config.path}` : config.url }
}

export function openForTest(config: DatabaseConfig): Database {
  const database = openDatabase(config)
  onTestFinished(() => database.close())
  return database
}

export async function newDatabase(kind: DatabaseKind): Promise<Database> {
  return openForTest(await newDatabaseConfig(kind))
}
