import { afterEach, describe, expect, it, vi } from 'vitest'

describe('config', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })
  it('defaults the port to 3000', async () => {
    vi.stubEnv('PORT', '')
    delete process.env['PORT']
    const { config } = await import('./config.js')
    expect(config.port).toBe(3000)
  })
  it('reads PORT from the environment', async () => {
    vi.stubEnv('PORT', '4100')
    const { config } = await import('./config.js')
    expect(config.port).toBe(4100)
  })
})
