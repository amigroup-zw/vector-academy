// src/data/lessonContent.ts
// Structured lesson content register.
//
// Documents are discovered from content/lessons/*.json with an eager glob, so a
// subject expert can add a file and have it appear in the platform without
// editing application code. Every document is validated against
// schemas/content.ts at load time.
//
// A document that does not meet the schema is NOT rendered: it is quarantined
// and reported (console + Content Studio quality panel) so that a single
// work-in-progress file cannot take the platform down, and so the author can
// see exactly what is wrong with it. Run `npm run content:validate` to check
// the whole content set and fail on any invalid document.

import { LessonContentDocumentSchema, type LessonContentDocument } from "../../schemas/content";

const modules = import.meta.glob("../../content/lessons/*.json", {
  eager: true,
  import: "default",
}) as Record<string, unknown>;

/** A document that failed schema validation, with the reasons why. */
export interface InvalidLessonDocument {
  /** Source path relative to the project root. */
  path: string;
  id: string | null;
  title: string | null;
  issues: string[];
}

const invalid: InvalidLessonDocument[] = [];
const valid: LessonContentDocument[] = [];

for (const [path, raw] of Object.entries(modules)) {
  const parsed = LessonContentDocumentSchema.safeParse(raw);
  if (!parsed.success) {
    const meta = (raw ?? {}) as { id?: unknown; title?: unknown };
    invalid.push({
      path: path.replace(/^.*content\/lessons\//, "content/lessons/"),
      id: typeof meta.id === "string" ? meta.id : null,
      title: typeof meta.title === "string" ? meta.title : null,
      issues: parsed.error.issues.map((i) => `${i.path.join(".") || "document"} ${i.message}`),
    });
    continue;
  }
  valid.push(parsed.data as LessonContentDocument);
}

if (invalid.length) {
  console.error(
    `Vector content: ${invalid.length} lesson document(s) did not meet the content schema and were quarantined:\n` +
      invalid.map((d) => `  ${d.path} — ${d.issues.join("; ")}`).join("\n"),
  );
}

/** Documents that meet the content schema and are published. */
export const lessonDocuments: LessonContentDocument[] = valid.sort((a, b) => a.id.localeCompare(b.id));

/** Documents that failed validation. They are never rendered. */
export const invalidLessonDocuments: InvalidLessonDocument[] = invalid;

const byId = new Map(lessonDocuments.map((d) => [d.id, d]));

export function lessonDocument(id: string): LessonContentDocument | null {
  return byId.get(id) ?? null;
}

/** Objective ids demonstrated by each assessment block in a document. */
export function assessedObjectives(doc: LessonContentDocument): string[] {
  const ids = new Set<string>();
  for (const block of doc.blocks) {
    if (block.type === "questionSet") {
      for (const q of block.questions) for (const a of q.assesses) ids.add(a);
    } else if (block.type === "openResponse") {
      for (const a of block.assesses) ids.add(a);
    } else if (block.type === "scenario") {
      for (const t of block.tasks) for (const a of t.assesses) ids.add(a);
    }
  }
  return [...ids];
}

/** Objective ids that are declared but never assessed. */
export function unassessedObjectives(doc: LessonContentDocument): string[] {
  const assessed = new Set(assessedObjectives(doc));
  return doc.objectives.map((o) => o.id).filter((id) => !assessed.has(id));
}

/** Documents that still need subject-matter review. */
export function documentsRequiringReview(): LessonContentDocument[] {
  return lessonDocuments.filter((d) => d.provenance.requiresReview || d.review.status !== "approved");
}
