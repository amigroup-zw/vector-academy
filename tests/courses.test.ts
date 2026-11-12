import { describe, it, expect } from "vitest";
import { CourseSchema, KnowledgeCheckSchema } from "../schemas/course";
import { lessonDocuments } from "../src/data/lessonContent";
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

  it("structured pilot lessons contain checks with progressive hints and misconceptions", () => {
    const docs = lessonDocuments;
    expect(docs.length).toBeGreaterThanOrEqual(4);
    const withHints = docs.filter((d) =>
      d.blocks.some((b) => b.type === "questionSet" && b.questions.some((q) => q.hints.length > 0)),
    );
    const withMisconceptions = docs.filter((d) =>
      d.blocks.some((b) => b.type === "questionSet" && b.questions.some((q) => Object.keys(q.misconceptions).length > 0)),
    );
    expect(withHints.length).toBe(docs.length);
    expect(withMisconceptions.length).toBe(docs.length);
    const withReasoning = docs.filter((d) => d.blocks.some((b) => b.type === "openResponse"));
    expect(withReasoning.length).toBe(docs.length);
  });
});
