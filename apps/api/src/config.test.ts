import path from 'node:path'

import { describe, expect, it } from 'vitest'

import { InvalidConfigError, loadConfig } from './config.js'

const SQLITE = 'sqlite:data/test.sqlite'

describe('loadConfig', () => {
  it('uses defaults for everything except the database', () => {
    const config = loadConfig({ DATABASE_URL: SQLITE })
    expect(config.port).toBe(3000)
    expect(config.logLevel).toBe('info')
  })

  it('reads a SQLite path from the project root', () => {
    const root = path.resolve(import.meta.dirname, '../../..')
    expect(loadConfig({ DATABASE_URL: SQLITE }).database).toEqual({
      kind: 'sqlite',
      path: path.join(root, 'data/test.sqlite'),
    })
  })

  it('accepts a PostgreSQL address', () => {
    const url = 'postgres://user:made-up@127.0.0.1:5432/ai_qa'
    expect(loadConfig({ DATABASE_URL: url }).database).toEqual({ kind: 'postgres', url })
  })

  it.each([
    ['DATABASE_URL', {}],
    ['DATABASE_URL', { DATABASE_URL: 'mysql://user:hunter2@host/db' }],
    ['DATABASE_URL', { DATABASE_URL: 'hunter2' }],
    ['DATABASE_URL', { DATABASE_URL: 'sqlite:' }],
    ['DATABASE_URL', { DATABASE_URL: 'sqlite::memory:' }],
    ['DATABASE_URL', { DATABASE_URL: 'postgres://user:hunter2@host' }],
    ['PORT', { DATABASE_URL: SQLITE, PORT: 'hunter2' }],
    ['PORT', { DATABASE_URL: SQLITE, PORT: '70000' }],
    ['LOG_LEVEL', { DATABASE_URL: SQLITE, LOG_LEVEL: 'hunter2' }],
  ])('names %s when it is wrong, without showing the value: %o', (name, env) => {
    const load = (): unknown => loadConfig(env)
    expect(load).toThrow(InvalidConfigError)
    expect(load).toThrow(name)
    expect(load).not.toThrow('hunter2')
  })
})
