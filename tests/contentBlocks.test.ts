import { describe, it, expect } from "vitest";
import { LessonContentDocumentSchema, ContentBlockSchema } from "../schemas/content";
import { lessonDocuments, lessonDocument, assessedObjectives, unassessedObjectives } from "../src/data/lessonContent";
import { publishedDocumentIds } from "../src/data/publishedContent";
import { renderBlock, renderBlocks } from "../src/ui/lessonBlocks";
import courseJson from "../content/courses/solar-pv-engineering.json";
import efJson from "../content/courses/electrical-fundamentals.json";
import dcJson from "../content/courses/dc-power-systems.json";
import spJson from "../content/courses/switching-protection.json";
import miJson from "../content/courses/measurement-instrumentation.json";
import { CourseSchema } from "../schemas/course";

const courseJsonRaw: Record<string, { modules: { lessons: { id: string; contentRef?: string }[] }[] }> = {
  "electrical-fundamentals": efJson as never,
  "dc-power-systems": dcJson as never,
  "switching-protection": spJson as never,
  "measurement-instrumentation": miJson as never,
};

const doc = lessonDocument("solar-irradiance-and-insolation");

/** The documents that make up the published programme (linked to a course). */
function publishedDocuments() {
  const published = publishedDocumentIds();
  return lessonDocuments.filter((d) => published.has(d.id));
}

