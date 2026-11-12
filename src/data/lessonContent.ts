// src/data/lessonContent.ts
// Structured lesson content register.
//
// Documents are discovered from content/lessons/*.json with an eager glob, so a
// subject expert can add a file and have it appear in the platform without
// editing application code. Every document is validated against
// schemas/content.ts at load time: an invalid document fails the build.

import { LessonContentDocumentSchema, type LessonContentDocument } from "../../schemas/content";

const modules = import.meta.glob("../../content/lessons/*.json", {
  eager: true,
  import: "default",
}) as Record<string, unknown>;

export const lessonDocuments: LessonContentDocument[] = Object.entries(modules)
  .map(([path, raw]) => {
    const parsed = LessonContentDocumentSchema.safeParse(raw);
    if (!parsed.success) {
      throw new Error(
        `Invalid lesson content document ${path}: ${parsed.error.issues
          .map((i) => `${i.path.join(".")} ${i.message}`)
          .join("; ")}`,
      );
    }
    return parsed.data as LessonContentDocument;
  })
  .sort((a, b) => a.id.localeCompare(b.id));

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
