import swagger from '@fastify/swagger'
import { serializerCompiler, validatorCompiler } from '@fastify/type-provider-zod'
import Fastify, { type FastifyInstance } from 'fastify'

import type { Config } from './config.js'
import { healthRoutes } from './features/health/index.js'
import { handleError, registerErrorHandling } from './shared/http/error-handler.js'
import { describeRoute } from './shared/http/openapi.js'
import { requestId } from './shared/http/request-id.js'

export interface AppOptions {
  logLevel: Config['logLevel']
  /** Resolves when the API can serve requests; rejects with the reason when it can't. */
  checkReady: () => Promise<void>
  /** Where log lines go; standard output by default. */
  logStream?: { write: (line: string) => void }
}

/** Builds the app and does not listen (NODE 3.1). */
export function buildApp(options: AppOptions): FastifyInstance {
  const app = Fastify({
    logger: {
      level: options.logLevel,
      // Only the method and path: a query string, header or body can hold private data (NODE 11.4).
      serializers: {
        req: (request: { method: string; url: string }) => ({
          method: request.method,
          path: request.url.split('?', 1)[0],
        }),
      },
      ...(options.logStream === undefined ? {} : { stream: options.logStream }),
    },
    genReqId: requestId,
    bodyLimit: 1024 * 1024,
    requestTimeout: 30_000,
    // Errors raised before routing, such as a broken address, use the same format.
    frameworkErrors: (error, request, reply) => {
      handleError(error, request, reply)
    },
  })
  app.setValidatorCompiler(validatorCompiler)
  app.setSerializerCompiler(serializerCompiler)
  registerErrorHandling(app)
  app.addHook('onRequest', (request, reply, done) => {
    reply.header('x-request-id', request.id)
    done()
  })
  void app.register(swagger, {
    openapi: { openapi: '3.1.0', info: { title: 'AI QA Platform API', version: '0.0.0' } },
    transform: describeRoute,
  })
  void app.register(healthRoutes, { checkReady: options.checkReady })
  return app
}