describe("structured lesson content model", () => {
  it("the irradiance lesson loads and validates", () => {
    expect(doc).toBeTruthy();
    expect(LessonContentDocumentSchema.safeParse(doc).success).toBe(true);
  });

  it("every document in the register validates", () => {
    expect(lessonDocuments.length).toBeGreaterThanOrEqual(4);
    for (const d of lessonDocuments) {
      expect(LessonContentDocumentSchema.safeParse(d).success, d.id).toBe(true);
    }
  });

  it("every document covers a broad range of block types", () => {
    for (const d of publishedDocuments()) {
      const types = new Set(d.blocks.map((b) => b.type));
      const minimum = d.provenance.origin === "authored" ? 8 : 4;
      expect(types.size, `${d.id} block type variety: ${[...types].join(",")}`).toBeGreaterThanOrEqual(minimum);
      for (const required of ["explanation", "questionSet", "references", "summary"]) {
        if (d.provenance.origin !== "authored") continue;
        expect(types.has(required as never), `${d.id} missing ${required}`).toBe(true);
      }
    }
  });

  it("every objective in every published document is demonstrated by an assessment", () => {
    for (const d of publishedDocuments()) {
      expect(unassessedObjectives(d), `${d.id} unassessed objectives`).toEqual([]);
    }
  });

  it("staged documents are explicitly marked as not yet reviewed", () => {
    const published = publishedDocumentIds();
    const staged = lessonDocuments.filter((d) => !published.has(d.id));
    for (const d of staged) {
      expect(d.review.status, `${d.id} staged document must not claim to be reviewed`).not.toBe("approved");
    }
  });

  it("every document carries an integrity record and auditable references", () => {
    for (const d of lessonDocuments) {
      expect(d.review.status).toBeTruthy();
      expect(d.integrity).toBeTruthy();
      if (d.provenance.origin === "authored") {
        expect(d.integrity.establishedPrinciples.length, d.id).toBeGreaterThan(0);
        expect(d.integrity.educationalModels.length, d.id).toBeGreaterThan(0);
        expect(d.integrity.manufacturerData.length, d.id).toBe(0);
        expect(d.references.length, d.id).toBeGreaterThan(0);
        for (const r of d.references) {
          expect(r.title.length).toBeGreaterThan(3);
          expect(r.access).toBeTruthy();
          expect(r.verified).toBeTruthy();
        }
      } else {
        // Migrated documents must be flagged for subject-matter review.
        expect(d.provenance.requiresReview, `${d.id} must require review`).toBe(true);
        expect(d.provenance.sourceLessonId, d.id).toBeTruthy();
        expect(d.review.status).not.toBe("approved");
      }
    }
  });

  it("every migrated document has been enriched with engineering blocks", () => {
    const migrated = lessonDocuments.filter((d) => d.provenance.origin === "migrated");
    expect(migrated.length).toBeGreaterThan(0);
    for (const d of migrated) {
      const types = new Set(d.blocks.map((b) => b.type));
      for (const required of ["terminology", "equation", "workedExample", "misconceptions", "practical", "openResponse", "references"]) {
        expect(types.has(required as never), `${d.id} missing ${required}`).toBe(true);
      }
      expect(d.provenance.requiresReview, `${d.id} must still require review`).toBe(true);
      expect(d.integrity.establishedPrinciples.length, `${d.id} unclassified principles`).toBeGreaterThan(0);
      expect(d.integrity.educationalModels.length, `${d.id} unclassified models`).toBeGreaterThan(0);
      const questionSet = d.blocks.find((b) => b.type === "questionSet");
      if (questionSet && questionSet.type === "questionSet") {
        for (const q of questionSet.questions) {
          expect(q.hints.length + Object.keys(q.misconceptions).length, `${d.id}/${q.id} has no feedback`).toBeGreaterThan(0);
        }
      }
    }
  });

  it("solar pv course lessons reference registered documents", () => {
    const course = CourseSchema.parse(courseJson);
    const lessons = course.modules.flatMap((m) => m.lessons).filter((l) => !!l.contentRef);
    expect(lessons.length).toBeGreaterThanOrEqual(4);
    for (const l of lessons) {
      expect(lessonDocument(l.contentRef as string), `missing document for ${l.id}`).toBeTruthy();
    }
  });

  it("all courses reference registered structured documents", () => {
    const courseFiles = ["electrical-fundamentals", "dc-power-systems", "switching-protection", "measurement-instrumentation"];
    for (const name of courseFiles) {
      const raw = courseJsonRaw[name];
      const lessons = raw.modules.flatMap((m: { lessons: { id: string; contentRef?: string }[] }) => m.lessons).filter((l: { contentRef?: string }) => !!l.contentRef);
      expect(lessons.length, `${name} structured lessons`).toBeGreaterThan(0);
      for (const l of lessons) {
        expect(lessonDocument(l.contentRef as string), `${name}/${l.id}`).toBeTruthy();
      }
    }
  });

  it("every block validates against the block schema", () => {
    for (const d of lessonDocuments) {
      for (const block of d.blocks) {
        const parsed = ContentBlockSchema.safeParse(block);
        expect(parsed.success, `${d.id}/${block.id}`).toBe(true);
      }
    }
  });

  it("uses a broad range of block types", () => {
    const types = new Set(doc!.blocks.map((b) => b.type));
    for (const required of [
      "explanation",
      "terminology",
      "equation",
      "diagram",
      "workedExample",
      "table",
      "experiment",
      "guidedCalculation",
      "questionSet",
      "openResponse",
      "scenario",
      "practical",
      "misconceptions",
      "references",
      "rubric",
      "summary",
      "competencyEvidence",
    ]) {
      expect(types.has(required as never), `missing block type ${required}`).toBe(true);
    }
  });

  it("every objective is demonstrated by at least one assessment", () => {
    expect(unassessedObjectives(doc!)).toEqual([]);
    expect(assessedObjectives(doc!).length).toBeGreaterThanOrEqual(doc!.objectives.length);
  });

  it("assessment blocks reference only declared objectives", () => {
    const ids = new Set(doc!.objectives.map((o) => o.id));
    for (const block of doc!.blocks) {
      if (block.type === "questionSet") {
        for (const q of block.questions) for (const a of q.assesses) expect(ids.has(a)).toBe(true);
      }
      if (block.type === "openResponse") for (const a of block.assesses) expect(ids.has(a)).toBe(true);
      if (block.type === "scenario") {
        for (const t of block.tasks) for (const a of t.assesses) expect(ids.has(a)).toBe(true);
      }
    }
  });

  it("distinguishes principles, models, illustrative data and requirements", () => {
    const i = doc!.integrity;
    expect(i.establishedPrinciples.length).toBeGreaterThan(0);
    expect(i.educationalModels.length).toBeGreaterThan(0);
    expect(i.illustrativeData.length).toBeGreaterThan(0);
    // No manufacturer-specific data is claimed without a real datasheet.
    expect(i.manufacturerData.length).toBe(0);
  });

  it("references carry edition/access/verification metadata", () => {
    const refs = doc!.references;
    expect(refs.length).toBeGreaterThan(0);
    for (const r of refs) {
      expect(r.title.length).toBeGreaterThan(3);
      expect(r.access).toBeTruthy();
      expect(r.verified).toBeTruthy();
    }
  });

  it("covers the required technical distinctions", () => {
    const text = JSON.stringify(doc!.blocks);
    expect(text).toContain("irradiation");
    expect(text).toContain("Wh/m²");
    expect(text).toContain("P_incident");
    expect(text).toContain("η");
    expect(text).toContain("cos θ");
    expect(text).toContain("bypass");
  });

  it("includes at least three progressively difficult exercises", () => {
    const scenario = doc!.blocks.find((b) => b.type === "scenario");
    expect(scenario && scenario.type === "scenario" ? scenario.tasks.length : 0).toBeGreaterThanOrEqual(3);
  });
});

describe("lesson block renderer", () => {
  it("renders every block without producing empty output", () => {
    for (const block of doc!.blocks) {
      const html = renderBlock(block);
      expect(html.length, `empty render for ${block.type}`).toBeGreaterThan(0);
    }
  });

  it("renders equations with assumptions and worked examples with limits", () => {
    const html = renderBlocks(doc!.blocks);
    expect(html).toContain("equation");
    expect(html).toContain("Assumptions");
    expect(html).toContain("Limitations of this method");
  });

  it("renders diagrams as inline svg with captions", () => {
    const html = renderBlocks(doc!.blocks);
    expect(html).toContain("<svg");
    expect(html).toContain("lesson-figure");
  });

  it("labels illustrative data explicitly", () => {
    const html = renderBlocks(doc!.blocks);
    expect(html).toContain("Illustrative data");
    expect(html).toContain("Illustrative extract");
  });

  it("renders assessment blocks with objective mapping and rubrics", () => {
    const html = renderBlocks(doc!.blocks);
    expect(html).toContain("data-assesses");
    expect(html).toContain("rubric-table");
    expect(html).toContain("What a strong answer covers");
  });
});
