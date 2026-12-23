import { access } from 'node:fs/promises'

import { describe, expect, it } from 'vitest'

import {
  KINDS,
  newDatabaseConfig,
  newSqlitePath,
  toEnv,
} from '../src/shared/db/testing/test-database.js'
import { run } from './support/run.js'

const MIGRATE = 'dist-test/migrate.js'

describe.each(KINDS)('db:migrate on %s', (kind) => {
  it('applies each migration once when several start together', async () => {
    const env = toEnv(await newDatabaseConfig(kind))
    const commands = Array.from({ length: 4 }, () => run(MIGRATE, env))
    expect(await Promise.all(commands.map(({ exit }) => exit))).toEqual([0, 0, 0, 0])
    const outputs = commands.map(({ output }) => output().split(':')[0]?.trim()).sort()
    expect(outputs).toEqual([
      'Already up to date.',
      'Already up to date.',
      'Already up to date.',
      'Applied',
    ])
  })
})

describe('db:migrate and new SQLite files', () => {
  it('creates one only with --create', async () => {
    const file = newSqlitePath()
    const env = { DATABASE_URL: `sqlite:${file}` }
    const without = run(MIGRATE, env)
    expect(await without.exit).toBe(1)
    expect(without.output()).toContain('does not exist')
    await expect(access(file)).rejects.toThrow('ENOENT')

    const first = run(MIGRATE, env, ['--create'])
    expect(await first.exit).toBe(0)
    expect(first.output()).toContain('Applied: 0001')

    const again = run(MIGRATE, env, ['--create'])
    expect(await again.exit).toBe(1)
    expect(again.output()).toContain('already exists')
  })

  it('refuses --create for PostgreSQL', async () => {
    const command = run(MIGRATE, toEnv(await newDatabaseConfig('postgres')), ['--create'])
    expect(await command.exit).toBe(1)
    expect(command.output()).toContain('only for SQLite')
  })

  it('never prints the password when PostgreSQL is unreachable', async () => {
    const url = 'postgres://user:hunter2@127.0.0.1:1/none'
    const command = run(MIGRATE, { DATABASE_URL: url })
    expect(await command.exit).toBe(1)
    expect(command.output()).toContain('Reason')
    expect(command.output()).not.toContain('hunter2')
  })
})
