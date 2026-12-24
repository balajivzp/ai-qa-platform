import { jsonSchemaTransform } from '@fastify/type-provider-zod'

import { PROBLEM_MEDIA_TYPE } from './problem.js'

type Transform = typeof jsonSchemaTransform

/** Documents every error reply under the problem media type, which the Zod plugin can't express. */
export const describeRoute: Transform = (input) => {
  const { schema, url } = jsonSchemaTransform(input)
  const replies = schema.response as Record<string, { description?: string }> | undefined
  if (replies === undefined) return { schema, url }
  const response = Object.fromEntries(
    Object.entries(replies).map(([status, { description, ...body }]) =>
      Number(status) >= 400
        ? [status, { description, content: { [PROBLEM_MEDIA_TYPE]: { schema: body } } }]
        : [status, { description, ...body }],
    ),
  )
  return { schema: { ...schema, response }, url }
}
