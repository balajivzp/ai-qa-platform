import { EventEmitter } from 'node:events'

import type { FastifyInstance } from 'fastify'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { buildApp } from './app.js'
import { type Host, SHUTDOWN_DEADLINE_MS, stopOnSignal } from './shutdown.js'

let app: FastifyInstance

function start(onClose: () => Promise<void>): {
  host: EventEmitter
  exit: ReturnType<typeof vi.fn>
} {
  const exit = vi.fn<Host['exit']>()
  const host = Object.assign(new EventEmitter(), { exit })
  app = buildApp({ logLevel: 'silent', checkReady: () => Promise.resolve() })
  app.addHook('onClose', onClose)
  stopOnSignal(app, host)
  return { host, exit }
}

afterEach(() => {
  vi.useRealTimers()
})

describe('stopOnSignal', () => {
  it('closes once and exits cleanly, even when signalled twice', async () => {
    const close = vi.fn(() => Promise.resolve())
    const { host, exit } = start(close)
    host.emit('SIGTERM')
    host.emit('SIGINT')
    await vi.waitFor(() => {
      expect(exit).toHaveBeenCalledExactlyOnceWith(0)
    })
    expect(close).toHaveBeenCalledOnce()
  })

  it('exits with an error when closing fails', async () => {
    const { host, exit } = start(() => Promise.reject(new Error('cannot close')))
    host.emit('SIGTERM')
    await vi.waitFor(() => {
      expect(exit).toHaveBeenCalledExactlyOnceWith(1)
    })
  })

  it.each(['uncaughtException', 'unhandledRejection'])(
    'stops with an error on %s',
    async (event) => {
      const close = vi.fn(() => Promise.resolve())
      const { host, exit } = start(close)
      host.emit(event, new Error('unexpected'))
      await vi.waitFor(() => {
        expect(exit).toHaveBeenCalledExactlyOnceWith(1)
      })
      expect(close).toHaveBeenCalledOnce()
    },
  )

  it('gives up at the deadline when closing hangs', () => {
    vi.useFakeTimers()
    const { host, exit } = start(() => new Promise(() => undefined))
    host.emit('SIGTERM')
    vi.advanceTimersByTime(SHUTDOWN_DEADLINE_MS - 1)
    expect(exit).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(exit).toHaveBeenCalledExactlyOnceWith(1)
  })
})
