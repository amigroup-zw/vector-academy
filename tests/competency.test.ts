import "fake-indexeddb/auto";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { IDBFactory } from "fake-indexeddb";
import {
  initStorage,
  __resetDbHandle,
  loadCompetencies,
  getCompetencyRecord,
  recordKnowledgeEvidence,
  recordSimulatedEvidence,
  setVerifiedStatus,
  exportLearnerData,
  validateImport,
  applyImport,
  CompetencyRecordSchema,
} from "../src/storage";

const DB_NAME = "vector-learning";
const IDS = ["c1", "c2", "c3"];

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
  await initStorage(IDS);
  await loadCompetencies(IDS);
});

afterEach(async () => {
  await deleteDbs();
  localStorage.clear();
});

describe("competency evidence model", () => {
  it("creates empty records with three independent channels", async () => {
    const recs = await loadCompetencies(IDS);
    expect(recs.length).toBe(3);
    for (const r of recs) {
      expect(r.knowledge.status).toBe("not_started");
      expect(r.simulated.status).toBe("not_started");
      expect(r.verified.status).toBe("not_assessed");
    }
  });

  it("knowledge evidence does not imply simulated or verified competence", async () => {
    await recordKnowledgeEvidence("c1", { type: "lesson", ref: "l1", detail: "Lesson completed" });
    const rec = getCompetencyRecord("c1");
    expect(rec.knowledge.status).toBe("demonstrated");
    expect(rec.simulated.status).toBe("not_started");
    expect(rec.verified.status).toBe("not_assessed");
    expect(rec.verified.evidence.length).toBe(0);
  });

  it("simulated evidence does not imply verified competence", async () => {
    await recordSimulatedEvidence("c1", { type: "attempt", ref: "a1", detail: "Score 80" });
    const rec = getCompetencyRecord("c1");
    expect(rec.simulated.status).toBe("demonstrated");
    expect(rec.verified.status).toBe("not_assessed");
  });

  it("verification requires an assessor and records evidence", async () => {
    await setVerifiedStatus("c1", "verified", { assessor: "A. Assessor", notes: "Observed safe isolation" });
    const rec = getCompetencyRecord("c1");
    expect(rec.verified.status).toBe("verified");
    expect(rec.verified.assessor).toBe("A. Assessor");
    expect(rec.verified.evidence.length).toBe(1);
    expect(rec.verified.evidence[0].type).toBe("instructor");
  });

  it("verification can be rejected and remains auditable", async () => {
    await setVerifiedStatus("c2", "rejected", { assessor: "A. Assessor", notes: "Incomplete" });
    const rec = getCompetencyRecord("c2");
    expect(rec.verified.status).toBe("rejected");
    expect(rec.verified.notes).toBe("Incomplete");
  });

  it("evidence accumulates across multiple sources", async () => {
    await recordKnowledgeEvidence("c3", { type: "lesson", ref: "l5", detail: "Lesson l5" });
    await recordKnowledgeEvidence("c3", { type: "knowledge_check", ref: "kc1", detail: "Check kc1" });
    const rec = getCompetencyRecord("c3");
    expect(rec.knowledge.evidence.length).toBe(2);
  });

  it("records are Zod-valid", async () => {
    await recordKnowledgeEvidence("c1", { type: "lesson", ref: "l1", detail: "x" });
    const rec = getCompetencyRecord("c1");
    expect(CompetencyRecordSchema.safeParse(rec).success).toBe(true);
  });

  it("competency evidence survives export and import", async () => {
    await recordKnowledgeEvidence("c1", { type: "lesson", ref: "l1", detail: "Lesson completed" });
    await setVerifiedStatus("c2", "verified", { assessor: "A. Assessor", notes: "Observed" });
    const payload = await exportLearnerData();
    expect(payload.data.competencies.length).toBeGreaterThan(0);
    const validated = validateImport(payload);
    expect(validated.ok).toBe(true);
    if (!validated.ok) return;
    await applyImport(validated.payload);
    const rec = getCompetencyRecord("c2");
    expect(rec.verified.status).toBe("verified");
    expect(rec.verified.assessor).toBe("A. Assessor");
  });
});
