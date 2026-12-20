import { describe, it, expect } from "vitest";
import { LessonContentDocumentSchema } from "../schemas/content";
import { deriveExperiences } from "../src/ui/experienceView";
import { lessonDocuments, lessonDocument } from "../src/data/lessonContent";
import { publishedDocumentIds } from "../src/data/publishedContent";

const VALID_MODES = new Set([
  "concept",
  "derivation",
  "worked-problem",
  "simulation",
  "laboratory",
  "case-study",
  "design-challenge",
  "fault-finding",
  "assessment",
  "competency",
]);

function publishedDocuments() {
  const published = publishedDocumentIds();
  return lessonDocuments.filter((d) => published.has(d.id));
}

describe("derived learning journeys", () => {
  it("derives a valid journey from every published lesson", () => {
    for (const doc of publishedDocuments()) {
      const experiences = deriveExperiences(doc);
      expect(experiences.length, `${doc.id} has no derived experiences`).toBeGreaterThan(0);
      for (const exp of experiences) {
        expect(VALID_MODES.has(exp.mode), `${doc.id}/${exp.id} invalid mode ${exp.mode}`).toBe(true);
        expect(exp.title.length, `${doc.id}/${exp.id} empty title`).toBeGreaterThan(0);
        expect(exp.blockIds.length, `${doc.id}/${exp.id} empty experience`).toBeGreaterThan(0);
      }
    }
  });

  it("covers every block exactly once, in order", () => {
    for (const doc of publishedDocuments()) {
      const experiences = deriveExperiences(doc);
      const covered = experiences.flatMap((e) => e.blockIds);
      expect(covered, `${doc.id} dropped or reordered blocks`).toEqual(doc.blocks.map((b) => b.id));
    }
  });

  it("maps a code playground to the laboratory journey mode", () => {
    const doc = LessonContentDocumentSchema.parse({
      id: "cs-demo",
      courseId: "cs-demo-course",
      moduleId: "cs-demo-m1",
      title: "Code playground journey",
      estimatedMinutes: 15,
      objectives: [{ id: "cs-demo-obj1", statement: "Change and run code." }],
      integrity: {},
      review: {},
      blocks: [
        {
          id: "cs-demo-b01",
          type: "explanation",
          paragraphs: ["Edit the code.", "Run it and observe the result."],
        },
        {
          id: "cs-demo-b02",
          type: "codePlayground",
          prompt: "Change the heading text.",
          language: "web",
          starterHtml: "<h1>Hello</h1>",
        },
      ],
    });
    const experiences = deriveExperiences(doc);
    expect(experiences.find((e) => e.blockIds.includes("cs-demo-b02"))?.mode).toBe("laboratory");
  });

  it("never produces the invalid legacy fallback mode", () => {
    for (const doc of publishedDocuments()) {
      const modes = deriveExperiences(doc).map((e) => e.mode as string);
      expect(modes.includes("concept-exploration"), `${doc.id} legacy mode`).toBe(false);
    }
  });

  it("the flagship lesson keeps its authored journey", () => {
    const doc = lessonDocument("electrical-fundamentals-ef-l1");
    expect(doc?.experiences).toBeTruthy();
    expect((doc?.experiences ?? []).length).toBeGreaterThanOrEqual(6);
  });
});
