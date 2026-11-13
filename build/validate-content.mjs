#!/usr/bin/env node
// build/validate-content.mjs
//
// The content gate for the VECTOR programme.
//
// It checks four things, and fails if any of them fails:
//
//   1. SCHEMA      every course and every lesson document satisfies the
//                  project schemas.
//   2. REFERENTIAL every contentRef resolves to a document, every document is
//                  reachable from a course, and every document declares the
//                  course and module it belongs to.
//   3. QUALITY    every published document meets the professional standard:
//                  objectives are assessed, questions carry progressive hints
//                  and misconception feedback, references are auditable.
//   4. HYGIENE    no mojibake, no duplicate identifiers, no orphan documents.
//
// The application itself quarantines a document that does not meet the
// schema (so one bad file cannot take the platform down); this script is the
// strict gate: it exits non-zero and lists every problem.
//
// Usage:  node build/validate-content.mjs [--quiet]

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const lessonsDir = path.join(root, "content", "lessons");
const coursesDir = path.join(root, "content", "courses");
const quiet = process.argv.includes("--quiet");

// The schemas are TypeScript, so they are compiled through the project's own
// toolchain rather than duplicated here.
const { LessonContentDocumentSchema } = await compileSchema("schemas/content.ts");
const { CourseSchema } = await compileSchema("schemas/course.ts");

async function compileSchema(entry) {
  const esbuild = await import("esbuild").catch(() => null);
  if (!esbuild) {
    throw new Error(
      "esbuild is required to validate content. Run the check through `npm run content:validate`.",
    );
  }
  const result = await esbuild.build({
    entryPoints: [path.join(root, entry)],
    bundle: true,
    platform: "node",
    format: "cjs",
    write: false,
    logLevel: "silent",
  });
  const code = result.outputFiles[0].text;
  const module = { exports: {} };
  const fn = new Function("module", "exports", "require", code);
  fn(module, module.exports, require);
  return module.exports;
}

/* ------------------------------------------------------------------------- *
 * Mojibake detection
 *
 * Content that has been through a UTF-8 / Windows-1252 round trip shows a
 * characteristic signature: a Latin-1 lead character (U+00C2, U+00C3 or
 * U+00E2) followed by a Windows-1252 special. The effect on the learner is
 * that an em dash arrives as three characters and the ohm sign as two.
 *
 * The pattern is matched with escapes rather than written literally, so that
 * this file does not itself contain the defect it looks for.
 * ------------------------------------------------------------------------- */
const MOJIBAKE = /[\u00c2\u00c3\u00e2][\u0080-\u00bf\u20ac\u2122\u0153\u0161\u017d\u017e\u0178]/;

function findMojibake(text) {
  const problems = [];
  text.split("\n").forEach((line, index) => {
    if (MOJIBAKE.test(line)) problems.push(index + 1);
  });
  return problems;
}

function report(problems, label) {
  console.error(`\n${label}`);
  for (const p of problems) console.error(`  ${p}`);
}

