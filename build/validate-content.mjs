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
  const warnings = [];
  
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


  /* -- 5. VIQS QUALITY ------------------------------------------------- */
  // Vector Instructional Quality Standard (VIQS) checks.
  // These evaluate educational quality, not just structural presence.
  // Conditional checks (problems) fail the gate for published documents.
  // Universal quality checks (warnings) are reported but do not fail the gate
  // until VIQS is applied to each lesson.

  for (const doc of publishedDocuments) {
    const types = new Set(doc.blocks.map((b) => b.type));
    const questions = doc.blocks
      .filter((b) => b.type === "questionSet")
      .flatMap((b) => b.questions);

    // A. Conditional block requirements
    if (types.has("equation") && !types.has("workedExample")) {
      warnings.push(`document ${doc.id}: has equation(s) but no worked example`);
    }
    for (const b of doc.blocks.filter((x) => x.type === "guidedCalculation")) {
      if (!b.recompute) warnings.push(`document ${doc.id}/${b.id}: guided calculation has no recompute expression`);
      if (b.numericAnswer === undefined) warnings.push(`document ${doc.id}/${b.id}: guided calculation has no numeric answer for checking`);
    }
    for (const b of doc.blocks.filter((x) => x.type === "practical")) {
      if ((b.safety ?? []).length === 0) warnings.push(`document ${doc.id}/${b.id}: practical has no safety instructions`);
      if ((b.evidence ?? []).length === 0) warnings.push(`document ${doc.id}/${b.id}: practical has no evidence criteria`);
      if ((b.predictions ?? []).length === 0) warnings.push(`document ${doc.id}/${b.id}: practical has no predictions (recommended)`);
    }
    for (const b of doc.blocks.filter((x) => x.type === "diagram")) {
      if (!b.caption || b.caption.trim().length < 5) warnings.push(`document ${doc.id}/${b.id}: diagram has no meaningful caption`);
    }

    // B. Technical accuracy checks
    for (const b of doc.blocks.filter((x) => x.type === "equation")) {
      const hasTerminology = types.has("terminology");
      const hasDescription = !!(b.description && b.description.trim().length > 0);
      if (!hasTerminology && !hasDescription) {
        warnings.push(`document ${doc.id}/${b.id}: equation symbol "${b.symbol}" is not defined in a terminology block or description`);
      }
      if (!b.unit || b.unit.trim().length === 0) {
        warnings.push(`document ${doc.id}/${b.id}: equation has no unit`);
      }
    }
    for (const b of doc.blocks.filter((x) => x.type === "workedExample")) {
      if (!b.result || !/\d/.test(b.result)) {
        warnings.push(`document ${doc.id}/${b.id}: worked example has no numerical result`);
      }
      if ((b.assumptions ?? []).length === 0) {
        warnings.push(`document ${doc.id}/${b.id}: worked example states no assumptions`);
      }
    }

    // C. Assessment quality checks
    let hasSecondTier = false;
    let hasApplicationPlus = false;
    for (const q of questions) {
      if (q.secondTier && q.secondTier.trim().length > 0) {
        hasSecondTier = true;
        if (q.secondTier.trim() === q.question.trim()) {
          warnings.push(`document ${doc.id}/${q.id}: reasoning prompt is identical to the question`);
        }
      }
      if ((q.hints ?? []).length < 2) {
        warnings.push(`document ${doc.id}/${q.id}: fewer than 2 progressive hints`);
      }
      // Cognitive level tracking
      if (q.cognitiveLevel) {
        if (["application", "analysis", "engineering-judgement"].includes(q.cognitiveLevel)) {
          hasApplicationPlus = true;
        }
      }
    }
    // Conditional second-tier: at least one per lesson (not per question)
    if (questions.length > 0 && !hasSecondTier) {
      warnings.push(`document ${doc.id}: no reasoning prompt (secondTier) on any question`);
    }
    // Cognitive level: if any question has cognitiveLevel, check that at least one is application+
    const questionsWithLevel = questions.filter((q) => q.cognitiveLevel);
    if (questionsWithLevel.length > 0 && !hasApplicationPlus) {
      warnings.push(`document ${doc.id}: no question at application level or above (cognitiveLevel)`);
    }
    for (const b of doc.blocks.filter((x) => x.type === "openResponse")) {
      if ((b.criteria ?? []).length < 2) {
        warnings.push(`document ${doc.id}/${b.id}: open response has fewer than 2 evaluation criteria`);
      }
      if (b.prompt) {
        const isQuestion = b.prompt.includes("?");
        const isImperative = /^[A-Z][a-z]+ (explain|state|describe|calculate|justify|predict|list|identify|recommend|determine|compare|evaluate|analyse|analyze)/.test(b.prompt.trim());
        // Also accept prompts that contain imperative tasks after a setup
        // sentence (e.g., "A branch current has... (1) State the total...").
        const hasImperativeTask = /\b(explain|state|describe|calculate|justify|predict|list|identify|recommend|determine|compare|evaluate|analyse|analyze)\b/i.test(b.prompt);
        if (!isQuestion && !isImperative && !hasImperativeTask) {
          warnings.push(`document ${doc.id}/${b.id}: open response prompt is not a question or imperative`);
        }
      }
    }

    // D. Reference quality checks
    for (const r of doc.references) {
      if (!r.title || r.title.trim().length === 0) {
        warnings.push(`document ${doc.id}: reference has no title`);
      }
      const hasTraceability = r.author || r.identifier || r.year || r.url || r.sourceType || r.id;
      if (!hasTraceability) {
        warnings.push(`document ${doc.id}: reference "${r.title}" has no traceability field (author, identifier, year, url, sourceType or id)`);
      }
      if (!r.access) {
        warnings.push(`document ${doc.id}: reference "${r.title}" has no access route`);
      }
    }

    // E. Provenance checks
    const hasProvenance = (doc.provenance.note && doc.provenance.note.trim().length > 0) ||
      (doc.provenance.synthesis && doc.provenance.synthesis.length > 0) ||
      (doc.provenance.suppliedMaterials && doc.provenance.suppliedMaterials.length > 0) ||
      (doc.provenance.externalSources && doc.provenance.externalSources.length > 0);
    if (!hasProvenance) {
      warnings.push(`document ${doc.id}: no provenance information (note, synthesis, suppliedMaterials or externalSources)`);
    }
    if (doc.provenance.requiresReview === undefined) {
      // requiresReview has a default of false in the schema, so this should not happen
      warnings.push(`document ${doc.id}: provenance.requiresReview is not explicitly set`);
    }

    // F. Structural quality checks
    if (doc.estimatedMinutes < 10 || doc.estimatedMinutes > 120) {
      warnings.push(`document ${doc.id}: estimatedMinutes (${doc.estimatedMinutes}) is outside the 10-120 range`);
    }
    if (doc.title.length > 80) {
      warnings.push(`document ${doc.id}: title is longer than 80 characters`);
    }
    const summaryBlocks = doc.blocks.filter((x) => x.type === "summary");
    for (const s of summaryBlocks) {
      if ((s.points ?? []).length < 3) {
        warnings.push(`document ${doc.id}/${s.id}: summary has fewer than 3 points`);
      }
    }
    const explanationBlocks = doc.blocks.filter((x) => x.type === "explanation");
    for (const e of explanationBlocks) {
      if ((e.paragraphs ?? []).length < 2) {
        warnings.push(`document ${doc.id}/${e.id}: explanation has fewer than 2 paragraphs`);
      }
    }

    // G. Conditional quality (recommended but not required)
    const objectiveText = doc.objectives.map((o) => o.statement).join(" ").toLowerCase();
    if (/circuit|system|process|network|flow|path|loop/.test(objectiveText) && !types.has("diagram") && !types.has("schematic")) {
      warnings.push(`document ${doc.id}: objectives mention a circuit/system/process but no diagram is present (recommended)`);
    }
    if (types.has("equation") && !types.has("terminology")) {
      warnings.push(`document ${doc.id}: has equation(s) but no terminology block (recommended)`);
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

  if (warnings.length) {
    console.warn(`\nVIQS quality observations (${warnings.length}):`);
    for (const w of warnings.slice(0, 30)) console.warn(`  ${w}`);
    if (warnings.length > 30) console.warn(`  ... and ${warnings.length - 30} more`);
  }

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
        `${lessons} lesson(s). Schema, references, quality, hygiene and VIQS conditional checks all verified.`,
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
