/**
 * build/sync-document-metadata.mjs
 *
 * Brings every lesson document into agreement with the programme structure.
 *
 * The gate in `build/validate-content.mjs` checks that a document and the
 * course that references it agree, that a document declares what a learner
 * needs before it, and that its references are auditable from the document
 * itself. This script applies those rules to the documents that were
 * migrated from the legacy course files and to the documents whose module
 * identifier changed when the programme was reorganised:
 *
 *   - moduleId is set to the module that actually references the document,
 *   - prerequisites name the lesson the learner should have completed first,
 *   - the document-level reference list is synchronised with the references
 *     block, so the document can be audited without parsing its blocks,
 *   - a document that has not been reviewed is flagged as requiring review.
 *
 * The script is idempotent and reports what it changed.
 *
 *   node build/sync-document-metadata.mjs
 */

import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..", "..");
const LESSONS = resolve(ROOT, "content/lessons");
const COURSES = resolve(ROOT, "content/courses");

const readJson = (p) => JSON.parse(readFileSync(p, "utf8"));
const writeJson = (p, data) => writeFileSync(p, `${JSON.stringify(data, null, 2)}\n`, "utf8");

const courses = readdirSync(COURSES)
  .filter((f) => f.endsWith(".json") && !f.endsWith(".manifest.json"))
  .map((f) => readJson(resolve(COURSES, f)));

/** lesson id -> { courseId, moduleId, docId, order } */
const lessonIndex = new Map();
for (const course of courses) {
  let order = 0;
  for (const module of course.modules) {
    for (const lesson of module.lessons) {
      lessonIndex.set(lesson.id, {
        courseId: course.id,
        moduleId: module.id,
        docId: lesson.contentRef ?? null,
        order: order++,
        title: lesson.title,
      });
    }
  }
}

let changed = 0;
const notes = [];

for (const file of readdirSync(LESSONS).filter((f) => f.endsWith(".json"))) {
  const path = resolve(LESSONS, file);
  const doc = readJson(path);
  if (!doc || !Array.isArray(doc.blocks)) continue;

  const entry = [...lessonIndex.values()].find((e) => e.docId === doc.id);
  let touched = false;

  // 1. The module identifier must be the module that references the document.
  if (entry && doc.moduleId !== entry.moduleId) {
    doc.moduleId = entry.moduleId;
    touched = true;
    notes.push(`${doc.id}: moduleId -> ${entry.moduleId}`);
  }

  // 2. Prerequisites name the lesson that comes first in the course order.
  if (entry && (!doc.prerequisites || doc.prerequisites.length === 0)) {
    const earlier = [...lessonIndex.values()]
      .filter((e) => e.courseId === entry.courseId && e.order < entry.order)
      .sort((a, b) => a.order - b.order);
    const previous = earlier[earlier.length - 1];
    doc.prerequisites = previous
      ? [`${previous.docId ?? previous.title} — ${previous.title}`]
      : ["No prior knowledge required. Read the course description before starting."];
    touched = true;
    notes.push(`${doc.id}: prerequisites -> ${doc.prerequisites[0]}`);
  }

  // 3. The document-level reference list mirrors the references block.
  const referenceBlock = doc.blocks.find((b) => b.type === "references");
  if (referenceBlock && referenceBlock.items.length) {
    const existing = new Set(doc.references.map((r) => `${r.title}|${r.identifier ?? ""}`));
    const missing = referenceBlock.items.filter(
      (r) => !existing.has(`${r.title}|${r.identifier ?? ""}`),
    );
    if (missing.length) {
      doc.references = [...doc.references, ...missing];
      touched = true;
      notes.push(`${doc.id}: +${missing.length} document-level reference(s)`);
    }
  }

  // 4. A document that has not been reviewed must be flagged as needing one.
  if (doc.review?.status !== "approved" && doc.provenance?.requiresReview === false) {
    doc.provenance.requiresReview = true;
    touched = true;
    notes.push(`${doc.id}: requiresReview -> true`);
  }

  if (touched) {
    writeJson(path, doc);
    changed += 1;
  }
}

for (const n of notes) console.log(`  ${n}`);
console.log(`\n${changed} document(s) synchronised with the programme structure.`);
