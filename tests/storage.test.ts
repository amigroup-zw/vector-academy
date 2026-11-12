import "fake-indexeddb/auto";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { IDBFactory } from "fake-indexeddb";

import {
  initStorage,
  __resetDbHandle,
  getProgress,
  setProgress,
  getNotes,
  setNote,
  deleteNote,
  addDemonstratedObjectives,
  setLessonResponse,
  getPreferences,
  setPreference,
  resetProgress,
  resetNotes,
  resetPreferences,
  resetAllLearnerData,
  exportLearnerData,
  validateImport,
  applyImport,
  saveAttempt,
  listAttempts,
  getAttempt,
  saveLabSession,
  getLabSession,
  deleteLabSession,
} from "../src/storage";
import type { AttemptRecord } from "../engine/types";
import { openDB } from "idb";

const DB_NAME = "vector-learning";
const PKG_DB = "vector-packages";

async function deleteDbs() {
  for (const name of [DB_NAME, PKG_DB]) {
    await new Promise<void>((resolve) => {
      const req = indexedDB.deleteDatabase(name);
      req.onsuccess = () => resolve();
      req.onerror = () => resolve();
      req.onblocked = () => resolve();
    });
  }
}

beforeEach(async () => {
  // fresh IndexedDB + localStorage per test
  (globalThis as any).indexedDB = new IDBFactory();
  await deleteDbs();
  localStorage.clear();
  __resetDbHandle();
});

afterEach(async () => {
  await deleteDbs();
  localStorage.clear();
});

describe("storage - migration v0 (localStorage) -> v1", () => {
  it("imports progress, notes, preferences and clears source keys", async () => {
    localStorage.setItem("vector_progress", JSON.stringify({ completedLessons: ["l1", "l2"], completedLabs: ["lamp-12v-open-fuse"], lastRoute: "#/learning" }));
    localStorage.setItem("vector_notes", JSON.stringify({ "electrical-fundamentals": { text: "note text", updatedAt: "2026-01-01T00:00:00.000Z" } }));
    localStorage.setItem("vector_preferences", JSON.stringify({ theme: "dark", level: "beginner" }));

    await initStorage();

    expect(getProgress()).toMatchObject({ completedLessons: ["ef-l1", "ef-l2"], completedLabs: ["lamp-12v-open-fuse"], lastRoute: "#/learning" });
    expect(getNotes()).toEqual({ "electrical-fundamentals": { text: "note text", updatedAt: "2026-01-01T00:00:00.000Z" } });
    expect(getPreferences()).toEqual({ theme: "dark", level: "beginner" });

    expect(localStorage.getItem("vector_progress")).toBeNull();
    expect(localStorage.getItem("vector_notes")).toBeNull();
    expect(localStorage.getItem("vector_preferences")).toBeNull();
  });

  it("preserves bookmarks opaquely under meta", async () => {
    localStorage.setItem("vector_bookmarks", JSON.stringify([{ id: "b1" }]));
    await initStorage();
    const db = await openDB(DB_NAME, 8);
    const rec = await db.get("meta", "legacy_bookmarks");
    expect(rec).toBeTruthy();
    expect(JSON.parse((rec as any).value)).toEqual([{ id: "b1" }]);
    expect(localStorage.getItem("vector_bookmarks")).toBeNull();
  });

  it("handles corrupted progress without crashing and leaves source key", async () => {
    localStorage.setItem("vector_progress", "{not json");
    localStorage.setItem("vector_notes", JSON.stringify({ a: { text: "ok", updatedAt: "2026-01-01T00:00:00.000Z" } }));
    await initStorage();
    // corrupted progress skipped -> default progress
    expect(getProgress().completedLessons).toEqual([]);
    // source key left in place
    expect(localStorage.getItem("vector_progress")).toBe("{not json");
    // notes imported
    expect(getNotes().a.text).toBe("ok");
    // migration issues recorded
    const db = await openDB(DB_NAME, 8);
    const issues = await db.get("meta", "migration_issues");
    expect(issues).toBeTruthy();
  });

  it("handles corrupted notes shape without crashing", async () => {
    localStorage.setItem("vector_notes", JSON.stringify({ a: { text: 123 } }));
    await initStorage();
    expect(getNotes()).toEqual({});
    expect(localStorage.getItem("vector_notes")).toBe(JSON.stringify({ a: { text: 123 } }));
  });
});

