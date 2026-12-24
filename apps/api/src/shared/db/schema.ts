/** Tables the application can query. A migration that adds a table adds it here in the same change. */
export interface Schema {
  migration_checksums: { name: string; checksum: string }
}
