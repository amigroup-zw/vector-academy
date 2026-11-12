// src/data/lessonContent.ts
// Structured lesson content documents, loaded from content/lessons/.
//
// Content lives in data files so that subject experts can contribute lessons
// without editing presentation or application code. Documents are validated
// against schemas/content.ts at load time.

import { LessonContentDocumentSchema, type LessonContentDocument } from "../../schemas/content";
import irradianceJson from "../../content/lessons/solar-irradiance-and-insolation.json";
import conversionJson from "../../content/lessons/pv-photovoltaic-conversion.json";
import stringSizingJson from "../../content/lessons/pv-string-sizing.json";
import arrayFaultsJson from "../../content/lessons/pv-array-faults.json";

const documents: unknown[] = [irradianceJson, conversionJson, stringSizingJson, arrayFaultsJson];

export const lessonDocuments: LessonContentDocument[] = documents.map((d) =>
  LessonContentDocumentSchema.parse(d) as LessonContentDocument,
);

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
