import { buildApp } from './app.js'
import { InvalidConfigError, loadConfig } from './config.js'
import { checkDatabase, DatabaseError, openDatabase } from './shared/db/index.js'
import { stopOnSignal } from './shutdown.js'

/** There is no sign-in yet, so the API is only reachable from its own machine. */
const HOST = '127.0.0.1'

async function start(): Promise<void> {
  const config = loadConfig()
  const database = openDatabase(config.database, (error) => {
    app.log.warn({ err: error }, 'database connection lost')
  })
  const app = buildApp({ logLevel: config.logLevel, checkReady: () => checkDatabase(database) })
  app.addHook('onClose', () => database.close())
  stopOnSignal(app)
  await app.listen({ host: HOST, port: config.port })
}

try {
  await start()
} catch (error) {
  // The logger may not exist yet. Our own messages are safe to print.
  const known = error instanceof InvalidConfigError || error instanceof DatabaseError
  process.stderr.write(`${known ? error.message : String(error)}\n`)
  process.exit(1)
}
