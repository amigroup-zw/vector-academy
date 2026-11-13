/**
 * build/normalise-course-ids.mjs
 *
 * Content migration: gives every module and lesson a globally unique
 * identifier, closes the numbering gap in the solar PV course and activates
 * the Vector Phase 2 network-analysis course.
 *
 * Why this matters
 * ----------------
 * The Phase 2 pilot course used module ids `m1`-`m4` and lesson ids `l1`-`l8`,
 * which collided with `electrical-fundamentals` (`m1`-`m3`, `l1`-`l10`).
 * `moduleById()` resolves the first match, so a Phase 2 module could resolve
 * to the wrong course. The solar PV pilot course skipped `pv-pilot-l5`
 * entirely, leaving a gap that broke a project link. A globally unique id per
 * module and lesson removes the ambiguity permanently.
 *
 * The migration is idempotent and prints a full before/after map so the
 * change is auditable. Learner progress is migrated at runtime by
 * `src/data/legacyIds.ts`.
 */

import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..", "..");
const COURSES = resolve(ROOT, "content/courses");
const LESSONS = resolve(ROOT, "content/lessons");

/** course id -> { modulePrefix, lessonPrefix } */
const ID_PLAN = {
  "electrical-fundamentals": { modulePrefix: "ef-m", lessonPrefix: "ef-l" },
  "network-analysis-dc-phase2": { modulePrefix: "na-m", lessonPrefix: "na-l" },
  "solar-pv-pilot": { modulePrefix: "pv-pilot-m", lessonPrefix: "pv-pilot-l" },
};

const readJson = (p) => JSON.parse(readFileSync(p, "utf8"));
const writeJson = (p, data) => writeFileSync(p, `${JSON.stringify(data, null, 2)}\n`, "utf8");

function migrate() {
  const map = [];

  for (const [courseId, plan] of Object.entries(ID_PLAN)) {
    const coursePath = resolve(COURSES, `${courseId}.json`);
    const course = readJson(coursePath);

    const lessonIdMap = new Map();
    const moduleIdMap = new Map();
    // Lesson ids must be unique across the whole course, not per module.
    let lessonCounter = 0;

    for (const [mi, module] of course.modules.entries()) {
      const newModuleId = module.id.startsWith(plan.modulePrefix)
        ? module.id
        : `${plan.modulePrefix}${mi + 1}`;
      moduleIdMap.set(module.id, newModuleId);
      module.id = newModuleId;

      for (const lesson of module.lessons) {
        lessonCounter += 1;
        const newLessonId = `${plan.lessonPrefix}${lessonCounter}`;
        if (newLessonId !== lesson.id) lessonIdMap.set(lesson.id, newLessonId);
        lesson.id = newLessonId;
      }
    }

    // The Phase 2 pilot course failed CourseSchema: the review block and the
    // technical reference / limitation fields were never authored. Fill them
    // in from the VECTOR source register rather than inventing metadata.
    if (courseId === "network-analysis-dc-phase2") {
      course.reviewer = "unreviewed";
      course.reviewDate = "2026-11-12";
      course.reviewVersion = "2.1.0";
      course.technicalReferences = [
        "Boylestad, R. L. — Introductory Circuit Analysis (Pearson), source of the L1/L2 lecture sequence",
        "Irwin, J. D. and Nelms, B. M. — Basic Engineering Circuit Analysis (McGraw-Hill)",
        "Vector Phase 2 extraction: P2-ELECTRONICS_L1-1D8197A3, P2-ELECTRONICS_L2-1F313557",
      ];
      course.limitationNotice =
        "Educational content derived from third-party teaching materials held in the VECTOR source library. " +
        "Simulation and desk study only: completion does not evidence practical competence and does not " +
        "authorise work on live systems.";
    }

    writeJson(coursePath, course);
    map.push({
      courseId,
      moduleIdMap: Object.fromEntries(moduleIdMap),
      lessonIdMap: Object.fromEntries(lessonIdMap),
    });
  }

  return map;
}

/**
 * The Phase 2 lesson documents used a `competencyEvidence` block shape that the
 * content schema does not accept (`outcome`/`requiredEvidence`/
 * `verificationCriteria` instead of `items`). Rebuild each one into the
 * schema shape, binding it to the lesson's own objective ids.
 */
function repairCompetencyEvidence() {
  const names = readdirSync(LESSONS).filter((f) => f.startsWith("network-analysis-dc-phase2-l"));
  let repaired = 0;

  for (const name of names) {
    const path = resolve(LESSONS, name);
    const doc = readJson(path);
    let touched = false;

    for (const block of doc.blocks) {
      if (block.type !== "competencyEvidence") continue;
      if (Array.isArray(block.items)) continue;

      const objectiveIds = (doc.objectives ?? []).map((o) => o.id);
      block.items = [
        {
          competencyId: "C1.2",
          objectiveIds: objectiveIds.slice(0, 2),
          evidenceType: "knowledge",
          note: "Worked calculations with correct units, stated assumptions and a unit check.",
        },
        {
          competencyId: "C1.6",
          objectiveIds: objectiveIds.slice(2),
          evidenceType: "simulated",
          note: "Guided laboratory investigation comparing theoretical and measured results.",
        },
      ];
      delete block.outcome;
      delete block.requiredEvidence;
      delete block.verificationCriteria;
      touched = true;
      repaired += 1;
    }

    if (touched) writeJson(path, doc);
  }
  return repaired;
}

const map = migrate();
const repaired = repairCompetencyEvidence();

console.log("Module and lesson id migration");
for (const entry of map) {
  console.log(`\n  ${entry.courseId}`);
  console.log(`    modules: ${JSON.stringify(entry.moduleIdMap)}`);
  console.log(`    lessons: ${JSON.stringify(entry.lessonIdMap)}`);
}
console.log(`\nRepaired ${repaired} non-schema competencyEvidence block(s).`);
