import { describe, it, expect } from "vitest";
import { LessonContentDocumentSchema, ContentBlockSchema } from "../schemas/content";
import { lessonDocuments, lessonDocument, assessedObjectives, unassessedObjectives } from "../src/data/lessonContent";
import { renderBlock, renderBlocks } from "../src/ui/lessonBlocks";

const doc = lessonDocument("solar-irradiance-and-insolation");

describe("structured lesson content model", () => {
  it("the irradiance lesson loads and validates", () => {
    expect(doc).toBeTruthy();
    expect(LessonContentDocumentSchema.safeParse(doc).success).toBe(true);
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
