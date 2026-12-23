import { createServer } from 'node:http'

import { config } from './config.js'
import { greet } from './greet.js'

createServer((_req, res) => {
  res.end(greet('world'))
}).listen(config.port)
