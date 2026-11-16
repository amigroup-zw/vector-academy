import "fake-indexeddb/auto";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { IDBFactory } from "fake-indexeddb";
import {
  initStorage,
  __resetDbHandle,
  loadProjects,
  getProjectRecord,
  saveProjectRecord,
  resetProject,
  exportLearnerData,
  validateImport,
  applyImport,
  ProjectRecordSchema,
} from "../src/storage";
import { engineeringProjects, projectById } from "../src/data/projects";

const DB_NAME = "vector-learning";
const IDS = engineeringProjects.map((p) => p.id);

async function deleteDbs() {
  await new Promise<void>((resolve) => {
    const req = indexedDB.deleteDatabase(DB_NAME);
    req.onsuccess = () => resolve();
    req.onerror = () => resolve();
    req.onblocked = () => resolve();
  });
}

beforeEach(async () => {
  (globalThis as any).indexedDB = new IDBFactory();
  await deleteDbs();
  localStorage.clear();
  __resetDbHandle();
  await initStorage([], IDS);
  await loadProjects(IDS);
});

afterEach(async () => {
  await deleteDbs();
  localStorage.clear();
});

describe("engineering projects data", () => {
  it("provides the six progressive projects A-F", () => {
    expect(engineeringProjects.length).toBe(6);
    expect(engineeringProjects.map((p) => p.code)).toEqual(["A", "B", "C", "D", "E", "F"]);
  });

  it("every project has tasks, rubric and deliverables", () => {
    for (const p of engineeringProjects) {
      expect(p.tasks.length).toBeGreaterThan(0);
      expect(p.rubric.length).toBeGreaterThan(0);
      expect(p.deliverables.length).toBeGreaterThan(0);
      for (const t of p.tasks) {
        expect(t.prompt.length).toBeGreaterThan(20);
        expect(t.guidance.length).toBeGreaterThan(0);
      }
    }
  });

  it("project ids are unique and resolvable", () => {
    const ids = new Set(engineeringProjects.map((p) => p.id));
    expect(ids.size).toBe(engineeringProjects.length);
    expect(projectById("project-a-standalone")?.code).toBe("A");
    expect(projectById("nope")).toBeNull();
  });
});

describe("project evidence records", () => {
  it("creates empty records on migration", async () => {
    const recs = await loadProjects(IDS);
    expect(recs.length).toBe(6);
    const rec = getProjectRecord("project-a-standalone");
    expect(rec.status).toBe("not_started");
    expect(rec.answers).toEqual({});
  });

  it("persists answers and self-assessment", async () => {
    await saveProjectRecord({
      ...getProjectRecord("project-a-standalone"),
      status: "in_progress",
      answers: { a1: "FF = 306 / (41 x 9.5) = 0.786" },
      selfAssessment: { r1: "met" },
      hintsRevealed: { a1: 1 },
    });
    const rec = getProjectRecord("project-a-standalone");
    expect(rec.answers.a1).toContain("0.786");
    expect(rec.selfAssessment.r1).toBe("met");
    expect(rec.hintsRevealed.a1).toBe(1);
    expect(ProjectRecordSchema.safeParse(rec).success).toBe(true);
  });

  it("reset clears project evidence", async () => {
    await saveProjectRecord({ ...getProjectRecord("project-b-hybrid"), status: "submitted", answers: { b1: "x" } });
    const rec = await resetProject("project-b-hybrid");
    expect(rec.status).toBe("not_started");
    expect(rec.answers).toEqual({});
  });

  it("project evidence survives export and import", async () => {
    await saveProjectRecord({
      ...getProjectRecord("project-c-grid"),
      status: "submitted",
      answers: { c1: "4.2 kWp array" },
      selfAssessment: { r1: "met", r2: "partially_met", r3: "not_met" },
      submittedAt: new Date().toISOString(),
    });
    const payload = await exportLearnerData();
    const validated = validateImport(payload);
    expect(validated.ok).toBe(true);
    if (!validated.ok) return;
    expect(validated.payload.data.projects.length).toBe(6);
    await applyImport(validated.payload);
    const rec = getProjectRecord("project-c-grid");
    expect(rec.status).toBe("submitted");
    expect(rec.answers.c1).toBe("4.2 kWp array");
    expect(rec.selfAssessment.r2).toBe("partially_met");
  });
});
