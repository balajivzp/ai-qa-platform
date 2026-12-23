import { networkInterfaces } from 'node:os'

import { describe, expect, it, vi } from 'vitest'

import { newDatabaseConfig, toEnv } from '../src/shared/db/testing/test-database.js'
import { type Command, run } from './support/run.js'

async function addressOf(server: Command): Promise<string> {
  return vi.waitFor(
    () => {
      const found = /http:\/\/[\d.]+:\d+/.exec(server.output())?.[0]
      if (found === undefined) throw new Error(`not listening yet: ${server.output()}`)
      return found
    },
    { timeout: 5000, interval: 20 },
  )
}

describe('the server', () => {
  it('listens on this machine only, and stops on SIGTERM', async () => {
    const env = { ...toEnv(await newDatabaseConfig('sqlite')), PORT: '0' }
    const server = run('dist-test/server.js', env)
    const address = await addressOf(server)
    expect(address).toMatch(/^http:\/\/127\.0\.0\.1:/)
    expect((await fetch(`${address}/healthz`)).status).toBe(200)

    const outside = Object.values(networkInterfaces())
      .flat()
      .find((found) => found?.family === 'IPv4' && !found.internal)
    if (outside !== undefined) {
      const elsewhere = address.replace('127.0.0.1', outside.address)
      await expect(fetch(`${elsewhere}/healthz`)).rejects.toThrow()
    }
    server.child.kill('SIGTERM')
    expect(await server.exit).toBe(0)
  })

  it.each([
    ['a missing setting', {}, 'DATABASE_URL'],
    ['a bad setting', { DATABASE_URL: 'hunter2' }, 'DATABASE_URL'],
    ['a missing SQLite file', { DATABASE_URL: 'sqlite:/no/such/folder/x.sqlite' }, 'not exist'],
  ])('refuses to start with %s', async (_case, env, message) => {
    const server = run('dist-test/server.js', env)
    expect(await server.exit).toBe(1)
    expect(server.output()).toContain(message)
    expect(server.output()).not.toContain('hunter2')
  })

  it('finishes current requests before it stops', async () => {
    const server = run('test/support/slow-server.mjs', {})
    const address = await addressOf(server)
    const response = fetch(`${address}/slow`)
    await vi.waitFor(() => {
      expect(server.output()).toContain('slow request started')
    })
    const started = performance.now()
    server.child.kill('SIGTERM')
    expect(await (await response).json()).toEqual({ done: true })
    expect(await server.exit).toBe(0)
    expect(performance.now() - started).toBeLessThan(10_000)
    expect(server.output()).toContain('database closed')
  })
})
