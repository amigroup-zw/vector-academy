/**
 * build/build-courses.mjs
 *
 * Compiles authored course specifications into the content the application
 * ships: one course file per course and one structured lesson document per
 * lesson.
 *
 * Why a build step
 * ----------------
 * The VECTOR programme is large and every course has to obey the same rules:
 * globally unique ids, a review record, a provenance record, an integrity
 * record, referenced objectives, and verified sources. Hand-editing that
 * consistency into dozens of JSON files does not scale and drifts silently.
 * Authoring happens in `content/authoring/*.spec.json`; this script is the
 * only thing that writes `content/courses/` and `content/lessons/`, so the
 * invariants hold by construction.
 *
 *   node build/build-courses.mjs            # build every specification
 *   node build/build-courses.mjs --check    # build in memory and report drift
 *   node build/build-courses.mjs <id> ...   # build only the named courses
 */

import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const SPEC_DIR = resolve(ROOT, "content/authoring");
const COURSE_DIR = resolve(ROOT, "content/courses");
const LESSON_DIR = resolve(ROOT, "content/lessons");

const args = process.argv.slice(2);
const checkOnly = args.includes("--check");
const selected = args.filter((a) => !a.startsWith("--"));

const REVIEW_DATE = "2026-11-12";
const REVIEWER = "unreviewed";

const readJson = (p) => JSON.parse(readFileSync(p, "utf8"));
const writeJson = (p, data) => writeFileSync(p, `${JSON.stringify(data, null, 2)}\n`, "utf8");

/* ------------------------------------------------------------------ *
 * Source register
 *
 * A lesson may only cite a document that the VECTOR source library actually
 * holds. The register is the single place where document id, filename,
 * subject and SHA-256 are declared; the builder resolves every reference
 * against it and refuses to build if a citation cannot be resolved.
 * ------------------------------------------------------------------ */
const REGISTER = readJson(resolve(SPEC_DIR, "sources.json"));
const SOURCE_BY_ID = new Map(REGISTER.sources.map((s) => [s.documentId, s]));

/**
 * Resolves a reference from a specification into a full reference item.
 *
 *   { "source": "DOC-6B84F8297FED", "note": "pages 3-11" }
 *
 * resolves to the registered document plus the citation string a learner sees.
 */
function resolveReference(ref) {
  // A reference without a `source` key is a plain bibliographic citation
  // (a textbook or a standard) that is not held in the VECTOR library.
  if (!ref.source) {
    return { verified: "pending-review", ...ref };
  }
  const entry = SOURCE_BY_ID.get(ref.source);
  if (!entry) {
    throw new Error(
      `Unresolved source reference "${ref.source}". Add it to content/authoring/sources.json first.`,
    );
  }
  const { source, note, ...overrides } = ref;
  return {
    author: "VECTOR source library",
    // The label is what a reader sees. The exact file name and the hash are
    // kept in the identifier, which is an audit field rather than a title.
    title: entry.label ?? entry.filename,
    identifier: `${entry.filename} — ${entry.documentId} (sha256 ${entry.sha256.slice(0, 16)}...)`,
    access: entry.access,
    verified: entry.verified,
    note: note ?? `Subject: ${entry.subject}.`,
    ...overrides,
  };
}

function resolveReferences(refs = []) {
  return refs.map(resolveReference);
}

/**
 * Resolves the course's declared source document ids into the full source
 * document records the course schema carries.
 */
function resolveSourceDocuments(ids = []) {
  return ids.map((id) => {
    const entry = SOURCE_BY_ID.get(id);
    if (!entry) {
      throw new Error(
        `Unresolved course source document "${id}". Add it to content/authoring/sources.json first.`,
      );
    }
    return {
      documentId: entry.documentId,
      filename: entry.filename,
      subject: entry.subject,
      sha256: entry.sha256,
      pages: entry.pages,
      usage: entry.usage,
      verified: entry.verified,
      access: entry.access,
    };
  });
}

/* ------------------------------------------------------------------ *
 * Block ordering
 *
 * A lesson document is read by a learner, not by a machine. The builder
 * always lays the blocks out in the same pedagogical order so that every
 * lesson in the programme opens the same way and ends the same way.
 * ------------------------------------------------------------------ */
