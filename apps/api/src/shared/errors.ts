/** The service can't do this right now, for example because the database is down. */
export class UnavailableError extends Error {
  override readonly name = 'UnavailableError'
}
