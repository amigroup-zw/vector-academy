import { describe, it, expect } from "vitest";
import { lessonDocument } from "../src/data/lessonContent";
import { courses } from "../src/data/program";
import demoCourse from "../content/courses/semiconductor-diode-foundations.json";

const DEMO_LESSONS = [
  "semiconductor-diode-foundations-sdf-l1",
  "semiconductor-diode-foundations-sdf-l2",
  "semiconductor-diode-foundations-sdf-l3",
];

describe("knowledge-integration correction demonstration", () => {
  it("registers the demonstration course in the application", () => {
    expect(courses.some((c) => c.id === "semiconductor-diode-foundations")).toBe(true);
    expect(demoCourse.id).toBe("semiconductor-diode-foundations");
    expect(demoCourse.modules.length).toBeGreaterThanOrEqual(2);
  });

  for (const id of DEMO_LESSONS) {
    describe(id, () => {
      it("is present, structurally complete, and marked as correction workflow", () => {
        const doc = lessonDocument(id);
        expect(doc, "lesson document should be loadable").not.toBeNull();
        if (!doc) return;

        expect(doc.provenance.correctionWorkflow).toBe(true);
        expect(doc.provenance.requiresReview).toBe(true);
        expect(doc.review.status).toBe("unreviewed");

        // Rich provenance: integrates supplied and external sources
        expect((doc.provenance.suppliedMaterials ?? []).length).toBeGreaterThan(0);
        expect((doc.provenance.externalSources ?? []).length).toBeGreaterThan(0);
        expect((doc.provenance.synthesis ?? []).length).toBeGreaterThan(0);

        // Must include inspectable provenance and references
        expect(doc.blocks.some((b) => b.type === "provenanceReport")).toBe(true);
        expect(doc.blocks.some((b) => b.type === "references")).toBe(true);
        expect(doc.references.length).toBeGreaterThan(0);

        // Depth/comprehensiveness signals required by the correction
        expect(doc.blocks.some((b) => b.type === "explanation")).toBe(true);
        expect(doc.blocks.some((b) => b.type === "equation")).toBe(true);
        expect(doc.blocks.some((b) => b.type === "workedExample")).toBe(true);
        expect(doc.blocks.some((b) => b.type === "misconceptions")).toBe(true);
        expect(doc.blocks.some((b) => b.type === "questionSet")).toBe(true);
        expect(doc.blocks.some((b) => b.type === "openResponse")).toBe(true);
        expect(doc.blocks.some((b) => b.type === "guidedCalculation" || b.type === "scenario" || b.type === "practical")).toBe(true);
        expect(doc.blocks.some((b) => b.type === "competencyEvidence")).toBe(true);
        expect(doc.blocks.some((b) => b.type === "summary")).toBe(true);

        // Supplied material traceability includes uploaded VECTOR doc id/hash context
        const suppliedText = JSON.stringify(doc.provenance.suppliedMaterials);
        expect(suppliedText).toContain("DOC-");

        // External provenance includes retrieved evidence and honest verification labels
        const external = doc.provenance.externalSources ?? [];
        expect(external.some((s) => s.verification === "retrieved" || s.verification === "retrieved-landing-page")).toBe(true);
        expect(external.some((s) => s.verification === "title-verified")).toBe(true);
      });

      it("has objectives that are all assessed", () => {
        const doc = lessonDocument(id);
        expect(doc).not.toBeNull();
        if (!doc) return;
        const assessed = new Set<string>();
        for (const block of doc.blocks) {
          if (block.type === "questionSet") {
            for (const q of block.questions) for (const a of q.assesses ?? []) assessed.add(a);
          } else if (block.type === "openResponse") {
            for (const a of block.assesses ?? []) assessed.add(a);
          } else if (block.type === "scenario") {
            for (const t of block.tasks) for (const a of t.assesses ?? []) assessed.add(a);
          }
        }
        for (const obj of doc.objectives) {
          expect(assessed.has(obj.id), `objective ${obj.id} should be assessed`).toBe(true);
        }
      });
    });
  }

  it("records gap analysis linkage in provenance", () => {
    for (const id of DEMO_LESSONS) {
      const doc = lessonDocument(id);
      expect(doc?.provenance.gapAnalysisRef).toContain("gap-analysis");
    }
  });
});
