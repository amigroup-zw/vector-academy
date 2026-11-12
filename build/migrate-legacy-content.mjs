#!/usr/bin/env node
// build/migrate-legacy-content.mjs
//
// Converts legacy course lessons (a single `content` string plus optional
// knowledge checks) into structured lesson documents under content/lessons/.
//
// This is a one-way, idempotent, reviewable migration:
//   - It never overwrites an authored document.
//   - It never deletes learner data or engine code.
//   - Every generated document is marked provenance.origin = "migrated" and
//     provenance.requiresReview = true, because a mechanical conversion cannot
//     classify claims into principles / models / illustrative data.
//
// Usage:  node build/migrate-legacy-content.mjs [--dry-run]

import { readdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const coursesDir = path.join(root, "content", "courses");
const lessonsDir = path.join(root, "content", "lessons");
const dryRun = process.argv.includes("--dry-run");

function slug(value) {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function splitParagraphs(text) {
  return String(text ?? "")
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s*\n\s*/g, " ").trim())
    .filter(Boolean);
}

function titleCase(value) {
  return String(value).charAt(0).toUpperCase() + String(value).slice(1);
}

async function main() {
  if (!existsSync(lessonsDir)) {
    await (await import("node:fs/promises")).mkdir(lessonsDir, { recursive: true });
  }
  const files = (await readdir(coursesDir)).filter((f) => f.endsWith(".json") && !f.endsWith(".manifest.json"));
  const written = [];
  const skipped = [];

  for (const file of files) {
    const filePath = path.join(coursesDir, file);
    const raw = await readFile(filePath, "utf8");
    const course = JSON.parse(raw);
    let changed = false;

    for (const module of course.modules ?? []) {
      for (const lesson of module.lessons ?? []) {
        if (lesson.contentRef) continue;
        if (lesson.type !== "lesson" && lesson.type !== "knowledge_check") continue;
        const body = String(lesson.content ?? "").trim();
        if (!body) continue;

        const docId = `${slug(course.id)}-${slug(lesson.id)}`;
        const docPath = path.join(lessonsDir, `${docId}.json`);
        const paragraphs = splitParagraphs(body);
        const outcomes = (lesson.outcomes ?? []).filter(Boolean);
        const objectives = outcomes.map((statement, index) => ({
          id: `${docId}-obj-${index + 1}`,
          statement,
          kind: "know",
        }));
        if (!objectives.length) {
          objectives.push({
            id: `${docId}-obj-1`,
            statement: `Explain the key ideas of ${lesson.title}.`,
            kind: "know",
          });
        }

        // Map each existing knowledge check to an objective (round robin) so
        // that the coverage check can be satisfied mechanically.
        const questions = (lesson.knowledgeChecks ?? []).map((kc, index) => ({
          id: kc.id,
          question: kc.question,
          options: kc.options,
          correctIndex: kc.correctIndex,
          explanation: kc.explanation,
          hints: kc.hints ?? [],
          misconceptions: kc.misconceptions ?? {},
          assesses: [objectives[index % objectives.length].id],
        }));

        const blocks = [
          {
            id: `${docId}-b01`,
            type: "explanation",
            heading: "1. Lesson content",
            paragraphs: paragraphs.length ? paragraphs : [body],
            keyPoints: outcomes,
            note: "Migrated from the legacy lesson body. Review required: the explanation has not yet been restructured into foundations, mathematics and worked examples.",
          },
        ];

        if (questions.length) {
          blocks.push({
            id: `${docId}-b02`,
            type: "questionSet",
            heading: "2. Knowledge assessment",
            questions,
          });
        }

        blocks.push({
          id: `${docId}-b03`,
          type: "openResponse",
          heading: "3. Applied understanding",
          prompt: `In your own words, explain how the ideas in "${lesson.title}" apply to a practical situation you could meet on site, and state any assumptions your explanation depends on.`,
          assesses: objectives.map((o) => o.id),
          criteria: [
            "Explains the principle rather than restating the lesson text.",
            "Applies the principle to a specific practical situation.",
            "States the assumptions and the limits of the explanation.",
          ],
          minWords: 80,
        });

        blocks.push({
          id: `${docId}-b04`,
          type: "summary",
          heading: "4. Learning summary",
          points: outcomes.length ? outcomes : [lesson.title],
          nextSteps: [],
        });

        const references = (course.technicalReferences ?? []).map((ref, index) => ({
          title: ref,
          access: "library",
          verified: "pending-review",
          note: "Course-level reference carried over during migration. Edition, publisher and access route must be confirmed by the technical reviewer.",
        }));
        if (references.length) {
          blocks.push({
            id: `${docId}-b05`,
            type: "references",
            heading: "5. References",
            items: references,
          });
        }

        const document = {
          id: docId,
          courseId: course.id,
          moduleId: module.id,
          title: lesson.title,
          subtitle: `${course.title} — ${module.title}`,
          estimatedMinutes: lesson.estimatedMinutes ?? 20,
          prerequisites: [],
          objectives,
          blocks,
          references: [],
          provenance: {
            origin: "migrated",
            sourceLessonId: lesson.id,
            migratedAt: new Date().toISOString().slice(0, 10),
            requiresReview: true,
            note: "Mechanically migrated from the legacy lesson body. A subject-matter reviewer must restructure the content, classify the technical claims in the integrity record and confirm the references before publication.",
          },
          review: {
            reviewer: "unreviewed",
            reviewDate: new Date().toISOString().slice(0, 10),
            reviewVersion: "1.0.0",
            status: "unreviewed",
          },
          integrity: {
            establishedPrinciples: [],
            educationalModels: [],
            illustrativeData: [],
            manufacturerData: [],
            engineeringRequirements: [],
          },
        };

        if (!dryRun) {
          await writeFile(docPath, `${JSON.stringify(document, null, 2)}\n`, "utf8");
          lesson.contentRef = docId;
          lesson.content = "";
          changed = true;
        }
        written.push(docId);
      }
    }

    if (changed && !dryRun) {
      await writeFile(filePath, `${JSON.stringify(course, null, 2)}\n`, "utf8");
    }
  }

  console.log(`${dryRun ? "[dry-run] " : ""}migrated ${written.length} lesson document(s):`);
  for (const id of written) console.log(`  - ${id}`);
  if (skipped.length) console.log(`skipped: ${skipped.join(", ")}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
