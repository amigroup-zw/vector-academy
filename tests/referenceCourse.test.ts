import { describe, it, expect } from "vitest";
import { courses } from "../src/data/program";

describe("EF-101 reference course", () => {
  const course = courses.find((c) => c.id === "electrical-fundamentals");

  it("exists", () => {
    expect(course).toBeDefined();
  });

  it("has a syllabus", () => {
    expect(course?.syllabus).toBeDefined();
    expect(course?.syllabus?.modules.length).toBe(6);
  });

  it("maps every syllabus topic to at least one lesson", () => {
    const topics = course?.syllabus?.modules.flatMap((m) => m.topics) ?? [];
    expect(topics.length).toBeGreaterThan(0);
    for (const topic of topics) {
      expect(topic.lessonIds.length, `topic ${topic.id} has no lessons`).toBeGreaterThan(0);
    }
  });

  it("has course identity fields", () => {
    expect(course?.code).toBe("EF-101");
    expect(course?.requiredEquipment?.length).toBeGreaterThan(0);
    expect(course?.assessmentMethodology).toBeTruthy();
  });
});