describe("storage - migration v2 (existing IDB) -> v3", () => {
  it("preserves attempts and adds learner stores", async () => {
    // create a v2 database with an attempt
    const v2 = await openDB(DB_NAME, 2, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("attempts")) db.createObjectStore("attempts", { keyPath: "attemptId" });
        if (!db.objectStoreNames.contains("sessions")) db.createObjectStore("sessions", { keyPath: "sessionId" });
      },
    });
    const attempt: AttemptRecord = {
      attemptId: "a1", learnerId: "l1", scenarioId: "lamp-12v-open-fuse", scenarioVersion: "1.0.0",
      engineVersion: "0.1", startedAt: new Date().toISOString(), status: "in_progress",
      actionLog: [], measurements: [], safetyEvents: [],
    };
    await v2.put("attempts", attempt);
    v2.close();

    __resetDbHandle();
    await initStorage();

    const got = await getAttempt("a1");
    expect(got?.attemptId).toBe("a1");

    // new stores exist and usable
    setProgress({ completedLessons: ["x"], completedLabs: [], lastRoute: "#/home" });
    await new Promise((r) => setTimeout(r, 0));
    // reload from db via re-init not needed; cache reflects
    expect(getProgress().completedLessons).toEqual(["x"]);
  });
});

describe("storage - basic CRUD", () => {
  it("progress round trip via setProgress", async () => {
    await initStorage();
    setProgress({ completedLessons: ["a", "b"], completedLabs: ["lab1"], lastRoute: "#/paths" });
    await new Promise((r) => setTimeout(r, 0));
    // re-open db handle cache by re-init
    __resetDbHandle();
    await initStorage();
    expect(getProgress()).toMatchObject({ completedLessons: ["a", "b"], completedLabs: ["lab1"], lastRoute: "#/paths" });
  });

  it("notes set/delete", async () => {
    await initStorage();
    setNote("k1", "hello");
    expect(getNotes()["k1"].text).toBe("hello");
    deleteNote("k1");
    expect(getNotes()["k1"]).toBeUndefined();
  });

  it("demonstrated objectives and learner responses persist", async () => {
    await initStorage();
    addDemonstratedObjectives(["irr-obj-1", "irr-obj-4"]);
    addDemonstratedObjectives(["irr-obj-4"]);
    setLessonResponse("irr-b28", "A complete technical response.");
    __resetDbHandle();
    await initStorage();
    const p = getProgress();
    expect(p.demonstratedObjectives).toEqual(["irr-obj-1", "irr-obj-4"]);
    expect(p.responses["irr-b28"]).toContain("complete technical response");
  });

  it("preferences set", async () => {
    await initStorage();
    setPreference("foo", "bar");
    expect(getPreferences().foo).toBe("bar");
  });

  it("lab session save/get/delete", async () => {
    await initStorage();
    await saveLabSession({ sessionId: "s1", scenarioVersion: "1.0.0", attempt: { status: "in_progress" } });
    const got = await getLabSession("s1");
    expect(got?.sessionId).toBe("s1");
    await deleteLabSession("s1");
    expect(await getLabSession("s1")).toBeUndefined();
  });

  it("reset helpers clear data", async () => {
    await initStorage();
    setProgress({ completedLessons: ["a"], completedLabs: [], lastRoute: "#/home" });
    setNote("n", "t");
    setPreference("k", "v");
    await resetProgress();
    await resetNotes();
    await resetPreferences();
    expect(getProgress().completedLessons).toEqual([]);
    expect(getNotes()).toEqual({});
    expect(getPreferences()).toEqual({});
  });
});

