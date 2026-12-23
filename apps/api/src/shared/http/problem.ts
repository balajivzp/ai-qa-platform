import { STATUS_CODES } from 'node:http'

import { z } from 'zod'

import { UnavailableError } from '../errors.js'

export const PROBLEM_MEDIA_TYPE = 'application/problem+json'

const fieldError = z.object({
  pointer: z.string().optional().describe('JSON Pointer to a field in the request body'),
  parameter: z.string().optional().describe('Name of a query, path or header value'),
  detail: z.string(),
})

/** RFC 9457 problem details. `type` stays about:blank until a problem needs its own address (API.md 3.2). */
export const problemSchema = z.object({
  type: z.literal('about:blank'),
  title: z.string(),
  status: z.int(),
  detail: z.string().optional(),
  traceId: z.string().describe('Id of the request, also in the server log'),
  errors: z.array(fieldError).optional(),
})
export type Problem = z.infer<typeof problemSchema>

interface HttpError {
  statusCode?: number | undefined
  validation?: { instancePath: string; message?: string | undefined }[] | undefined
  validationContext?: string | undefined
}

const CLIENT_DETAILS: Readonly<Record<number, string>> = {
  400: 'The request could not be read. Check that it is valid and that the body is valid JSON.',
  404: 'There is nothing at this address.',
  413: 'The request body is too large.',
  415: 'This content type is not supported.',
}

function problem(status: number, traceId: string, detail?: string): Problem {
  return {
    type: 'about:blank',
    title: STATUS_CODES[status] ?? 'Error',
    status,
    ...(detail === undefined ? {} : { detail }),
    traceId,
  }
}

/** Never copies an error's own message into the response, because it may hold internal details (API.md 5). */
export function toProblem(error: unknown, traceId: string): Problem {
  if (error instanceof UnavailableError) {
    return problem(503, traceId, 'The service is not ready. Try again shortly.')
  }
  const { statusCode, validation, validationContext } = (
    error instanceof Error ? error : {}
  ) as HttpError
  if (validation !== undefined) {
    const inBody = validationContext === 'body'
    const errors = validation.map(({ instancePath, message = 'Is not valid' }) => {
      const at = instancePath === '/' ? '' : instancePath
      return inBody
        ? { pointer: `#${at}`, detail: message }
        : { parameter: at.slice(1), detail: message }
    })
    return { ...problem(422, traceId, 'Some of the values sent are not valid.'), errors }
  }
  if (statusCode !== undefined && statusCode >= 400 && statusCode < 500) {
    return problem(statusCode, traceId, CLIENT_DETAILS[statusCode])
  }
  return problem(500, traceId)
}
