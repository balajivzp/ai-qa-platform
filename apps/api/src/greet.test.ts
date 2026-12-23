import { describe, expect, it } from 'vitest'

import { greet } from './greet.js'

describe('greet', () => {
  it('greets a trimmed name', () => {
    expect(greet('  Ada ')).toBe('Hello, Ada')
  })
  it('refuses an empty name', () => {
    expect(() => greet('   ')).toThrow('name is required')
  })
})
