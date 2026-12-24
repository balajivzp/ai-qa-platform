import type { Migration } from '../migrator.js'

/**
 * Remembers what each applied migration contained, so an edited one is noticed.
 * Forward-only: undoing it would remove that protection from every later migration.
 */
export const migrationChecksums: Migration = {
  name: '0001-migration-checksums',
  statements: ({ schema, columns }) => [
    schema
      .createTable('migration_checksums')
      .addColumn('name', ...columns.text('name', 200))
      .addColumn('checksum', ...columns.text('checksum', 64))
      .addPrimaryKeyConstraint('migration_checksums_pk', ['name']),
  ],
}
