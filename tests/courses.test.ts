import { describe, it, expect } from "vitest";
import { CourseSchema, KnowledgeCheckSchema } from "../schemas/course";
import { lessonDocuments } from "../src/data/lessonContent";
import { publishedDocumentIds } from "../src/data/publishedContent";
import c2 from "../content/courses/dc-power-systems.json";
import c3 from "../content/courses/switching-protection.json";
import c4 from "../content/courses/measurement-instrumentation.json";
import c5 from "../content/courses/solar-pv-pilot.json";

describe("new courses schema", () => {
  it("dc-power-systems valid", () => { expect(CourseSchema.safeParse(c2).success).toBe(true); });
  it("switching-protection valid", () => { expect(CourseSchema.safeParse(c3).success).toBe(true); });
  it("measurement-instrumentation valid", () => { expect(CourseSchema.safeParse(c4).success).toBe(true); });
  it("solar-pv-pilot valid", () => { expect(CourseSchema.safeParse(c5).success).toBe(true); });
});

describe("knowledge check reasoning metadata", () => {
  it("accepts hints, misconceptions and a reasoning prompt", () => {
    const parsed = KnowledgeCheckSchema.parse({
      id: "kc",
      question: "q",
      options: ["a", "b"],
      correctIndex: 0,
      explanation: "e",
      hints: ["hint one"],
      misconceptions: { "1": "why b is wrong" },
      reasoningPrompt: "Explain why.",
      reasoningCriteria: ["states the law"],
    });
    expect(parsed.hints).toHaveLength(1);
    expect(parsed.misconceptions["1"]).toContain("wrong");
    expect(parsed.reasoningPrompt).toContain("Explain");
    expect(parsed.reasoningCriteria).toHaveLength(1);
  });

  it("defaults optional reasoning metadata to empty", () => {
    const parsed = KnowledgeCheckSchema.parse({
      id: "kc", question: "q", options: ["a", "b"], correctIndex: 0, explanation: "e",
    });
    expect(parsed.hints).toEqual([]);
    expect(parsed.misconceptions).toEqual({});
    expect(parsed.reasoningCriteria).toEqual([]);
  });

  it("authored structured lessons contain checks with progressive hints and misconceptions", () => {
    const published = publishedDocumentIds();
    const authored = lessonDocuments.filter((d) => published.has(d.id) && d.provenance.origin === "authored");
    expect(authored.length).toBeGreaterThanOrEqual(4);
    const withHints = authored.filter((d) =>
      d.blocks.some((b) => b.type === "questionSet" && b.questions.some((q) => q.hints.length > 0)),
    );
    const withMisconceptions = authored.filter((d) =>
      d.blocks.some((b) => b.type === "questionSet" && b.questions.some((q) => Object.keys(q.misconceptions).length > 0)),
    );
    expect(withHints.length).toBe(authored.length);
    expect(withMisconceptions.length).toBe(authored.length);
    const withReasoning = authored.filter((d) => d.blocks.some((b) => b.type === "openResponse"));
    expect(withReasoning.length).toBe(authored.length);
  });

  it("migrated lessons are flagged for technical review", () => {
    const migrated = lessonDocuments.filter((d) => d.provenance.origin === "migrated");
    expect(migrated.length).toBeGreaterThan(0);
    for (const d of migrated) {
      expect(d.provenance.requiresReview, d.id).toBe(true);
      expect(d.review.status, d.id).not.toBe("approved");
    }
  });
});