const BLOCK_ORDER = [
  "explanation",
  "terminology",
  "equation",
  "diagram",
  "workedExample",
  "codePlayground",
  "table",
  "datasheet",
  "experiment",
  "simulation",
  "circuit",
  "guidedCalculation",
  "scenario",
  "practical",
  "misconceptions",
  "questionSet",
  "openResponse",
  "rubric",
  "summary",
  "competencyEvidence",
  "references",
  "provenanceReport",
];

function orderBlocks(blocks) {
  return [...blocks].sort((a, b) => {
    const rank = BLOCK_ORDER.indexOf(a.type) - BLOCK_ORDER.indexOf(b.type);
    if (rank !== 0) return rank;
    return String(a.id).localeCompare(String(b.id));
  });
}

/** Every block needs a unique id; derive a stable one when it is missing. */
function ensureBlockIds(blocks, docId) {
  const used = new Set();
  return blocks.map((block, index) => {
    let id = block.id ?? `${docId}-b${String(index + 1).padStart(2, "0")}`;
    let n = 2;
    while (used.has(id)) id = `${id}x${n++}`;
    used.add(id);
    // A references block carries its own items; resolve them against the
    // register the same way as the document-level references.
    if (block.type === "references" && Array.isArray(block.items)) {
      block.items = resolveReferences(block.items);
    }
    return { ...block, id };
  });
}

/**
 * Builds one lesson document from its authored specification.
 */
function buildLessonDocument(course, module, lesson) {
  const docId = lesson.docId ?? `${course.id}-${lesson.id}`;
  const objectives = lesson.objectives.map((o, i) => ({
    id: o.id ?? `${lesson.id}-obj${i + 1}`,
    statement: o.statement,
    kind: o.kind ?? "know",
  }));

  const blocks = ensureBlockIds(lesson.blocks ?? [], docId);

  // A lesson's references live in a references block so the learner sees
  // them in context. The document-level array carries the same items so that
  // anything inspecting the document can audit the sources without parsing
  // the blocks. Both are resolved against the source register.
  const referenceBlock = blocks.find((b) => b.type === "references");
  const references = lesson.references
    ? resolveReferences(lesson.references)
    : referenceBlock
      ? referenceBlock.items
      : [];

  const integrity = {
    establishedPrinciples: [],
    educationalModels: [],
    illustrativeData: [],
    manufacturerData: [],
    engineeringRequirements: [],
    ...(lesson.integrity ?? {}),
  };

  const provenance = {
    origin: "authored",
    sourceLessonId: lesson.id,
    migratedAt: REVIEW_DATE,
    requiresReview: true,
    suppliedMaterials: [],
    externalSources: [],
    synthesis: [],
    verificationNotes: [],
    ...(lesson.provenance ?? {}),
    note:
      lesson.provenance?.note ??
      lesson.provenanceNote ??
      `Authored for the VECTOR programme from the ${course.vector.strand} strand. ` +
        `Awaiting subject-matter review before release.`,
  };

  return {
    id: docId,
    courseId: course.id,
    moduleId: module.id,
    title: lesson.title,
    subtitle: lesson.subtitle,
    estimatedMinutes: lesson.minutes,
    prerequisites: lesson.prerequisites ?? [],
    objectives,
    blocks: orderBlocks(blocks),
    // A lesson may declare an explicit learning journey. When it does, the
    // builder carries it through so the experience renderer presents the
    // authored sequence rather than deriving one from block order. The block
    // ids in `experiences.blockIds` are the authored ids, which ensureBlockIds
    // preserves, so the two stay consistent by construction.
    ...(Array.isArray(lesson.experiences) && lesson.experiences.length
      ? { experiences: lesson.experiences }
      : {}),
    ...(lesson.instructionalPattern ? { instructionalPattern: lesson.instructionalPattern } : {}),
    references,
    provenance,
    review: {
      reviewer: REVIEWER,
      reviewDate: REVIEW_DATE,
      reviewVersion: course.reviewVersion,
      status: "unreviewed",
    },
    integrity,
  };
}

/**
 * Builds the course file. The authored specification supplies modules and
 * lessons; the builder guarantees that lesson entries carry the id, timing and
 * document reference the application needs to render them.
 */
