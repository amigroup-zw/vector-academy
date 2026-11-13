/**
 * Legacy ID migration utilities.
 * 
 * When the Phase 2 pilot course was published, lesson and competency identifiers
 * were made globally unique and replaced with canonical VECTOR framework identifiers.
 * These functions map old identifiers to new ones during data migration.
 */

/** Map a legacy lesson identifier to the canonical form. */
export function migrateLessonId(id: string): string {
  // Direct mapping for known legacy IDs
  switch (id) {
    case "l1": return "ef-l1";
    case "l2": return "ef-l2";
    case "l5": return "ef-l5";
    case "pv-pilot-l6": return "pv-pilot-l5";
    default:
      // IDs already in canonical form or unknown legacy IDs pass straight through
      return id;
  }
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