import type { FastifyInstance } from 'fastify'

export const SHUTDOWN_DEADLINE_MS = 9000

/** The parts of `process` this needs, so a test can stand in for it. */
export interface Host {
  on: (event: string, listener: (value: unknown) => void) => unknown
  exit: (code: number) => void
}

/**
 * On a stop signal or a fatal error: stop taking requests, let current ones finish, run the app's close hooks, then exit.
 * Exits anyway at the deadline.
 */
export function stopOnSignal(app: FastifyInstance, host: Host = process): void {
  let stopping = false
  // Otherwise a caller that keeps its connection open would hold up the stop until the deadline.
  app.addHook('onSend', (_request, reply, payload, done) => {
    if (stopping) reply.header('connection', 'close')
    done(null, payload)
  })
  const stop = async (exitCode: number): Promise<void> => {
    if (stopping) return
    stopping = true
    setTimeout(() => {
      app.log.error('stopped before every request finished')
      host.exit(1)
    }, SHUTDOWN_DEADLINE_MS).unref()
    try {
      await app.close()
    } catch (error) {
      app.log.error({ err: error }, 'error while stopping')
      exitCode = 1
    }
    host.exit(exitCode)
  }
  for (const signal of ['SIGTERM', 'SIGINT'] as const) host.on(signal, () => void stop(0))
  for (const event of ['unhandledRejection', 'uncaughtException'] as const) {
    host.on(event, (error) => {
      app.log.fatal({ err: error }, event)
      void stop(1)
    })
  }
}
