import path from 'node:path'

import { z } from 'zod'

export type DatabaseConfig = { kind: 'sqlite'; path: string } | { kind: 'postgres'; url: string }

/** `src/` and `dist/` sit at the same depth, so this is the project root from both. */
const projectRoot = path.resolve(import.meta.dirname, '../../..')

const DATABASE_URL_HELP =
  'use sqlite:<path to a file> or postgres://<user>:<password>@<host>:<port>/<database>'

function parseDatabaseUrl(value: string): DatabaseConfig | undefined {
  if (value.startsWith('sqlite:')) {
    const file = value.slice('sqlite:'.length)
    if (file === '' || file === ':memory:') return undefined
    return { kind: 'sqlite', path: path.resolve(projectRoot, file) }
  }
  const url = URL.parse(value)
  if (url === null || !['postgres:', 'postgresql:'].includes(url.protocol)) return undefined
  if (url.hostname === '' || url.pathname.length < 2) return undefined
  return { kind: 'postgres', url: value }
}

const schema = z.object({
  PORT: z.coerce.number('must be a number').int().min(0).max(65535).default(3000),
  LOG_LEVEL: z.enum(['silent', 'fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
  DATABASE_URL: z
    .string(`is missing: ${DATABASE_URL_HELP}`)
    .transform((value, ctx): DatabaseConfig => {
      const database = parseDatabaseUrl(value)
      if (database !== undefined) return database
      ctx.addIssue({ code: 'custom', message: `is not valid: ${DATABASE_URL_HELP}` })
      return z.NEVER
    }),
})

export interface Config {
  readonly port: number
  readonly logLevel: z.infer<typeof schema>['LOG_LEVEL']
  readonly database: DatabaseConfig
}

/** Its message names the settings and never contains their values. */
export class InvalidConfigError extends Error {
  override readonly name = 'InvalidConfigError'
}

/** The only module that reads process.env (NODE 7.1). */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const parsed = schema.safeParse(env)
  if (!parsed.success) {
    const lines = parsed.error.issues.map((issue) => `- ${issue.path.join('.')}: ${issue.message}`)
    throw new InvalidConfigError(['Invalid settings:', ...lines].join('\n'))
  }
  const { PORT, LOG_LEVEL, DATABASE_URL } = parsed.data
  return Object.freeze({ port: PORT, logLevel: LOG_LEVEL, database: DATABASE_URL })
}
