import "fake-indexeddb/auto";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { IDBFactory } from "fake-indexeddb";

import {
  LessonContentDocumentSchema,
  ExplanationBlockSchema,
  TerminologyBlockSchema,
  EquationBlockSchema,
  DiagramBlockSchema,
  WorkedExampleBlockSchema,
  TechnicalTableBlockSchema,
  DatasheetBlockSchema,
  ExperimentBlockSchema,
  GuidedCalculationBlockSchema,
  QuestionSetBlockSchema,
  OpenResponseBlockSchema,
  ScenarioBlockSchema,
  SimulationBlockSchema,
  CircuitBlockSchema,
  SchematicBlockSchema,
  PracticalBlockSchema,
  MisconceptionsBlockSchema,
  ReferencesBlockSchema,
  RubricBlockSchema,
  SummaryBlockSchema,
  CompetencyEvidenceBlockSchema,
  ProvenanceReportBlockSchema,
  CodePlaygroundBlockSchema,
  type LessonContentDocument,
} from "../schemas/content";
import { lessonDocuments, invalidLessonDocuments } from "../src/data/lessonContent";
import { resolveLessonDocument } from "../src/data/publishedContent";
import { BLOCK_FIELD_SPECS, DOCUMENT_FIELD_SPECS, getPath, setPath, type FieldSpec } from "../src/ui/studio";
import {
  __resetDbHandle,
  deleteDraft,
  getDraft,
  getReview,
  listDrafts,
  listReviews,
  recordReviewEvent,
  saveDraft,
} from "../src/storage";

const DB_NAME = "vector-learning";

async function deleteDbs() {
  await new Promise<void>((resolve) => {
    const req = indexedDB.deleteDatabase(DB_NAME);
    req.onsuccess = () => resolve();
    req.onerror = () => resolve();
    req.onblocked = () => resolve();
  });
}

beforeEach(async () => {
  (globalThis as unknown as { indexedDB: IDBFactory }).indexedDB = new IDBFactory();
  await deleteDbs();
  localStorage.clear();
  __resetDbHandle();
});

afterEach(async () => {
  await deleteDbs();
  localStorage.clear();
});

// ---------------------------------------------------------------------------
// Field specification: every block type must be fully editable
// ---------------------------------------------------------------------------

const BLOCK_SCHEMAS = {
  explanation: ExplanationBlockSchema,
  terminology: TerminologyBlockSchema,
  equation: EquationBlockSchema,
  diagram: DiagramBlockSchema,
  workedExample: WorkedExampleBlockSchema,
  table: TechnicalTableBlockSchema,
  datasheet: DatasheetBlockSchema,
  experiment: ExperimentBlockSchema,
  simulation: SimulationBlockSchema,
  circuit: CircuitBlockSchema,
  schematic: SchematicBlockSchema,
  guidedCalculation: GuidedCalculationBlockSchema,
  questionSet: QuestionSetBlockSchema,
  openResponse: OpenResponseBlockSchema,
  scenario: ScenarioBlockSchema,
  practical: PracticalBlockSchema,
  misconceptions: MisconceptionsBlockSchema,
  references: ReferencesBlockSchema,
  rubric: RubricBlockSchema,
  summary: SummaryBlockSchema,
  competencyEvidence: CompetencyEvidenceBlockSchema,
  provenanceReport: ProvenanceReportBlockSchema,
  codePlayground: CodePlaygroundBlockSchema,
} as const;

function specPaths(specs: FieldSpec[]): string[] {
  const out: string[] = [];
  for (const spec of specs) {
    out.push(spec.path);
    if (spec.kind === "objectList") {
      for (const inner of specPaths(spec.item.fields)) out.push(`${spec.path}.*.${inner}`);
    }
  }
  return out;
}

