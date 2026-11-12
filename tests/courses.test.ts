import { describe, it, expect } from "vitest";
import { CourseSchema, KnowledgeCheckSchema } from "../schemas/course";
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

  it("pilot course contains checks with progressive hints", () => {
    const course = CourseSchema.parse(c5);
    const checks = course.modules.flatMap((m) => m.lessons).flatMap((l) => l.knowledgeChecks);
    const withHints = checks.filter((c) => c.hints.length > 0);
    const withMisconceptions = checks.filter((c) => Object.keys(c.misconceptions).length > 0);
    expect(withHints.length).toBeGreaterThan(0);
    expect(withMisconceptions.length).toBeGreaterThan(0);
    expect(checks.some((c) => !!c.reasoningPrompt)).toBe(true);
  });
});