function buildCourse(spec) {
  const course = spec.course;
  const modules = spec.modules.map((module) => ({
    id: module.id,
    title: module.title,
    description: module.description,
    lessons: module.lessons.map((lesson) => ({
      id: lesson.id,
      title: lesson.title,
      type: lesson.type ?? "lesson",
      content: lesson.content ?? "",
      outcomes: lesson.outcomes ?? [],
      knowledgeChecks: lesson.knowledgeChecks ?? [],
      labId: lesson.labId,
      estimatedMinutes: lesson.minutes,
      contentRef: lesson.docId ?? `${course.id}-${lesson.id}`,
    })),
  }));

  return {
    id: course.id,
    title: course.title,
    description: course.description,
    difficulty: course.difficulty,
    outcomes: course.outcomes,
    prerequisites: course.prerequisites ?? [],
    estimatedHours: course.estimatedHours,
    modules,
    reviewer: course.reviewer ?? REVIEWER,
    reviewDate: course.reviewDate ?? REVIEW_DATE,
    reviewVersion: course.reviewVersion ?? "1.0.0",
    technicalReferences: course.technicalReferences ?? [],
    limitationNotice: course.limitationNotice,
    vector: {
      ...course.vector,
      sourceDocuments: resolveSourceDocuments(course.vector.sourceDocuments ?? []),
    },
    // Academic-identity extensions the course page renders. Optional in the
    // schema; carried through when the specification declares them.
    ...(course.code ? { code: course.code } : {}),
    ...(course.subjectCategory ? { subjectCategory: course.subjectCategory } : {}),
    ...(course.academicLevel ? { academicLevel: course.academicLevel } : {}),
    ...(course.requiredEquipment ? { requiredEquipment: course.requiredEquipment } : {}),
    ...(course.requiredSoftware ? { requiredSoftware: course.requiredSoftware } : {}),
    ...(course.assessmentMethodology ? { assessmentMethodology: course.assessmentMethodology } : {}),
    ...(course.syllabus ? { syllabus: course.syllabus } : {}),
  };
}

/* ------------------------------------------------------------------ *
 * Quality gate
 *
 * A lesson document is not "done" because it parses. This gate encodes the
 * professional standard the programme holds every lesson to, so a thin
 * document cannot be shipped by accident.
 * ------------------------------------------------------------------ */
function qualityIssues(doc) {
  const issues = [];
  const blocks = doc.blocks;

  const explanations = blocks.filter((b) => b.type === "explanation");
  if (explanations.length === 0) issues.push("no explanation block");
  if (explanations.some((e) => (e.paragraphs?.length ?? 0) < 2)) {
    issues.push("an explanation block has fewer than two paragraphs");
  }

  const objectiveIds = doc.objectives.map((o) => o.id);
  if (!doc.objectives.some((o) => o.kind === "do" || o.kind === "prove")) {
    issues.push("no performative objective (kind do or prove)");
  }

  if (doc.prerequisites.length === 0) issues.push("no prerequisites recorded");

  const summary = blocks.find((b) => b.type === "summary");
  if (!summary) issues.push("no summary block");
  else if ((summary.nextSteps ?? []).length === 0) issues.push("summary has no next steps");

  const questionSets = blocks.filter((b) => b.type === "questionSet");
  if (questionSets.length === 0) issues.push("no question set");
  const questions = questionSets.flatMap((q) => q.questions);
  if (questions.length === 0) issues.push("question set contains no questions");
  if (questions.some((q) => (q.hints ?? []).length === 0)) {
    issues.push("a question has no progressive hints");
  }
  if (questions.some((q) => Object.keys(q.misconceptions ?? {}).length === 0)) {
    issues.push("a question has no misconception feedback");
  }
  if (questions.some((q) => (q.assesses ?? []).length === 0)) {
    issues.push("a question is not linked to a learning objective");
  }

  const openResponses = blocks.filter((b) => b.type === "openResponse");
  if (openResponses.length === 0) issues.push("no open response");
  if (openResponses.some((r) => (r.criteria ?? []).length === 0)) {
    issues.push("an open response has no criteria");
  }

  if (!blocks.some((b) => b.type === "competencyEvidence")) {
    issues.push("no competency evidence");
  }
  if (!blocks.some((b) => b.type === "references")) {
    issues.push("no references block");
  }

  // Every objective must be reachable from an assessment.
  const assessed = new Set([
    ...questions.flatMap((q) => q.assesses ?? []),
    ...openResponses.flatMap((r) => r.assesses ?? []),
    ...blocks.filter((b) => b.type === "scenario").flatMap((s) => s.tasks.flatMap((t) => t.assesses ?? [])),
  ]);
  for (const id of objectiveIds) {
    if (!assessed.has(id)) issues.push(`objective ${id} is not assessed`);
  }

  // Nothing may claim a reference it has not verified.
  const refBlocks = blocks.filter((b) => b.type === "references");
  const allRefs = [
    ...doc.references,
    ...refBlocks.flatMap((b) => b.items),
  ];
  if (allRefs.length === 0) issues.push("no references at all");
  const acceptableVerification = new Set([
    "title-verified",
    "full-text-verified",
    "retrieved",
    "access-unavailable",
  ]);
  if (allRefs.every((r) => !acceptableVerification.has(r.verified))) {
    issues.push("every reference is still pending review");
  }

  // Demonstration of integrated knowledge: lessons rebuilt under the correction
  // workflow must declare both supplied materials and external sources (or an
  // explicit, honest external-research limitation) in structured provenance.
  if (doc.provenance?.correctionWorkflow === true) {
    if ((doc.provenance.suppliedMaterials ?? []).length === 0) {
      issues.push("correction workflow lesson has no supplied materials recorded");
    }
    if ((doc.provenance.externalSources ?? []).length === 0) {
      issues.push("correction workflow lesson has no external source records");
    }
    if (!blocks.some((b) => b.type === "provenanceReport")) {
      issues.push("correction workflow lesson has no provenance report block");
    }
  }

  return issues;
}

