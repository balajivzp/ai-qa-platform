import type { FastifyPluginCallbackZod } from '@fastify/type-provider-zod'
import { z } from 'zod'

import { UnavailableError } from '../../shared/errors.js'
import { problemSchema } from '../../shared/http/problem.js'

/** Below the 2 seconds the spec allows, so the reply itself still fits. */
const READY_TIMEOUT_MS = 1500

async function withTimeout(work: Promise<void>, ms: number): Promise<void> {
  let timer: NodeJS.Timeout | undefined
  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      reject(new Error(`no answer within ${String(ms)} ms`))
    }, ms)
  })
  try {
    await Promise.race([work, timeout])
  } finally {
    clearTimeout(timer)
  }
}

export const healthRoutes: FastifyPluginCallbackZod<{ checkReady: () => Promise<void> }> = (
  app,
  { checkReady },
  done,
) => {
  app.get(
    '/healthz',
    {
      schema: {
        summary: 'Is the process running? Checks nothing else.',
        response: { 200: z.object({ status: z.literal('ok') }).describe('Running') },
      },
    },
    () => ({ status: 'ok' as const }),
  )

  app.get(
    '/readyz',
    {
      schema: {
        summary: 'Can the API serve requests? Checks the database and its migrations.',
        response: {
          200: z.object({ status: z.literal('ready') }).describe('Ready'),
          503: problemSchema.describe('The database is unreachable or needs an update'),
        },
      },
    },
    async () => {
      try {
        await withTimeout(checkReady(), READY_TIMEOUT_MS)
      } catch (error) {
        throw new UnavailableError('not ready', { cause: error })
      }
      return { status: 'ready' as const }
    },
  )
  done()
}
