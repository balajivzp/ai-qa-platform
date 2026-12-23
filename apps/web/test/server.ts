import { http, HttpResponse } from 'msw/http'
import { setupServer } from 'msw/node'

// MSW 3 imports handlers from 'msw/http' (MSW 2: `from 'msw'`).
// REACT 21.4: default answers for the network; a single test overrides one with server.use(...).
// Node's fetch needs absolute URLs: point the app's API base URL at http://localhost in tests.
export const server = setupServer(
  http.get('http://localhost/api/health', () => HttpResponse.json({ ok: true })),
)
