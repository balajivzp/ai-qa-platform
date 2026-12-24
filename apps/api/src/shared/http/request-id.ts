import { randomUUID } from 'node:crypto'
import type { IncomingMessage } from 'node:http'

/** Keeps a caller's `x-request-id` when it is short and plain, so it can't forge log lines; otherwise makes one. */
export function requestId(request: Pick<IncomingMessage, 'headers'>): string {
  const incoming = request.headers['x-request-id']
  if (typeof incoming === 'string' && /^[\w-]{8,64}$/.test(incoming)) return incoming
  return randomUUID()
}