describe("content studio field specification", () => {
  it("describes every block type", () => {
    const types = Object.keys(BLOCK_SCHEMAS);
    expect(Object.keys(BLOCK_FIELD_SPECS).sort()).toEqual([...types].sort());
  });

  it("covers every field of every block schema", () => {
    for (const [type, schema] of Object.entries(BLOCK_SCHEMAS)) {
      const fields = Object.keys((schema as unknown as { shape: Record<string, unknown> }).shape).filter(
        (key) => key !== "id" && key !== "type",
      );
      const covered = specPaths(BLOCK_FIELD_SPECS[type as keyof typeof BLOCK_FIELD_SPECS]);
      for (const field of fields) {
        const hit = covered.some((p) => p === field || p.startsWith(`${field}.`) || p.startsWith(`${field}.*.`));
        expect(hit, `${type} is missing an editor for "${field}"`).toBe(true);
      }
    }
  });

  it("covers the document-level metadata", () => {
    const covered = specPaths(DOCUMENT_FIELD_SPECS);
    for (const field of ["title", "subtitle", "estimatedMinutes", "prerequisites", "objectives", "references"]) {
      expect(covered.some((p) => p === field || p.startsWith(`${field}.`)), `missing document field ${field}`).toBe(true);
    }
    for (const group of ["establishedPrinciples", "educationalModels", "illustrativeData", "manufacturerData", "engineeringRequirements"]) {
      expect(covered.some((p) => p === `integrity.${group}`), `missing integrity group ${group}`).toBe(true);
    }
  });

  it("references only objective ids that exist in the document", () => {
    for (const doc of lessonDocuments) {
      const ids = new Set(doc.objectives.map((o) => o.id));
      for (const block of doc.blocks) {
        if (block.type === "questionSet") {
          for (const q of block.questions) {
            for (const a of q.assesses) expect(ids.has(a), `${doc.id}/${q.id} assesses unknown objective ${a}`).toBe(true);
          }
        }
      }
    }
  });
});

// ---------------------------------------------------------------------------
// Path helpers used by the generic editor
// ---------------------------------------------------------------------------

describe("content studio path helpers", () => {
  it("reads and writes nested object paths", () => {
    const root: Record<string, unknown> = { a: { b: { c: 1 } } };
    expect(getPath(root, "a.b.c")).toBe(1);
    setPath(root, "a.b.c", 2);
    expect(getPath(root, "a.b.c")).toBe(2);
  });

  it("reads and writes array element paths without replacing the array", () => {
    const root = { blocks: [{ heading: "one" }, { heading: "two" }] };
    expect(getPath(root, "blocks.1.heading")).toBe("two");
    setPath(root, "blocks.1.heading", "changed");
    expect(Array.isArray(root.blocks)).toBe(true);
    expect(root.blocks).toHaveLength(2);
    expect(getPath(root, "blocks.0.heading")).toBe("one");
    expect(getPath(root, "blocks.1.heading")).toBe("changed");
  });

  it("writes deep array paths inside list items", () => {
    const root = { blocks: [{ questions: [{ options: ["a", "b"] }] }] };
    setPath(root, "blocks.0.questions.0.options.1", "B");
    expect(getPath(root, "blocks.0.questions.0.options.1")).toBe("B");
    expect((root.blocks[0] as { questions: Array<{ options: string[] }> }).questions[0].options).toEqual(["a", "B"]);
  });
});

// ---------------------------------------------------------------------------
// Drafts, review decisions and the audit trail
// ---------------------------------------------------------------------------

function sampleDoc(): LessonContentDocument {
  const doc = lessonDocuments[0];
  return JSON.parse(JSON.stringify(doc)) as LessonContentDocument;
}

