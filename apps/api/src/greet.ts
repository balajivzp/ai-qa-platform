/** Builds a greeting; an empty name is refused. */
export function greet(name: string): string {
  const trimmed = name.trim()
  if (trimmed === '') throw new Error('name is required')
  return `Hello, ${trimmed}`
}
