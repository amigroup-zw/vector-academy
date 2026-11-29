import { describe, it, expect } from "vitest";
import { CourseSchema, KnowledgeCheckSchema } from "../schemas/course";
import { lessonDocuments } from "../src/data/lessonContent";
import { publishedDocumentIds } from "../src/data/publishedContent";
import { courses, pathways, subjectRegister } from "../src/data/program";
import c2 from "../content/courses/dc-power-systems.json";
import c3 from "../content/courses/switching-protection.json";
import c4 from "../content/courses/measurement-instrumentation.json";
import c5 from "../content/courses/solar-pv-engineering.json";
import c6 from "../content/courses/network-analysis-dc-phase2.json";
import c7 from "../content/courses/electronic-components.json";
import c8 from "../content/courses/microcontrollers-embedded.json";
import c9 from "../content/courses/telecommunications-fundamentals.json";
import c10 from "../content/courses/semiconductor-diode-foundations.json";
import c11 from "../content/courses/python-programming.json";
import c12 from "../content/courses/web-development.json";
import c13 from "../content/courses/java-programming.json";
import c14 from "../content/courses/object-oriented-programming.json";
import c15 from "../content/courses/data-analysis.json";
import c16 from "../content/courses/software-engineering.json";
import c17 from "../content/courses/cybersecurity.json";

const ALL_COURSE_JSONS = [
  ["electrical-fundamentals", undefined],
  ["dc-power-systems", c2],
  ["switching-protection", c3],
  ["measurement-instrumentation", c4],
  ["solar-pv-engineering", c5],
  ["network-analysis-dc-phase2", c6],
  ["electronic-components", c7],
  ["microcontrollers-embedded", c8],
  ["telecommunications-fundamentals", c9],
  ["semiconductor-diode-foundations", c10],
  ["python-programming", c11],
  ["web-development", c12],
  ["java-programming", c13],
  ["object-oriented-programming", c14],
  ["data-analysis", c15],
  ["software-engineering", c16],
  ["cybersecurity", c17],
] as const;

describe("new courses schema", () => {
  it("dc-power-systems valid", () => { expect(CourseSchema.safeParse(c2).success).toBe(true); });
  it("switching-protection valid", () => { expect(CourseSchema.safeParse(c3).success).toBe(true); });
  it("measurement-instrumentation valid", () => { expect(CourseSchema.safeParse(c4).success).toBe(true); });
  it("solar-pv-engineering valid", () => { expect(CourseSchema.safeParse(c5).success).toBe(true); });
  it("network-analysis-dc-phase2 valid", () => { expect(CourseSchema.safeParse(c6).success).toBe(true); });
  it("electronic-components valid", () => { expect(CourseSchema.safeParse(c7).success).toBe(true); });
  it("microcontrollers-embedded valid", () => { expect(CourseSchema.safeParse(c8).success).toBe(true); });
  it("telecommunications-fundamentals valid", () => { expect(CourseSchema.safeParse(c9).success).toBe(true); });
  it("semiconductor-diode-foundations valid", () => { expect(CourseSchema.safeParse(c10).success).toBe(true); });
  it("python-programming valid", () => { expect(CourseSchema.safeParse(c11).success).toBe(true); });
  it("web-development valid", () => { expect(CourseSchema.safeParse(c12).success).toBe(true); });
  it("java-programming valid", () => { expect(CourseSchema.safeParse(c13).success).toBe(true); });
  it("object-oriented-programming valid", () => { expect(CourseSchema.safeParse(c14).success).toBe(true); });
  it("data-analysis valid", () => { expect(CourseSchema.safeParse(c15).success).toBe(true); });
  it("software-engineering valid", () => { expect(CourseSchema.safeParse(c16).success).toBe(true); });
  it("cybersecurity valid", () => { expect(CourseSchema.safeParse(c17).success).toBe(true); });
});

describe("programme structure", () => {
  it("every course in the catalogue is registered with the application", () => {
    expect(courses.length).toBe(ALL_COURSE_JSONS.length);
    for (const [id] of ALL_COURSE_JSONS) {
      expect(courses.some((c) => c.id === id), `${id} is not registered`).toBe(true);
    }
  });

  it("every module identifier is globally unique", () => {
    const seen = new Set<string>();
    for (const course of courses) {
      for (const module of course.modules) {
        expect(seen.has(module.id), `duplicate module id ${module.id}`).toBe(false);
        seen.add(module.id);
      }
    }
  });

  it("every lesson identifier is globally unique", () => {
    const seen = new Set<string>();
    for (const course of courses) {
      for (const module of course.modules) {
        for (const lesson of module.lessons) {
          expect(seen.has(lesson.id), `duplicate lesson id ${lesson.id}`).toBe(false);
          seen.add(lesson.id);
        }
      }
    }
  });

  it("every module in the programme belongs to exactly one pathway stage", () => {
    const inProgramme = new Set(courses.flatMap((c) => c.modules.map((m) => m.id)));
    const inPathway = new Set(pathways.flatMap((p) => p.moduleIds));
    for (const id of inProgramme) {
      expect(inPathway.has(id), `${id} is not in any pathway`).toBe(true);
    }
    expect(inPathway.size).toBe(inProgramme.size);
  });

  it("every course declares its VECTOR curriculum metadata", () => {
    for (const course of courses) {
      expect(course.vector.level, course.id).toBeGreaterThanOrEqual(1);
      expect(course.vector.level, course.id).toBeLessThanOrEqual(6);
      expect(course.vector.strand.length, course.id).toBeGreaterThan(0);
      expect(course.vector.deliveryTier.length, course.id).toBeGreaterThan(0);
      expect(course.vector.licensingCategory.length, course.id).toBeGreaterThan(0);
      expect(course.vector.jurisdictionNote.length, course.id).toBeGreaterThan(0);
      expect(course.vector.competencyIds.length, course.id).toBeGreaterThan(0);
      expect(course.vector.sourceDocuments.length, course.id).toBeGreaterThan(0);
    }
  });

  it("every declared source document carries a sha256 that identifies it", () => {
    for (const course of courses) {
      for (const doc of course.vector.sourceDocuments) {
        expect(doc.sha256.length, `${course.id}/${doc.documentId}`).toBe(64);
        expect(doc.sha256, `${course.id}/${doc.documentId}`).toMatch(/^[0-9a-f]{64}$/);
        expect(doc.filename.length, `${course.id}/${doc.documentId}`).toBeGreaterThan(0);
      }
    }
  });

  it("every course's lesson references resolve to a published document", () => {
    const published = publishedDocumentIds();
    for (const course of courses) {
      for (const module of course.modules) {
        for (const lesson of module.lessons) {
          if (!lesson.contentRef) continue;
          expect(published.has(lesson.contentRef), `${course.id}/${lesson.id}`).toBe(true);
        }
      }
    }
  });

  it("the subject register covers the whole VECTOR source library", () => {
    expect(subjectRegister.totals.subjects).toBe(11);
    expect(subjectRegister.totals.documents).toBeGreaterThan(190);
    expect(subjectRegister.subjects.length).toBe(subjectRegister.totals.subjects);
    for (const subject of subjectRegister.subjects) {
      expect(subject.documents, subject.id).toBeGreaterThan(0);
      expect(["authored", "partially-authored", "mapped"]).toContain(subject.status);
    }
  });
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
