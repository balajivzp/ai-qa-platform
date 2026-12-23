import { expect, it } from 'vitest'

import { buildApp } from '../src/app.js'

// To update the file after changing a route: npm run openapi
it('openapi.json matches the code', async () => {
  const app = buildApp({ logLevel: 'silent', checkReady: () => Promise.resolve() })
  await app.ready()
  const document = `${JSON.stringify(app.swagger(), null, 2)}\n`
  await app.close()
  await expect(document).toMatchFileSnapshot('../openapi.json')
})
