import { readFile } from 'node:fs/promises'
import path from 'node:path'

import { expect, it } from 'vitest'

const root = path.resolve(import.meta.dirname, '../../..')

async function image(file: string): Promise<string | undefined> {
  // eslint-disable-next-line security/detect-non-literal-fs-filename -- fixed paths inside the repository
  const text = await readFile(path.join(root, file), 'utf8')
  return /image: (postgres:\S+@sha256:\S+)/.exec(text)?.[1]
}

it('tests use the same PostgreSQL image locally and in CI', async () => {
  const local = await image('compose.yaml')
  expect(local).toBeDefined()
  expect(await image('.github/workflows/ci.yml')).toBe(local)
})