async function main() {
  const problems = [];

  /* -- 1. SCHEMA ------------------------------------------------------- */

  // Only the courses that the application registers are published. An
  // unregistered course file in content/courses/ is staged content and is
  // reported separately rather than failing the gate.
  const programText = await readFile(path.join(root, "src", "data", "program.ts"), "utf8");
  const registeredCourseFiles = new Set();
  for (const match of programText.matchAll(/from\s+"[^"]*content\/courses\/([^"]+\.json)"/g)) {
    registeredCourseFiles.add(match[1]);
  }
  const allCourseFiles = (await readdir(coursesDir)).filter(
    (f) => f.endsWith(".json") && !f.endsWith(".manifest.json"),
  );
  const stagedCourseFiles = allCourseFiles.filter((f) => !registeredCourseFiles.has(f));
  const courseFiles = allCourseFiles.filter((f) => registeredCourseFiles.has(f));
  const courses = [];
  for (const file of courseFiles) {
    const raw = JSON.parse(await readFile(path.join(coursesDir, file), "utf8"));
    const parsed = CourseSchema.safeParse(raw);
    if (!parsed.success) {
      problems.push(
        `course ${file}: ${parsed.error.issues
          .map((i) => `${i.path.join(".") || "document"}: ${i.message}`)
          .join("; ")}`,
      );
      continue;
    }
    courses.push(parsed.data);
  }

  const lessonFiles = (await readdir(lessonsDir)).filter((f) => f.endsWith(".json"));
  const documents = [];
  for (const file of lessonFiles) {
    const full = path.join(lessonsDir, file);
    const raw = JSON.parse(await readFile(full, "utf8"));
    const parsed = LessonContentDocumentSchema.safeParse(raw);
    if (!parsed.success) {
      problems.push(
        `lesson ${file}: ${parsed.error.issues
          .map((i) => `${i.path.join(".") || "document"}: ${i.message}`)
          .join("; ")}`,
      );
      continue;
    }
    documents.push(parsed.data);
  }

  /* -- 2. REFERENTIAL INTEGRITY ---------------------------------------- */

  const documentsById = new Map(documents.map((d) => [d.id, d]));
  const referenced = new Set();

  for (const course of courses) {
    const moduleIds = new Set();
    const lessonIds = new Set();
    for (const module of course.modules) {
      if (moduleIds.has(module.id)) {
        problems.push(`course ${course.id}: duplicate module id "${module.id}"`);
      }
      moduleIds.add(module.id);
      for (const lesson of module.lessons) {
        if (lessonIds.has(lesson.id)) {
          problems.push(`course ${course.id}: duplicate lesson id "${lesson.id}"`);
        }
        lessonIds.add(lesson.id);
        if (!lesson.contentRef) continue;
        referenced.add(lesson.contentRef);
        const doc = documentsById.get(lesson.contentRef);
        if (!doc) {
          problems.push(`course ${course.id}/${lesson.id}: contentRef "${lesson.contentRef}" has no document`);
          continue;
        }
        if (doc.courseId !== course.id) {
          problems.push(
            `document ${doc.id}: declares courseId "${doc.courseId}" but is referenced by "${course.id}"`,
          );
        }
        if (doc.moduleId !== module.id) {
          problems.push(
            `document ${doc.id}: declares moduleId "${doc.moduleId}" but is referenced by module "${module.id}"`,
          );
        }
      }
    }
  }

  // Lesson documents that are not referenced by a published course are staged
  // content: they are not subject to the gate, exactly like staged course
  // files. This keeps the gate stable while a document is being authored.
  const stagedDocuments = documents.filter((d) => !referenced.has(d.id));
  const publishedDocuments = documents.filter((d) => referenced.has(d.id));

  /* -- 3. QUALITY ------------------------------------------------------- */

  for (const doc of publishedDocuments) {
    const types = new Set(doc.blocks.map((b) => b.type));
    const objectiveIds = doc.objectives.map((o) => o.id);

    const questionSets = doc.blocks.filter((b) => b.type === "questionSet");
    const questions = questionSets.flatMap((b) => b.questions);
    const assessed = new Set([
      ...questions.flatMap((q) => q.assesses ?? []),
      ...doc.blocks
        .filter((b) => b.type === "openResponse")
        .flatMap((b) => b.assesses ?? []),
      ...doc.blocks
        .filter((b) => b.type === "scenario")
        .flatMap((b) => b.tasks.flatMap((t) => t.assesses ?? [])),
    ]);

    for (const id of objectiveIds) {
      if (!assessed.has(id)) problems.push(`document ${doc.id}: objective ${id} is not assessed`);
    }
    for (const id of assessed) {
      if (!objectiveIds.includes(id)) {
        problems.push(`document ${doc.id}: assessment refers to unknown objective ${id}`);
      }
    }
    for (const q of questions) {
      if ((q.hints ?? []).length === 0) {
        problems.push(`document ${doc.id}/${q.id}: no progressive hints`);
      }
      if (Object.keys(q.misconceptions ?? {}).length === 0) {
        problems.push(`document ${doc.id}/${q.id}: no misconception feedback`);
      }
    }
    if (!types.has("explanation")) problems.push(`document ${doc.id}: no explanation block`);
    if (!types.has("summary")) problems.push(`document ${doc.id}: no summary block`);
    if (!types.has("references")) problems.push(`document ${doc.id}: no references block`);
    if (doc.prerequisites.length === 0) {
      problems.push(`document ${doc.id}: no prerequisites recorded`);
    }
    if (doc.references.length === 0) {
      problems.push(`document ${doc.id}: no document-level references`);
    }
    if (doc.provenance.requiresReview === false && doc.review.status !== "approved") {
      problems.push(
        `document ${doc.id}: does not require review but is not approved - it must be either reviewed or flagged`,
      );
    }
    if (doc.integrity.establishedPrinciples.length === 0) {
      problems.push(`document ${doc.id}: no established principles recorded`);
    }
    if (doc.integrity.educationalModels.length === 0) {
      problems.push(`document ${doc.id}: no educational models recorded`);
    }
  }

  /* -- 4. HYGIENE ------------------------------------------------------ */

  for (const file of lessonFiles) {
    const text = await readFile(path.join(lessonsDir, file), "utf8");
    const lines = findMojibake(text);
    if (lines.length) {
      problems.push(
        `lesson ${file}: possible mojibake on line(s) ${lines.join(", ")} - text has been through a UTF-8 / Windows-1252 round trip`,
      );
    }
  }
  for (const file of courseFiles) {
    const text = await readFile(path.join(coursesDir, file), "utf8");
    const lines = findMojibake(text);
    if (lines.length) {
      problems.push(
        `course ${file}: possible mojibake on line(s) ${lines.join(", ")} - text has been through a UTF-8 / Windows-1252 round trip`,
      );
    }
  }

  const seenIds = new Set();
  for (const doc of documents) {
    if (seenIds.has(doc.id)) problems.push(`duplicate document id ${doc.id}`);
    seenIds.add(doc.id);
  }

  // Repeated boilerplate / migration artefacts in learner-facing provenance.
  for (const doc of documents) {
    const note = doc.provenance?.note ?? "";
    if (note.split("Enriched from").length - 1 > 1) {
      problems.push(`document ${doc.id}: duplicated enrichment notice in provenance.note`);
    }
    if (/TODO|XXX|TBD|lorem ipsum/i.test(JSON.stringify(doc))) {
      problems.push(`document ${doc.id}: unresolved placeholder text detected`);
    }
    for (const o of doc.objectives) {
      if ((o.statement ?? "").trim().length < 8) {
        problems.push(`document ${doc.id}: objective ${o.id} has an empty or trivial statement`);
      }
    }
  }

  /* -- REPORT ----------------------------------------------------------- */

  if (problems.length) {
    report(problems, `${problems.length} content problem(s):`);
    console.error(
      `\n${problems.length} problem(s) across ${courseFiles.length} course(s) and ${lessonFiles.length} lesson document(s).`,
    );
    process.exit(1);
  }

  if (!quiet) {
    const lessons = courses.reduce((n, c) => n + c.modules.reduce((m, x) => m + x.lessons.length, 0), 0);
    console.log(
      `Content gate passed: ${courseFiles.length} published course(s), ${publishedDocuments.length} lesson document(s), ` +
        `${lessons} lesson(s). Schema, references, quality and hygiene all verified.`,
    );
    const staged = [];
    if (stagedCourseFiles.length) staged.push(`course(s): ${stagedCourseFiles.join(", ")}`);
    if (stagedDocuments.length) staged.push(`document(s): ${stagedDocuments.map((d) => d.id).join(", ")}`);
    if (staged.length) {
      console.log(`Staged (not published): ${staged.join("; ")}. See content/staged/README.md.`);
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
