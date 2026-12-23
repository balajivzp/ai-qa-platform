// The real app and shutdown code, plus one slow route, which the real server doesn't have.
import { setTimeout as sleep } from 'node:timers/promises'

import { buildApp } from '../../dist-test/app.js'
import { stopOnSignal } from '../../dist-test/shutdown.js'

const app = buildApp({ logLevel: 'info', checkReady: () => Promise.resolve() })
app.get('/slow', async () => {
  app.log.info('slow request started')
  await sleep(1000)
  return { done: true }
})
app.addHook('onClose', (_app, done) => {
  app.log.info('database closed')
  done()
})
stopOnSignal(app)
await app.listen({ host: '127.0.0.1', port: 0 })
