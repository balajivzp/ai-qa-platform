import '@testing-library/jest-dom/vitest'

import { cleanup } from '@testing-library/react'
import { afterAll, afterEach, beforeAll } from 'vitest'

import { server } from './server'

// REACT 21.4: any request without a handler errors instead of reaching the real network.
// MSW 3 renamed `onUnhandledRequest` to `onUnhandledFrame` (MSW 2 spelling: `onUnhandledRequest: 'error'`).
beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' })
})
afterEach(() => {
  cleanup()
  server.resetHandlers()
})
afterAll(() => {
  server.close()
})
