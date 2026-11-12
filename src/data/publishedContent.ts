// src/data/publishedContent.ts
// Resolves the document a learner should see.
//
// A lesson document ships with the application (content/lessons/*.json). A
// subject-matter reviewer can also approve a local revision in the Content
// Studio; that revision is stored in IndexedDB and becomes the version the
// learner sees on this device.
//
// Rule: only an APPROVED revision replaces published content. A draft, a
// submitted revision or one with changes requested is invisible to learners.

import { LessonContentDocumentSchema, type LessonContentDocument } from "../../schemas/content";
import { lessonDocument } from "./lessonContent";
import { courses } from "./program";
import { getDraft } from "../storage";

/**
 * The documents that make up the published programme: the lessons reachable
 * from a registered course. Documents that are not referenced by any course
 * are staged content — they are loaded and reviewable in the Content Studio,
 * but they are not published to learners, so the published-content quality
 * bar does not apply to them yet.
 */
export function publishedDocumentIds(): Set<string> {
  const ids = new Set<string>();
  for (const course of courses) {
    for (const module of course.modules) {
      for (const lesson of module.lessons) {
        if (lesson.contentRef) ids.add(lesson.contentRef);
      }
    }
  }
  return ids;
}

export type DocumentSource = "published" | "approved-revision";

export interface ResolvedDocument {
  doc: LessonContentDocument;
  source: DocumentSource;
  version?: number;
  approvedBy?: string;
  approvedAt?: string;
}

export async function resolveLessonDocument(id: string): Promise<ResolvedDocument | null> {
  const published = lessonDocument(id);
  if (!published) return null;
  try {
    const draft = await getDraft(id);
    if (draft && draft.status === "approved" && draft.document) {
      const parsed = LessonContentDocumentSchema.safeParse(draft.document);
      if (parsed.success) {
        return {
          doc: parsed.data as LessonContentDocument,
          source: "approved-revision",
          version: draft.version,
          approvedBy: draft.approvedBy,
          approvedAt: draft.approvedAt,
        };
      }
    }
  } catch {
    // Storage unavailable (private mode, disabled IndexedDB): fall back to the
    // published document rather than failing the lesson.
  }
  return { doc: published, source: "published" };
}
