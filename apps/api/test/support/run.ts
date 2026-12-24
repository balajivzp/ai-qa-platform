import { type ChildProcess, spawn } from 'node:child_process'
import path from 'node:path'

import { onTestFinished } from 'vitest'

export interface Command {
  child: ChildProcess
  output: () => string
  /** Resolves with the exit code. */
  exit: Promise<number | null>
}

/** Starts a built entry point with only the given settings. */
export function run(file: string, env: Record<string, string>, args: string[] = []): Command {
  const child = spawn(
    process.execPath,
    [path.resolve(import.meta.dirname, '../..', file), ...args],
    {
      env: { PATH: process.env['PATH'], ...env },
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  )
  onTestFinished(() => void child.kill('SIGKILL'))
  let output = ''
  child.stdout.on('data', (data: Buffer) => (output += data.toString()))
  child.stderr.on('data', (data: Buffer) => (output += data.toString()))
  const exit = new Promise<number | null>((resolve) => child.on('close', resolve))
  return { child, output: () => output, exit }
}
