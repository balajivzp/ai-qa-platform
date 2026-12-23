import type { FastifyInstance } from 'fastify'
import { afterEach, describe, expect, it } from 'vitest'
import { z } from 'zod'

import { buildApp } from './app.js'

const SECRET = 'made-up-secret'
let app: FastifyInstance | undefined
let lines: string[] = []

function start(): FastifyInstance {
  lines = []
  app = buildApp({
    logLevel: 'trace',
    checkReady: () => Promise.resolve(),
    logStream: { write: (line) => void lines.push(line) },
  })
  app.post(
    '/test/items/:id',
    {
      schema: {
        params: z.object({ id: z.uuid() }),
        body: z.strictObject({ name: z.string().max(10), size: z.int() }),
      },
    },
    () => ({}),
  )
  app.get('/test/broken', () => {
    throw new Error(`select * from users where password = '${SECRET}'`)
  })
  return app
}

const VALID_ID = '0193f0c0-0000-7000-8000-000000000000'

afterEach(async () => {
  await app?.close()
})

describe('error replies', () => {
  it('describes an unknown route', async () => {
    const response = await start().inject('/nowhere')
    expect(response.statusCode).toBe(404)
    expect(response.headers['content-type']).toBe('application/problem+json')
    expect(response.json()).toMatchObject({
      type: 'about:blank',
      title: 'Not Found',
      status: 404,
      traceId: response.headers['x-request-id'],
    })
  })

  it('lists every invalid field, including unknown ones', async () => {
    const response = await start().inject({
      method: 'POST',
      url: `/test/items/${VALID_ID}`,
      payload: { name: 'far too long a name', size: 'big', admin: true },
    })
    expect(response.statusCode).toBe(422)
    const { errors } = response.json<{ errors: { pointer: string }[] }>()
    expect(errors.map((error) => error.pointer).sort()).toEqual(['#', '#/name', '#/size'])
  })

  it('names an invalid value in the address', async () => {
    const response = await start().inject({
      method: 'POST',
      url: '/test/items/7',
      payload: { name: 'a', size: 1 },
    })
    expect(response.statusCode).toBe(422)
    expect(response.json()).toMatchObject({ errors: [{ parameter: 'id' }] })
  })

  it.each([
    ['broken JSON', '{', 400],
    ['a body over 1 MB', JSON.stringify({ name: 'x'.repeat(1024 * 1024) }), 413],
  ])('refuses %s', async (_case, payload, status) => {
    const response = await start().inject({
      method: 'POST',
      url: `/test/items/${VALID_ID}`,
      headers: { 'content-type': 'application/json' },
      payload,
    })
    expect(response.statusCode).toBe(status)
    expect(response.json()).toMatchObject({ status, traceId: response.headers['x-request-id'] })
  })

  it('uses the same format for an address that cannot be decoded', async () => {
    const response = await start().inject('/%zz')
    expect(response.statusCode).toBe(400)
    expect(response.headers['content-type']).toBe('application/problem+json')
  })

  it('hides the details of an unexpected error and logs them under the same id', async () => {
    const response = await start().inject('/test/broken')
    expect(response.statusCode).toBe(500)
    expect(response.json()).toEqual({
      type: 'about:blank',
      title: 'Internal Server Error',
      status: 500,
      traceId: response.headers['x-request-id'],
    })
    const logged = lines.find((line) => line.includes('request failed'))
    expect(logged).toContain(String(response.headers['x-request-id']))
    expect(logged).toContain('select * from users')
  })
})

describe('request ids and logs', () => {
  it('keeps a plain id from the caller and replaces any other', async () => {
    const api = start()
    const kept = await api.inject({ url: '/healthz', headers: { 'x-request-id': 'caller-1234' } })
    expect(kept.headers['x-request-id']).toBe('caller-1234')
    const replaced = await api.inject({ url: '/healthz', headers: { 'x-request-id': 'a b"}' } })
    expect(replaced.headers['x-request-id']).toMatch(/^[\da-f-]{36}$/)
  })

  it('never logs the query string, headers or body', async () => {
    await start().inject({
      method: 'POST',
      url: `/test/items/${VALID_ID}?token=${SECRET}`,
      headers: { authorization: `Bearer ${SECRET}`, cookie: `session=${SECRET}` },
      payload: { name: SECRET, size: 'x' },
    })
    expect(lines.length).toBeGreaterThan(0)
    expect(lines.join('')).not.toContain(SECRET)
  })
})
