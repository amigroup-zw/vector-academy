#!/usr/bin/env node
// build/enrich-legacy-content.mjs
//
// Enriches migrated lesson documents with curated engineering content banks.
//
// The migration step (build/migrate-legacy-content.mjs) converts legacy lesson
// prose into a structured document. This step attaches the authored material
// that a prose conversion cannot derive: terminology with units, equations with
// assumptions, worked examples with unit checks, misconceptions, practical
// activities, hints and misconception feedback for existing questions, and a
// classified technical integrity record.
//
// Banks live in content/enrichment/<courseId>.json and are authored by a
// subject-matter reviewer. The tool is deterministic and idempotent: running it
// twice produces identical documents.
//
// Documents are never marked as reviewed by this tool. Enrichment improves the
// structure and the technical content; the reviewer still signs off.
//
// Usage:  node build/enrich-legacy-content.mjs [--dry-run] [--course <id>]

import { readdir, readFile, writeFile } from "node:fs/promises";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const lessonsDir = path.join(root, "content", "lessons");
const banksDir = path.join(root, "content", "enrichment");
const dryRun = process.argv.includes("--dry-run");
const courseFilterIndex = process.argv.indexOf("--course");
const courseFilter = courseFilterIndex >= 0 ? process.argv[courseFilterIndex + 1] : null;

function readFileSyncSafe(file, encoding) {
  return readFileSync(file, encoding);
}

async function main() {
  if (!existsSync(banksDir)) {
    console.error("No content/enrichment directory found.");
    process.exit(1);
  }
  const bankFiles = (await readdir(banksDir)).filter((f) => f.endsWith(".json") && f !== "feedback.json");
  const feedbackPath = path.join(banksDir, "feedback.json");
  const feedbackBanks = existsSync(feedbackPath)
    ? JSON.parse(await readFile(feedbackPath, "utf8"))
    : {};
  const lessonFiles = (await readdir(lessonsDir)).filter((f) => f.endsWith(".json"));

  // Every course is processed, whether it has a full bank, feedback only, or both.
  const courseIds = new Set([
    ...bankFiles.map((f) => JSON.parse(readFileSyncSafe(path.join(banksDir, f), "utf8")).courseId),
    ...Object.keys(feedbackBanks),
  ]);

  let enriched = 0;
  let skipped = 0;

  for (const courseId of courseIds) {
    const bankFile = bankFiles.find((f) => JSON.parse(readFileSyncSafe(path.join(banksDir, f), "utf8")).courseId === courseId);
    const bank = bankFile ? JSON.parse(await readFile(path.join(banksDir, bankFile), "utf8")) : { courseId, lessons: {} };
    if (courseFilter && bank.courseId !== courseFilter) continue;

    for (const lessonFile of lessonFiles) {
      const lessonPath = path.join(lessonsDir, lessonFile);
      const doc = JSON.parse(await readFile(lessonPath, "utf8"));
      if (doc.courseId !== bank.courseId) continue;
      if (doc.provenance?.origin !== "migrated") continue;
      // Do not overwrite lessons that have been rebuilt under the correction workflow.
      if (doc.provenance?.correctionWorkflow === true) continue;

      const entry =
        bank.lessons?.[doc.id] ??
        bank.lessons?.[doc.provenance?.sourceLessonId] ??
        bank.lessons?.[String(doc.id).split("-").slice(-2).join("-")] ??
        null;
      const feedbackBank = feedbackBanks[bank.courseId] ?? {};
      const feedbackEntry =
        feedbackBank[doc.id] ??
        feedbackBank[doc.provenance?.sourceLessonId] ??
        feedbackBank[String(doc.id).split("-").slice(-2).join("-")] ??
        {};
      const feedbackCount = Object.keys(feedbackEntry).length;
      if (!entry && feedbackCount === 0) {
        skipped++;
        continue;
      }

      const blocks = doc.blocks.filter((b) => !b.id.startsWith(`${doc.id}-x`));
      let n = 1;
      const nextId = () => `${doc.id}-x${String(n++).padStart(2, "0")}`;

      if (entry?.terminology?.length) {
        blocks.push({ id: nextId(), type: "terminology", heading: "Terminology, symbols and units", terms: entry.terminology });
      }
      if (entry?.equation) {
        blocks.push({ id: nextId(), type: "equation", ...entry.equation });
      }
      if (entry?.workedExample) {
        blocks.push({ id: nextId(), type: "workedExample", heading: entry.workedExample.heading ?? "Worked example", ...entry.workedExample });
      }
      if (entry?.misconceptions?.length) {
        blocks.push({ id: nextId(), type: "misconceptions", heading: "Common misconceptions", items: entry.misconceptions });
      }
      if (entry?.practical) {
        blocks.push({ id: nextId(), type: "practical", heading: "Practical activity", ...entry.practical });
      }

      // Attach hints / misconception feedback to existing knowledge questions.
      for (const block of blocks) {
        if (block.type !== "questionSet") continue;
        for (const q of block.questions) {
          const extra = entry?.questionFeedback?.[q.id] ?? feedbackEntry[q.id];
          if (!extra) continue;
          if (extra.hints?.length) q.hints = extra.hints;
          if (extra.misconceptions) q.misconceptions = extra.misconceptions;
        }
      }

      doc.blocks = blocks;
      if (entry?.integrity) {
        doc.integrity = {
          establishedPrinciples: entry.integrity.establishedPrinciples ?? [],
          educationalModels: entry.integrity.educationalModels ?? [],
          illustrativeData: entry.integrity.illustrativeData ?? [],
          manufacturerData: entry.integrity.manufacturerData ?? [],
          engineeringRequirements: entry.integrity.engineeringRequirements ?? [],
        };
      }
      // Idempotent: replace (not append) the note so repeated runs do not
      // accumulate duplicate migration/enrichment notices.
      doc.provenance = {
        ...doc.provenance,
        note:
          "Mechanically migrated from the legacy lesson body. Enriched from the curated course content bank (terminology, equations, worked example, misconceptions, practical activity, question feedback and a classified integrity record). Subject-matter review is still required before publication.",
        enriched: true,
      };

      if (!dryRun) {
        await writeFile(lessonPath, `${JSON.stringify(doc, null, 2)}\n`, "utf8");
      }
      enriched++;
    }
  }

  console.log(`${dryRun ? "[dry-run] " : ""}enriched ${enriched} document(s); ${skipped} had no bank entry.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
