import type { Migration } from '../migrator.js'
import { migrationChecksums } from './0001-migration-checksums.js'

/** In the order they run. Never edit, rename, reorder or remove one that has been applied: add a new one. */
export const migrations: readonly Migration[] = [migrationChecksums]