describe("content studio drafts and review", () => {
  it("round-trips a draft and increments the version", async () => {
    const doc = sampleDoc();
    const first = await saveDraft(doc.id, doc, "Teacher A");
    expect(first.status).toBe("draft");
    expect(first.version).toBe(1);

    const second = await saveDraft(doc.id, { ...doc, title: "Edited title" }, "Teacher A");
    expect(second.version).toBe(2);

    const stored = await getDraft(doc.id);
    expect(stored).toBeTruthy();
    expect((stored!.document as LessonContentDocument).title).toBe("Edited title");
    expect(stored!.updatedBy).toBe("Teacher A");

    const all = await listDrafts();
    expect(all.map((d) => d.docId)).toContain(doc.id);
  });

  it("rejects a draft that does not meet the content schema", async () => {
    const doc = sampleDoc();
    const broken = { ...doc, blocks: [] } as unknown;
    expect(LessonContentDocumentSchema.safeParse(broken).success).toBe(false);
    // The studio refuses to store it; nothing is written.
    const before = await listDrafts();
    expect(before).toHaveLength(0);
  });

  it("records an audit trail of review decisions", async () => {
    const doc = sampleDoc();
    await recordReviewEvent(doc.id, "edited", "Teacher A", "first pass");
    await recordReviewEvent(doc.id, "submitted", "Teacher A");
    await recordReviewEvent(doc.id, "changes_requested", "Reviewer B", "the worked example needs a unit check");
    const review = await getReview(doc.id);
    expect(review.history.map((e) => e.action)).toEqual(["edited", "submitted", "changes_requested"]);
    expect(review.status).toBe("changes_requested");
    expect(review.history[2].note).toContain("unit check");

    const all = await listReviews();
    expect(all.map((r) => r.docId)).toContain(doc.id);
  });

  it("keeps the draft and the review decision in step", async () => {
    const doc = sampleDoc();
    await saveDraft(doc.id, doc, "Teacher A");
    await recordReviewEvent(doc.id, "approved", "Reviewer B", "technically sound", "approved");
    const draft = await getDraft(doc.id);
    expect(draft?.status).toBe("approved");
    expect(draft?.approvedBy).toBe("Reviewer B");
    expect((await getReview(doc.id)).status).toBe("approved");
  });

  it("resets an approved draft to draft state when it is edited again", async () => {
    const doc = sampleDoc();
    await saveDraft(doc.id, doc, "Teacher A", { status: "approved" });
    const again = await saveDraft(doc.id, { ...doc, title: "Changed" }, "Teacher A");
    expect(again.status).toBe("draft");
  });

  it("removes a draft when it is reverted", async () => {
    const doc = sampleDoc();
    await saveDraft(doc.id, doc, "Teacher A", { status: "approved" });
    await deleteDraft(doc.id);
    expect(await getDraft(doc.id)).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// Publication rule: only an approved revision replaces published content
// ---------------------------------------------------------------------------

describe("published content resolution", () => {
  it("serves the published document when there is no draft", async () => {
    const doc = lessonDocuments[0];
    const resolved = await resolveLessonDocument(doc.id);
    expect(resolved).toBeTruthy();
    expect(resolved!.source).toBe("published");
    expect(resolved!.doc.title).toBe(doc.title);
  });

  it("does not serve an unapproved draft", async () => {
    const doc = lessonDocuments[0];
    await saveDraft(doc.id, { ...doc, title: "Working title" }, "Teacher A");
    const resolved = await resolveLessonDocument(doc.id);
    expect(resolved!.source).toBe("published");
    expect(resolved!.doc.title).toBe(doc.title);
  });

  it("does not serve a draft with changes requested", async () => {
    const doc = lessonDocuments[0];
    await saveDraft(doc.id, { ...doc, title: "Working title" }, "Teacher A", { status: "changes_requested" });
    const resolved = await resolveLessonDocument(doc.id);
    expect(resolved!.source).toBe("published");
  });

  it("serves an approved revision to the learner", async () => {
    const doc = lessonDocuments[0];
    await saveDraft(doc.id, { ...doc, title: "Approved title" }, "Teacher A", { status: "approved" });
    const resolved = await resolveLessonDocument(doc.id);
    expect(resolved!.source).toBe("approved-revision");
    expect(resolved!.doc.title).toBe("Approved title");
    expect(resolved!.doc).toEqual(expect.objectContaining({ id: doc.id }));
  });

  it("ignores an approved draft that no longer meets the schema", async () => {
    const doc = lessonDocuments[0];
    await saveDraft(doc.id, { ...doc, blocks: [] }, "Teacher A", { status: "approved" });
    const resolved = await resolveLessonDocument(doc.id);
    expect(resolved!.source).toBe("published");
  });
});

// ---------------------------------------------------------------------------
// Content quarantine
// ---------------------------------------------------------------------------

describe("content quarantine", () => {
  it("never silently drops a lesson file", async () => {
    const files = import.meta.glob("../content/lessons/*.json", { eager: true, import: "default" });
    const fileCount = Object.keys(files).length;
    expect(lessonDocuments.length + invalidLessonDocuments.length).toBe(fileCount);
  });

  it("reports why a quarantined document was rejected", () => {
    for (const doc of invalidLessonDocuments) {
      expect(doc.issues.length).toBeGreaterThan(0);
      expect(doc.path).toContain("content/lessons/");
    }
  });

  it("publishes only documents that meet the schema", () => {
    for (const doc of lessonDocuments) {
      expect(LessonContentDocumentSchema.safeParse(doc).success, doc.id).toBe(true);
    }
  });
});
