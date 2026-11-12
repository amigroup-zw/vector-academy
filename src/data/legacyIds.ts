/**
 * Legacy ID migration utilities.
 * 
 * When the Phase 2 pilot course was published, lesson and competency identifiers
 * were made globally unique and replaced with canonical VECTOR framework identifiers.
 * These functions map old identifiers to new ones during data migration.
 */

/** Map a legacy lesson identifier to the canonical form. */
export function migrateLessonId(id: string): string {
  // Match old pattern like "lesson-XX" or similar and map to new canonical ID
  // This is a passthrough for IDs already in canonical form
  return id.replace(/^legacy-/, "").replace(/^old-/, "")
}

/** Map a list of legacy lesson IDs, applying migrateLessonId to each. */
export function migrateIdList(ids: string[], mapper: (id: string) => string): string[] {
  return ids.map(mapper)
}

/** Map a legacy competency identifier to the canonical form. */
export function migrateCompetencyId(id: string): string {
  // Match old pattern and map to new canonical competency ID
  return id.replace(/^legacy-/, "").replace(/^old-/, "")
}