import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify'

import { type Problem, PROBLEM_MEDIA_TYPE, toProblem } from './problem.js'

function send(reply: FastifyReply, problem: Problem): FastifyReply {
  // A buffer is sent as it is; Fastify would add a charset to a string, which API.md 2.1 doesn't allow.
  return reply
    .status(problem.status)
    .type(PROBLEM_MEDIA_TYPE)
    .send(Buffer.from(JSON.stringify(problem)))
}

export function handleError(
  error: unknown,
  request: FastifyRequest,
  reply: FastifyReply,
): FastifyReply {
  const problem = toProblem(error, request.id)
  if (problem.status >= 500) request.log.error({ err: error }, 'request failed')
  else request.log.info({ status: problem.status }, 'request refused')
  return send(reply, problem)
}

export function registerErrorHandling(app: FastifyInstance): void {
  app.setErrorHandler(handleError)
  app.setNotFoundHandler((request, reply) =>
    send(reply, toProblem(Object.assign(new Error('no route'), { statusCode: 404 }), request.id)),
  )
}