describe("storage - export/import round trip", () => {
  it("round trips learner data", async () => {
    await initStorage();
    setProgress({ completedLessons: ["l1"], completedLabs: ["lab1"], lastRoute: "#/learning" });
    setNote("n1", "annot");
    setPreference("level", "advanced");
    const attempt: AttemptRecord = {
      attemptId: "a9", learnerId: "l9", scenarioId: "lamp-12v-open-fuse", scenarioVersion: "1.0.0",
      engineVersion: "0.1", startedAt: new Date().toISOString(), status: "in_progress",
      actionLog: [], measurements: [], safetyEvents: [],
    };
    await saveAttempt(attempt);
    await saveLabSession({ sessionId: "sess1", scenarioVersion: "1.0.0", attempt: { status: "in_progress" } });

    const payload = await exportLearnerData();
    const v = validateImport(payload);
    expect(v.ok).toBe(true);
    if (!v.ok) return;

    // wipe
    await resetAllLearnerData();
    await initStorage();
    expect(getProgress().completedLessons).toEqual([]);
    expect((await listAttempts()).length).toBe(0);

    // import
    await applyImport(v.payload);
    await initStorage();
    expect(getProgress()).toMatchObject({ completedLessons: ["l1"], completedLabs: ["lab1"], lastRoute: "#/learning" });
    expect(getNotes()["n1"].text).toBe("annot");
    expect(getPreferences().level).toBe("advanced");
    const attempts = await listAttempts();
    expect(attempts.map((a) => a.attemptId)).toContain("a9");
    const sess = await getLabSession("sess1");
    expect(sess?.sessionId).toBe("sess1");
  });

  it("rejects invalid import payload", () => {
    const res = validateImport({ foo: "bar" });
    expect(res.ok).toBe(false);
  });

  it("rejects wrong format/version", () => {
    const res = validateImport({ format: "vector-export", version: 99, exportedAt: "x", data: { progress: null, notes: [], preferences: null, attempts: [], sessions: [] } });
    expect(res.ok).toBe(false);
  });
});

describe("storage - migration edge cases", () => {
  it("v2 database preserves sessions and adds stores", async () => {
    const v2 = await openDB(DB_NAME, 2, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("attempts")) db.createObjectStore("attempts", { keyPath: "attemptId" });
        if (!db.objectStoreNames.contains("sessions")) db.createObjectStore("sessions", { keyPath: "sessionId" });
      },
    });
    await v2.put("sessions", { sessionId: "s1", scenarioVersion: "1.0.0", attempt: { status: "in_progress" } });
    v2.close();

    __resetDbHandle();
    await initStorage();

    const sess = await getLabSession("s1");
    expect(sess?.sessionId).toBe("s1");
  });

  it("migration is idempotent (re-running init does not duplicate)", async () => {
    localStorage.setItem("vector_progress", JSON.stringify({ completedLessons: ["l1"], completedLabs: [], lastRoute: "#/home" }));
    await initStorage();
    expect(getProgress().completedLessons).toEqual(["ef-l1"]);
    // second init (no localStorage left) should keep data
    __resetDbHandle();
    await initStorage();
    expect(getProgress().completedLessons).toEqual(["ef-l1"]);
  });

  it("schema version is set to current after migration", async () => {
    await initStorage();
    const db = await openDB(DB_NAME, 8);
    const rec = await db.get("meta", "schemaVersion");
    expect((rec as any)?.value).toBe(5);
  });

  it("legacy lesson identifiers are migrated to their canonical form", async () => {
    // "l1" was the identifier of the first lesson of electrical-fundamentals
    // before module and lesson identifiers were made globally unique.
    localStorage.setItem(
      "vector_progress",
      JSON.stringify({
        completedLessons: ["l1", "l5", "pv-pilot-l6"],
        completedLabs: [],
        lastRoute: "#/home",
      }),
    );
    await initStorage();
    expect(getProgress().completedLessons).toEqual(["ef-l1", "ef-l5", "pv-pilot-l5"]);
  });

  it("corrupted preferences leaves source key", async () => {
    localStorage.setItem("vector_preferences", "{bad");
    await initStorage();
    expect(localStorage.getItem("vector_preferences")).toBe("{bad");
  });

  it("valid preferences imported and cleared", async () => {
    localStorage.setItem("vector_preferences", JSON.stringify({ a: "b" }));
    await initStorage();
    expect(getPreferences()).toEqual({ a: "b" });
    expect(localStorage.getItem("vector_preferences")).toBeNull();
  });
});
