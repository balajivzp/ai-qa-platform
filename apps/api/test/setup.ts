// NODE 17.5: deterministic tests. Per-test reset belongs in beforeEach, not in hoping afterEach ran.
import { beforeEach, vi } from 'vitest'

beforeEach(() => {
  vi.useRealTimers() // a test that needs fake timers opts in explicitly
})