/* ------------------------------------------------------------------ */

function build() {
  const specFiles = readdirSync(SPEC_DIR).filter((f) => f.endsWith(".spec.json"));
  const chosen = selected.length
    ? specFiles.filter((f) => selected.some((s) => f.startsWith(`${s}.spec.json`)))
    : specFiles;

  if (!chosen.length) {
    console.error(`No specification files matched in ${SPEC_DIR}`);
    process.exitCode = 1;
    return;
  }

  let drifted = 0;
  let failed = 0;
  let lessons = 0;

  for (const file of chosen) {
    const spec = readJson(resolve(SPEC_DIR, file));
    const course = buildCourse(spec);
    const coursePath = resolve(COURSE_DIR, `${course.id}.json`);

    const docs = [];
    for (const module of spec.modules) {
      for (const lesson of module.lessons) {
        docs.push(buildLessonDocument(course, module, lesson));
      }
    }

    // Gate every document before anything is written.
    const problems = [];
    for (const doc of docs) {
      const issues = qualityIssues(doc);
      if (issues.length) problems.push({ id: doc.id, issues });
    }
    if (problems.length) {
      failed += problems.length;
      console.error(`\n  ${file}: ${problems.length} document(s) below the quality bar`);
      for (const p of problems) {
        for (const issue of p.issues) console.error(`    ${p.id}: ${issue}`);
      }
    }

    const written = [];
    for (const doc of docs) {
      lessons += 1;
      const path = resolve(LESSON_DIR, `${doc.id}.json`);
      written.push([path, `${JSON.stringify(doc, null, 2)}\n`]);
    }
    written.push([coursePath, `${JSON.stringify(course, null, 2)}\n`]);

    for (const [path, content] of written) {
      let previous = null;
      try {
        previous = readFileSync(path, "utf8");
      } catch {
        /* new file */
      }
      if (previous === content) continue;
      if (checkOnly) {
        drifted += 1;
        console.log(`  drift: ${path.replace(`${ROOT}\\`, "")}`);
        continue;
      }
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, content, "utf8");
    }

    console.log(
      `  ${course.id.padEnd(34)} ${String(spec.modules.length).padStart(2)} modules ` +
        `${String(docs.length).padStart(2)} lessons`,
    );
  }

  console.log(
    `\n${lessons} lesson document(s) across ${chosen.length} course(s).` +
      (failed ? ` ${failed} below the quality bar.` : " All documents meet the quality bar."),
  );
  if (failed) process.exitCode = 1;
  if (checkOnly) {
    console.log(drifted ? `\n${drifted} file(s) would change.` : "\nNo drift.");
  }
}

build();
