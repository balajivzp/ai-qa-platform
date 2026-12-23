import { connect, createServer, type Server, type Socket } from 'node:net'

import type { FastifyInstance } from 'fastify'
import { describe, expect, it, onTestFinished } from 'vitest'

import { buildApp } from '../../app.js'
import type { Database } from './database.js'
import { checkDatabase, migrateDatabase } from './index.js'
import { KINDS, newDatabase, newDatabaseConfig, openForTest } from './testing/test-database.js'

function appFor(database: Database): FastifyInstance {
  const app = buildApp({ logLevel: 'silent', checkReady: () => checkDatabase(database) })
  onTestFinished(() => app.close())
  return app
}

async function status(app: FastifyInstance, url: string): Promise<number> {
  const started = performance.now()
  const response = await app.inject(url)
  expect(performance.now() - started).toBeLessThan(2000)
  return response.statusCode
}

describe.each(KINDS)('health on %s', (kind) => {
  it('is not ready until the migrations are applied', async () => {
    const database = await newDatabase(kind)
    const app = appFor(database)
    const waiting = await app.inject('/readyz')
    expect(waiting.statusCode).toBe(503)
    expect(waiting.headers['content-type']).toBe('application/problem+json')
    expect(waiting.body).not.toContain('migrat')
    await migrateDatabase(database)
    expect(await status(app, '/readyz')).toBe(200)
  })

  it('stays alive but not ready when the database is gone', async () => {
    const database = await newDatabase(kind)
    await migrateDatabase(database)
    const app = appFor(database)
    await database.close()
    expect(await status(app, '/healthz')).toBe(200)
    expect(await status(app, '/readyz')).toBe(503)
  })
})

/** Stands between the app and PostgreSQL, so a test can cut or freeze the connection without touching the server. */
class Cable {
  readonly #sockets = new Set<Socket>()
  #server: Server | undefined
  #port = 0
  frozen = false

  async connect(): Promise<number> {
    const server = createServer((client) => {
      const upstream = connect(54329, '127.0.0.1')
      for (const [from, to] of [
        [client, upstream],
        [upstream, client],
      ] as const) {
        this.#sockets.add(from)
        from.on('data', (data) => {
          if (!this.frozen) to.write(data)
        })
        from.on('error', () => undefined)
        from.on('close', () => to.destroy())
      }
    })
    this.#server = server
    await new Promise<void>((resolve) => server.listen(this.#port, '127.0.0.1', resolve))
    const address = server.address()
    this.#port = typeof address === 'object' && address !== null ? address.port : 0
    return this.#port
  }

  async cut(): Promise<void> {
    const closed = new Promise((resolve) => this.#server?.close(resolve))
    for (const socket of this.#sockets) socket.destroy()
    this.#sockets.clear()
    await closed
  }
}

describe('a PostgreSQL outage', () => {
  it('makes the API not ready within 2 seconds, and it recovers without a restart', async () => {
    const config = await newDatabaseConfig('postgres')
    if (config.kind !== 'postgres') throw new Error('expected PostgreSQL')
    const cable = new Cable()
    onTestFinished(() => cable.cut())
    const url = new URL(config.url)
    url.port = String(await cable.connect())
    const database = openForTest({ kind: 'postgres', url: url.href })
    await migrateDatabase(database)
    const app = appFor(database)
    expect(await status(app, '/readyz')).toBe(200)

    await cable.cut()
    expect(await status(app, '/readyz')).toBe(503)
    expect(await status(app, '/healthz')).toBe(200)

    await cable.connect()
    expect(await status(app, '/readyz')).toBe(200)

    cable.frozen = true
    expect(await status(app, '/readyz')).toBe(503)
    await cable.cut() // cuts a query that is still running, which must not stop the process
    expect(await status(app, '/healthz')).toBe(200)
  })
})
