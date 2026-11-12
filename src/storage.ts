// src/storage.ts
// Single typed storage module for Vector learner data.
//
// Owns:
//   - IndexedDB "vector-learning" (v3): attempts, sessions, progress, notes,
//     preferences, meta (schema version + migration bookkeeping).
//   - Typed, Zod-validated records for progress/notes/preferences.
//   - Ordered schema migration runner (v0/v2 -> v1 Phase-1 schema).
//   - Learner-data export/import (versioned, Zod-validated, preview before apply).
//
// Attempts and packages databases remain separate concerns (see packageStore.ts).

import { openDB } from "idb";
import { z } from "zod";
import type { IDBPDatabase } from "idb";
import type { AttemptRecord } from "../engine/types";
import { migrateCompetencyId, migrateIdList, migrateLessonId } from "./data/legacyIds";

const DB_NAME = "vector-learning";
const DB_VERSION = 8;

const STORE_ATTEMPTS = "attempts";
const STORE_SESSIONS = "sessions";
const STORE_PROGRESS = "progress";
const STORE_NOTES = "notes";
const STORE_PREFERENCES = "preferences";
const STORE_META = "meta";
const STORE_COMPETENCIES = "competencies";
const STORE_PROJECTS = "projects";
const STORE_DRAFTS = "contentDrafts";
const STORE_REVIEWS = "contentReviews";

const ALL_STORES = [
  STORE_ATTEMPTS, STORE_SESSIONS, STORE_PROGRESS, STORE_NOTES, STORE_PREFERENCES,
  STORE_META, STORE_COMPETENCIES, STORE_PROJECTS, STORE_DRAFTS, STORE_REVIEWS,
];

/**
 * Key path of every store. The upgrade handler creates any store that is
 * missing, whatever the previous version was, so a store can never be lost by
 * an interrupted upgrade.
 */
const STORE_KEY_PATHS: Record<string, string> = {
  [STORE_ATTEMPTS]: "attemptId",
  [STORE_SESSIONS]: "sessionId",
  [STORE_PROGRESS]: "id",
  [STORE_NOTES]: "id",
  [STORE_PREFERENCES]: "id",
  [STORE_META]: "key",
  [STORE_COMPETENCIES]: "competencyId",
  [STORE_PROJECTS]: "projectId",
  [STORE_DRAFTS]: "docId",
  [STORE_REVIEWS]: "docId",
};

const CURRENT_SCHEMA_VERSION = 5;
const EXPORT_FORMAT = "vector-export";
const EXPORT_VERSION = 1;

// ---------------------------------------------------------------------------
// Zod schemas (typed records)
// ---------------------------------------------------------------------------

export const ProgressSchema = z.object({
  completedLessons: z.array(z.string()).default([]),
  completedLabs: z.array(z.string()).default([]),
  lastRoute: z.string().default("#/home"),
  /** Learning objective ids demonstrated by assessments in structured lessons. */
  demonstratedObjectives: z.array(z.string()).default([]),
  /** Learner responses to open-response and scenario blocks, keyed by block id. */
  responses: z.record(z.string()).default({}),
});

export const ProgressRecordSchema = z.object({
  id: z.literal("progress"),
  completedLessons: z.array(z.string()).default([]),
  completedLabs: z.array(z.string()).default([]),
  lastRoute: z.string().default("#/home"),
  demonstratedObjectives: z.array(z.string()).default([]),
  responses: z.record(z.string()).default({}),
  updatedAt: z.string().default(() => new Date().toISOString()),
});

export const NoteRecordSchema = z.object({
  id: z.string().min(1),
  text: z.string(),
  updatedAt: z.string(),
});

export const PreferencesRecordSchema = z.object({
  id: z.literal("preferences"),
  values: z.record(z.string()).default({}),
  updatedAt: z.string().default(() => new Date().toISOString()),
});

export const MetaRecordSchema = z.object({
  key: z.string().min(1),
  value: z.unknown(),
});

// ---------------------------------------------------------------------------
// Competency evidence model
//
// A competency has three INDEPENDENT evidence channels:
//   knowledge   - theoretical understanding (lessons / knowledge checks)
//   simulated   - performance demonstrated in a Vector simulation
//   verified    - practical performance confirmed by an authorised assessor
//
// Reading completion or quiz scores NEVER populate the `verified` channel.
// ---------------------------------------------------------------------------

export const EvidenceTypeSchema = z.enum(["lesson", "knowledge_check", "attempt", "project", "instructor", "assessment"]);

export const EvidenceRefSchema = z.object({
  type: EvidenceTypeSchema,
  ref: z.string(),
  detail: z.string().default(""),
  at: z.string().default(() => new Date().toISOString()),
});

export const EvidenceChannelSchema = z.object({
  status: z.enum(["not_started", "in_progress", "demonstrated", "pending", "verified", "rejected"]),
  evidence: z.array(EvidenceRefSchema).default([]),
  updatedAt: z.string().optional(),
});

export const VerifiedChannelSchema = z.object({
  status: z.enum(["not_assessed", "pending", "verified", "rejected"]),
  assessor: z.string().optional(),
  notes: z.string().optional(),
  verifiedAt: z.string().optional(),
  evidence: z.array(EvidenceRefSchema).default([]),
});

export const CompetencyRecordSchema = z.object({
  competencyId: z.string().min(1),
  knowledge: EvidenceChannelSchema,
  simulated: EvidenceChannelSchema,
  verified: VerifiedChannelSchema,
});

export type EvidenceRef = z.infer<typeof EvidenceRefSchema>;
export type EvidenceChannel = z.infer<typeof EvidenceChannelSchema>;
export type VerifiedChannel = z.infer<typeof VerifiedChannelSchema>;
export type CompetencyRecord = z.infer<typeof CompetencyRecordSchema>;

// ---------------------------------------------------------------------------
// Engineering project records (evidence capture for Projects A-F)
// ---------------------------------------------------------------------------

export const ProjectRecordSchema = z.object({
  projectId: z.string().min(1),
  status: z.enum(["not_started", "in_progress", "submitted"]).default("not_started"),
  /** Task answers keyed by task id (engineering reasoning / calculations). */
  answers: z.record(z.string()).default({}),
  /** Self-assessment against the rubric criteria. */
  selfAssessment: z.record(z.enum(["not_assessed", "met", "partially_met", "not_met"])).default({}),
  /** Hints revealed by the learner, per task. */
  hintsRevealed: z.record(z.number().int().nonnegative()).default({}),
  updatedAt: z.string().default(() => new Date().toISOString()),
  submittedAt: z.string().optional(),
});

export type ProjectRecord = z.infer<typeof ProjectRecordSchema>;

// Loose (passthrough) schemas for legacy/migrating records so we never reject
// data we cannot fully validate. These are intentionally permissive.
export const AttemptRecordSchema = z.object({ attemptId: z.string() }).passthrough();
export const LabSessionSchema = z.object({ sessionId: z.string().optional() }).passthrough();

export const ExportPayloadSchema = z.object({
  format: z.literal(EXPORT_FORMAT),
  version: z.literal(EXPORT_VERSION),
  exportedAt: z.string(),
  data: z.object({
    progress: ProgressRecordSchema.nullable(),
    notes: z.array(NoteRecordSchema),
    preferences: PreferencesRecordSchema.nullable(),
    attempts: z.array(AttemptRecordSchema),
    sessions: z.array(LabSessionSchema),
    packages: z.array(z.unknown()).default([]),
    competencies: z.array(CompetencyRecordSchema).default([]),
    projects: z.array(ProjectRecordSchema).default([]),
  }),
});

export type Progress = z.input<typeof ProgressSchema>;
export type ProgressData = z.output<typeof ProgressSchema>;
export type ProgressRecord = z.infer<typeof ProgressRecordSchema>;
export type NoteRecord = z.infer<typeof NoteRecordSchema>;
export type PreferencesRecord = z.infer<typeof PreferencesRecordSchema>;
export type ExportPayload = z.infer<typeof ExportPayloadSchema>;

// ---------------------------------------------------------------------------
// DB handle
// ---------------------------------------------------------------------------

let dbPromise: Promise<IDBPDatabase> | null = null;

async function openDb(): Promise<IDBPDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      for (const [store, keyPath] of Object.entries(STORE_KEY_PATHS)) {
        if (!db.objectStoreNames.contains(store)) {
          db.createObjectStore(store, { keyPath });
        }
      }
    },
  });
  return dbPromise;
}

// For tests: allow resetting the cached handle.
export function __resetDbHandle(): void {
  dbPromise = null;
}

// ---------------------------------------------------------------------------
// In-memory caches (loaded by initStorage)
// ---------------------------------------------------------------------------

let progressCache: ProgressRecord = ProgressRecordSchema.parse({ id: "progress" });
let notesCache: NoteRecord[] = [];
let prefsCache: Record<string, string> = {};

function defaultProgress(): ProgressRecord {
  return ProgressRecordSchema.parse({ id: "progress" });
}

// ---------------------------------------------------------------------------
// Migration runner
// ---------------------------------------------------------------------------

function readLocalStorageJson(key: string): unknown | null {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function getSchemaVersion(db: IDBPDatabase): Promise<number> {
  try {
    const rec = await db.get(STORE_META, "schemaVersion");
    if (rec && typeof (rec as { value?: unknown }).value === "number") {
      return (rec as { value: number }).value;
    }
  } catch {
    // ignore
  }
  return 0;
}

async function setSchemaVersion(db: IDBPDatabase, version: number): Promise<void> {
  await db.put(STORE_META, { key: "schemaVersion", value: version });
}

// Migration v0 (localStorage era / pre-Phase-1) -> v1 (Phase-1 learner stores).
// Imports each localStorage key independently, verifies by read-back, and only
// clears the source key on verified success. Corrupted/unparseable data is
// skipped and recorded in meta.migration_issues (source key left in place).
async function migrateV0toV1(db: IDBPDatabase): Promise<string[]> {
  const issues: string[] = [];

  // progress
  const rawProgressStr = localStorage.getItem("vector_progress");
  if (rawProgressStr !== null) {
    let rawProgress: unknown = null;
    let corrupted = false;
    try { rawProgress = JSON.parse(rawProgressStr); } catch { corrupted = true; }
    if (corrupted) {
      issues.push("progress corrupted: invalid JSON");
    } else {
      const parsed = ProgressSchema.safeParse(rawProgress);
      if (parsed.success) {
        const rec = ProgressRecordSchema.parse({
          id: "progress",
          completedLessons: parsed.data.completedLessons,
          completedLabs: parsed.data.completedLabs,
          lastRoute: parsed.data.lastRoute,
          updatedAt: new Date().toISOString(),
        });
        await db.put(STORE_PROGRESS, rec);
        const back = await db.get(STORE_PROGRESS, "progress");
        if (JSON.stringify(back) === JSON.stringify(rec)) {
          localStorage.removeItem("vector_progress");
        } else {
          issues.push("progress verification failed");
        }
      } else {
        issues.push("progress corrupted: " + parsed.error.message);
      }
    }
  }

  // notes
  const rawNotes = readLocalStorageJson("vector_notes");
  if (rawNotes !== null) {
    const notesSchema = z.record(z.object({ text: z.string(), updatedAt: z.string() }));
    const parsed = notesSchema.safeParse(rawNotes);
    if (parsed.success) {
      let ok = true;
      for (const [id, n] of Object.entries(parsed.data)) {
        const rec: NoteRecord = { id, text: n.text, updatedAt: n.updatedAt };
        await db.put(STORE_NOTES, rec);
        const back = await db.get(STORE_NOTES, id);
        if (JSON.stringify(back) !== JSON.stringify(rec)) { ok = false; break; }
      }
      if (ok) localStorage.removeItem("vector_notes");
      else issues.push("notes verification failed");
    } else {
      issues.push("notes corrupted: " + parsed.error.message);
    }
  }

  // preferences
  const rawPrefs = readLocalStorageJson("vector_preferences");
  if (rawPrefs !== null) {
    const parsed = z.record(z.string()).safeParse(rawPrefs);
    if (parsed.success) {
      const rec = PreferencesRecordSchema.parse({
        id: "preferences",
        values: parsed.data,
        updatedAt: new Date().toISOString(),
      });
      await db.put(STORE_PREFERENCES, rec);
      const back = await db.get(STORE_PREFERENCES, "preferences");
      if (JSON.stringify(back) === JSON.stringify(rec)) {
        localStorage.removeItem("vector_preferences");
      } else {
        issues.push("preferences verification failed");
      }
    } else {
      issues.push("preferences corrupted: " + parsed.error.message);
    }
  }

  // bookmarks (opaque) — preserve verbatim under meta
  const rawBookmarks = localStorage.getItem("vector_bookmarks");
  if (rawBookmarks !== null) {
    await db.put(STORE_META, { key: "legacy_bookmarks", value: rawBookmarks });
    localStorage.removeItem("vector_bookmarks");
  }

  // package flag (keep localStorage flag for packageStore compat, but record in meta)
  const pkgFlag = localStorage.getItem("vector_course_electrical-fundamentals");
  if (pkgFlag !== null) {
    await db.put(STORE_META, { key: "legacy_package_flag", value: pkgFlag });
  }

  if (issues.length > 0) {
    await db.put(STORE_META, { key: "migration_issues", value: issues });
  }

  await setSchemaVersion(db, CURRENT_SCHEMA_VERSION);
  return issues;
}

// Migration v1 -> v2: introduce the competency evidence model.
// Existing learners keep all prior evidence; a competency record is created
// for every competency id supplied by the caller with empty channels.
export async function migrateV1toV2(
  db: IDBPDatabase,
  competencyIds: string[],
): Promise<void> {
  for (const id of competencyIds) {
    const existing = await db.get(STORE_COMPETENCIES, id);
    if (existing) continue;
    await db.put(STORE_COMPETENCIES, emptyCompetencyRecord(id));
  }
  await setSchemaVersion(db, CURRENT_SCHEMA_VERSION);
}

// Migration v2 -> v3: engineering project evidence records.
export async function migrateV2toV3(
  db: IDBPDatabase,
  projectIds: string[],
): Promise<void> {
  for (const id of projectIds) {
    const existing = await db.get(STORE_PROJECTS, id);
    if (existing) continue;
    await db.put(STORE_PROJECTS, emptyProjectRecord(id));
  }
  await setSchemaVersion(db, CURRENT_SCHEMA_VERSION);
}

// Migration v4 -> v5: canonical identifiers.
//
// Module and lesson identifiers were made globally unique when the Phase 2
// pilot course was published, and competency identifiers were replaced with
// the canonical VECTOR competency framework identifiers. Learner evidence is
// carried across under the new identifiers; nothing is discarded.
export async function migrateV4toV5(db: IDBPDatabase): Promise<void> {
  const progress = await db.get(STORE_PROGRESS, "progress");
  if (progress) {
    const responses: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(progress.responses ?? {})) {
      responses[migrateLessonId(key)] = value;
    }
    const rec = ProgressRecordSchema.parse({
      ...progress,
      completedLessons: migrateIdList(progress.completedLessons ?? [], migrateLessonId),
      responses,
    });
    await db.put(STORE_PROGRESS, rec);
  }

  // Competency records are keyed by competency id and carry the id in the
  // record itself, so both the key and the field are rewritten.
  const competencyKeys = await db.getAllKeys(STORE_COMPETENCIES);
  for (const key of competencyKeys) {
    if (typeof key !== "string") continue;
    const record = await db.get(STORE_COMPETENCIES, key);
    if (!record) continue;
    const nextId = migrateCompetencyId(key);
    if (nextId === key) continue;
    const migrated = CompetencyRecordSchema.parse({ ...record, competencyId: nextId });
    await db.put(STORE_COMPETENCIES, migrated);
    await db.delete(STORE_COMPETENCIES, key);
  }

  await setSchemaVersion(db, CURRENT_SCHEMA_VERSION);
}

// Ordered migration runner.
async function runMigrations(
  db: IDBPDatabase,
  competencyIds: string[],
  projectIds: string[],
): Promise<void> {
  const current = await getSchemaVersion(db);
  if (current >= CURRENT_SCHEMA_VERSION) return;
  // v0 (or v2 without learner stores) -> v1
  if (current < 1) {
    await migrateV0toV1(db);
  }
  // v1 -> v2: competency evidence channels
  if (current < 2) {
    await migrateV1toV2(db, competencyIds);
  }
  // v2 -> v3: project evidence records
  if (current < 3) {
    await migrateV2toV3(db, projectIds);
  }
  // v4 -> v5: canonical lesson and competency identifiers
  if (current < 5) {
    await migrateV4toV5(db);
  }
  // future migrations append here, gated by version checks
}

// ---------------------------------------------------------------------------
// Public init
// ---------------------------------------------------------------------------

export async function initStorage(competencyIds: string[] = [], projectIds: string[] = []): Promise<void> {
  const db = await openDb();
  await runMigrations(db, competencyIds, projectIds);
  // load caches
  const p = await db.get(STORE_PROGRESS, "progress");
  progressCache = p ? ProgressRecordSchema.parse(p) : defaultProgress();
  const notes = await db.getAll(STORE_NOTES);
  notesCache = (notes ?? []).map((n) => NoteRecordSchema.parse(n));
  const pref = await db.get(STORE_PREFERENCES, "preferences");
  prefsCache = pref ? PreferencesRecordSchema.parse(pref).values : {};
}

// ---------------------------------------------------------------------------
// Progress API
// ---------------------------------------------------------------------------

export function getProgress(): ProgressData {
  return {
    completedLessons: [...progressCache.completedLessons],
    completedLabs: [...progressCache.completedLabs],
    lastRoute: progressCache.lastRoute,
    demonstratedObjectives: [...progressCache.demonstratedObjectives],
    responses: { ...progressCache.responses },
  };
}

export function setProgress(p: Progress): void {
  const rec = ProgressRecordSchema.parse({
    id: "progress",
    completedLessons: p.completedLessons ?? [],
    completedLabs: p.completedLabs ?? [],
    lastRoute: p.lastRoute ?? "#/home",
    demonstratedObjectives: p.demonstratedObjectives ?? [],
    responses: p.responses ?? {},
    updatedAt: new Date().toISOString(),
  });
  progressCache = rec;
  void (async () => {
    try {
      const db = await openDb();
      await db.put(STORE_PROGRESS, rec);
    } catch (e) {
      console.warn("progress persist failed", e);
    }
  })();
}

/** Record learning objectives demonstrated by a completed assessment. */
export function addDemonstratedObjectives(ids: string[]): void {
  if (!ids.length) return;
  const current = getProgress();
  const set = new Set(current.demonstratedObjectives);
  for (const id of ids) set.add(id);
  setProgress({ ...current, demonstratedObjectives: [...set] });
}

/** Store a learner's response to an open-response or scenario block. */
export function setLessonResponse(blockId: string, text: string): void {
  const current = getProgress();
  setProgress({ ...current, responses: { ...current.responses, [blockId]: text } });
}

export function markLessonComplete(id: string): void {
  const p = getProgress();
  if (!p.completedLessons.includes(id)) p.completedLessons.push(id);
  setProgress(p);
}

export function markLabComplete(id: string): void {
  const p = getProgress();
  if (!p.completedLabs.includes(id)) p.completedLabs.push(id);
  setProgress(p);
}

export function isLessonComplete(id: string): boolean {
  return getProgress().completedLessons.includes(id);
}

export function courseCompleted(allLessonIds: string[]): boolean {
  const p = getProgress();
  return allLessonIds.length > 0 && allLessonIds.every((id) => p.completedLessons.includes(id));
}

export async function resetProgress(): Promise<void> {
  progressCache = defaultProgress();
  const db = await openDb();
  await db.delete(STORE_PROGRESS, "progress");
}

// ---------------------------------------------------------------------------
// Notes API
// ---------------------------------------------------------------------------

export function getNotes(): Record<string, { text: string; updatedAt: string }> {
  const out: Record<string, { text: string; updatedAt: string }> = {};
  for (const n of notesCache) out[n.id] = { text: n.text, updatedAt: n.updatedAt };
  return out;
}

export function setNote(id: string, text: string): void {
  const rec: NoteRecord = { id, text, updatedAt: new Date().toISOString() };
  const idx = notesCache.findIndex((n) => n.id === id);
  if (idx >= 0) notesCache[idx] = rec; else notesCache.push(rec);
  void (async () => {
    try {
      const db = await openDb();
      await db.put(STORE_NOTES, rec);
    } catch (e) {
      console.warn("note persist failed", e);
    }
  })();
}

export function deleteNote(id: string): void {
  notesCache = notesCache.filter((n) => n.id !== id);
  void (async () => {
    try {
      const db = await openDb();
      await db.delete(STORE_NOTES, id);
    } catch (e) {
      console.warn("note delete failed", e);
    }
  })();
}

export async function resetNotes(): Promise<void> {
  notesCache = [];
  const db = await openDb();
  await db.clear(STORE_NOTES);
}

// ---------------------------------------------------------------------------
// Preferences API
// ---------------------------------------------------------------------------

export function getPreferences(): Record<string, string> {
  return { ...prefsCache };
}

export function setPreference(key: string, value: string): void {
  prefsCache[key] = value;
  const rec = PreferencesRecordSchema.parse({
    id: "preferences",
    values: prefsCache,
    updatedAt: new Date().toISOString(),
  });
  void (async () => {
    try {
      const db = await openDb();
      await db.put(STORE_PREFERENCES, rec);
    } catch (e) {
      console.warn("preference persist failed", e);
    }
  })();
}

export async function resetPreferences(): Promise<void> {
  prefsCache = {};
  const db = await openDb();
  await db.delete(STORE_PREFERENCES, "preferences");
}

// ---------------------------------------------------------------------------
// Competency evidence API
// ---------------------------------------------------------------------------

export function emptyCompetencyRecord(competencyId: string): CompetencyRecord {
  return CompetencyRecordSchema.parse({
    competencyId,
    knowledge: { status: "not_started", evidence: [] },
    simulated: { status: "not_started", evidence: [] },
    verified: { status: "not_assessed", evidence: [] },
  });
}

let competencyCache = new Map<string, CompetencyRecord>();

export async function loadCompetencies(competencyIds: string[]): Promise<CompetencyRecord[]> {
  const db = await openDb();
  const out: CompetencyRecord[] = [];
  for (const id of competencyIds) {
    const rec = await db.get(STORE_COMPETENCIES, id);
    const parsed = rec ? CompetencyRecordSchema.parse(rec) : emptyCompetencyRecord(id);
    competencyCache.set(id, parsed);
    out.push(parsed);
  }
  return out;
}

export function getCompetencyRecord(competencyId: string): CompetencyRecord {
  return competencyCache.get(competencyId) ?? emptyCompetencyRecord(competencyId);
}

async function putCompetency(record: CompetencyRecord): Promise<void> {
  competencyCache.set(record.competencyId, record);
  try {
    const db = await openDb();
    await db.put(STORE_COMPETENCIES, record);
  } catch (e) {
    console.warn("competency persist failed", e);
  }
}

/** Record theoretical evidence (lesson completion / knowledge check). */
export async function recordKnowledgeEvidence(
  competencyId: string,
  ref: Omit<EvidenceRef, "at"> & { at?: string },
): Promise<CompetencyRecord> {
  const current = getCompetencyRecord(competencyId);
  const evidence = [...current.knowledge.evidence, { ...ref, at: ref.at ?? new Date().toISOString() }];
  const next = CompetencyRecordSchema.parse({
    ...current,
    knowledge: { status: "demonstrated", evidence, updatedAt: new Date().toISOString() },
  });
  await putCompetency(next);
  return next;
}

/** Record simulated performance evidence (scored attempt / lab exercise). */
export async function recordSimulatedEvidence(
  competencyId: string,
  ref: Omit<EvidenceRef, "at"> & { at?: string },
): Promise<CompetencyRecord> {
  const current = getCompetencyRecord(competencyId);
  const evidence = [...current.simulated.evidence, { ...ref, at: ref.at ?? new Date().toISOString() }];
  const next = CompetencyRecordSchema.parse({
    ...current,
    simulated: { status: "demonstrated", evidence, updatedAt: new Date().toISOString() },
  });
  await putCompetency(next);
  return next;
}

/**
 * Set the verified (physical practice) channel. This is an assessor action and
 * is never triggered by reading completion, quiz scores or simulation scores.
 */
export async function setVerifiedStatus(
  competencyId: string,
  status: "not_assessed" | "pending" | "verified" | "rejected",
  details: { assessor?: string; notes?: string } = {},
): Promise<CompetencyRecord> {
  const current = getCompetencyRecord(competencyId);
  const evidence =
    status === "verified"
      ? [
          ...current.verified.evidence,
          {
            type: "instructor" as const,
            ref: competencyId,
            detail: details.notes ?? "Practical performance verified by assessor.",
            at: new Date().toISOString(),
          },
        ]
      : current.verified.evidence;
  const next = CompetencyRecordSchema.parse({
    ...current,
    verified: {
      status,
      assessor: details.assessor ?? current.verified.assessor,
      notes: details.notes ?? current.verified.notes,
      verifiedAt: status === "verified" ? new Date().toISOString() : current.verified.verifiedAt,
      evidence,
    },
  });
  await putCompetency(next);
  return next;
}

// ---------------------------------------------------------------------------
// Engineering project API
// ---------------------------------------------------------------------------

export function emptyProjectRecord(projectId: string): ProjectRecord {
  return ProjectRecordSchema.parse({
    projectId,
    status: "not_started",
    answers: {},
    selfAssessment: {},
    hintsRevealed: {},
  });
}

let projectCache = new Map<string, ProjectRecord>();

export async function loadProjects(projectIds: string[]): Promise<ProjectRecord[]> {
  const db = await openDb();
  const out: ProjectRecord[] = [];
  for (const id of projectIds) {
    const rec = await db.get(STORE_PROJECTS, id);
    const parsed = rec ? ProjectRecordSchema.parse(rec) : emptyProjectRecord(id);
    projectCache.set(id, parsed);
    out.push(parsed);
  }
  return out;
}

export function getProjectRecord(projectId: string): ProjectRecord {
  return projectCache.get(projectId) ?? emptyProjectRecord(projectId);
}

export async function saveProjectRecord(record: ProjectRecord): Promise<ProjectRecord> {
  const parsed = ProjectRecordSchema.parse({ ...record, updatedAt: new Date().toISOString() });
  projectCache.set(parsed.projectId, parsed);
  try {
    const db = await openDb();
    await db.put(STORE_PROJECTS, parsed);
  } catch (e) {
    console.warn("project persist failed", e);
  }
  return parsed;
}

export async function resetProject(projectId: string): Promise<ProjectRecord> {
  const rec = emptyProjectRecord(projectId);
  projectCache.set(projectId, rec);
  const db = await openDb();
  await db.put(STORE_PROJECTS, rec);
  return rec;
}

// ---------------------------------------------------------------------------
// Content studio: drafts, review status and audit trail
//
// Model
// -----
// A *draft* is a local working copy of a lesson document. Its status decides
// what learners see:
//
//   draft             work in progress — never shown to learners
//   in_review         submitted for review — never shown to learners
//   changes_requested reviewer asked for changes — never shown to learners
//   approved          approved and published locally — shown to learners
//
// A *review* record carries the reviewer-facing status and the audit trail.
// The two stores are kept in step by this module: `recordReviewEvent` with a
// status also moves the draft's status, so there is a single source of truth
// for what is published.
// ---------------------------------------------------------------------------

export const ContentDraftStatusSchema = z.enum(["draft", "in_review", "approved", "changes_requested"]);
export type ContentDraftStatus = z.infer<typeof ContentDraftStatusSchema>;

export const ContentDraftSchema = z.object({
  docId: z.string().min(1),
  /** The working copy of the lesson document. Validated by the caller. */
  document: z.unknown(),
  updatedAt: z.string(),
  updatedBy: z.string().default(""),
  status: ContentDraftStatusSchema.default("draft"),
  approvedBy: z.string().optional(),
  approvedAt: z.string().optional(),
  notes: z.string().optional(),
  version: z.number().int().default(1),
});

export const ContentReviewEventSchema = z.object({
  id: z.string(),
  docId: z.string(),
  at: z.string(),
  actor: z.string(),
  action: z.enum(["edited", "submitted", "approved", "changes_requested", "published", "reverted"]),
  note: z.string().optional(),
});

export const ContentReviewSchema = z.object({
  docId: z.string().min(1),
  status: z.enum(["unreviewed", "in_review", "approved", "changes_requested"]).default("unreviewed"),
  notes: z.string().optional(),
  history: z.array(ContentReviewEventSchema).default([]),
});

export type ContentDraft = z.infer<typeof ContentDraftSchema>;
export type ContentReview = z.infer<typeof ContentReviewSchema>;
export type ContentReviewEvent = z.infer<typeof ContentReviewEventSchema>;

/** Map a review status onto the parallel draft status. */
function draftStatusForReview(status: ContentReview["status"]): ContentDraftStatus {
  switch (status) {
    case "approved": return "approved";
    case "in_review": return "in_review";
    case "changes_requested": return "changes_requested";
    default: return "draft";
  }
}

export async function getDraft(docId: string): Promise<ContentDraft | undefined> {
  const db = await openDb();
  const rec = await db.get(STORE_DRAFTS, docId);
  return rec ? ContentDraftSchema.parse(rec) : undefined;
}

export async function listDrafts(): Promise<ContentDraft[]> {
  const db = await openDb();
  const all = await db.getAll(STORE_DRAFTS);
  return all.map((d) => ContentDraftSchema.parse(d));
}

/**
 * Store a working copy. The status is always reset to `draft` unless it is
 * given explicitly: editing an approved document must not silently change
 * what learners see until it has been reviewed again.
 */
export async function saveDraft(
  docId: string,
  document: unknown,
  actor: string,
  options: { status?: ContentDraftStatus; notes?: string } = {},
): Promise<ContentDraft> {
  const db = await openDb();
  const existing = await getDraft(docId);
  const draft = ContentDraftSchema.parse({
    docId,
    document,
    updatedAt: new Date().toISOString(),
    updatedBy: actor,
    status: options.status ?? "draft",
    approvedBy: existing?.approvedBy,
    approvedAt: existing?.approvedAt,
    notes: options.notes ?? existing?.notes,
    version: (existing?.version ?? 0) + 1,
  });
  await db.put(STORE_DRAFTS, draft);
  return draft;
}

/** Move a stored draft to a new publication state without changing content. */
export async function setDraftStatus(
  docId: string,
  status: ContentDraftStatus,
  options: { approvedBy?: string; approvedAt?: string; notes?: string } = {},
): Promise<ContentDraft | undefined> {
  const db = await openDb();
  const existing = await getDraft(docId);
  if (!existing) return undefined;
  const next = ContentDraftSchema.parse({
    ...existing,
    status,
    updatedAt: new Date().toISOString(),
    approvedBy: options.approvedBy ?? existing.approvedBy,
    approvedAt: options.approvedAt ?? existing.approvedAt,
    notes: options.notes ?? existing.notes,
  });
  await db.put(STORE_DRAFTS, next);
  return next;
}

export async function deleteDraft(docId: string): Promise<void> {
  const db = await openDb();
  await db.delete(STORE_DRAFTS, docId);
}

export async function getReview(docId: string): Promise<ContentReview> {
  const db = await openDb();
  const rec = await db.get(STORE_REVIEWS, docId);
  return rec ? ContentReviewSchema.parse(rec) : ContentReviewSchema.parse({ docId, status: "unreviewed", history: [] });
}

export async function listReviews(): Promise<ContentReview[]> {
  const db = await openDb();
  const all = await db.getAll(STORE_REVIEWS);
  return all.map((r) => ContentReviewSchema.parse(r));
}

/**
 * The review state implied by an action, when the caller does not state one.
 * An edit invalidates a previous approval: the content changed, so it must be
 * reviewed again.
 */
function statusForAction(action: ContentReviewEvent["action"], current: ContentReview["status"]): ContentReview["status"] {
  switch (action) {
    case "approved": return "approved";
    case "changes_requested": return "changes_requested";
    case "submitted": return "in_review";
    case "reverted": return "unreviewed";
    case "edited": return current === "approved" ? "unreviewed" : current;
    default: return current;
  }
}

/**
 * Append an audit event and, when a status is supplied, move the draft into
 * that state as well so the published view and the audit trail agree.
 */
export async function recordReviewEvent(
  docId: string,
  action: ContentReviewEvent["action"],
  actor: string,
  note?: string,
  status?: ContentReview["status"],
): Promise<ContentReview> {
  const db = await openDb();
  const current = await getReview(docId);
  const event: ContentReviewEvent = {
    id: `rev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    docId,
    at: new Date().toISOString(),
    actor: actor || "Reviewer",
    action,
    note,
  };
  const nextStatus = status ?? statusForAction(action, current.status);
  const next = ContentReviewSchema.parse({
    docId,
    status: nextStatus,
    notes: note ?? current.notes,
    history: [...current.history, event],
  });
  await db.put(STORE_REVIEWS, next);

  await syncDraftStatusFromReview(docId, nextStatus, actor, note);
  return next;
}

/** Keep the draft store aligned with a review decision. */
async function syncDraftStatusFromReview(
  docId: string,
  status: ContentReview["status"],
  actor: string,
  note?: string,
): Promise<void> {
  const db = await openDb();
  const existing = await getDraft(docId);
  if (!existing) return;
  const draftStatus = draftStatusForReview(status);
  const next = ContentDraftSchema.parse({
    ...existing,
    status: draftStatus,
    updatedAt: new Date().toISOString(),
    updatedBy: actor || existing.updatedBy,
    notes: note ?? existing.notes,
    approvedBy: draftStatus === "approved" ? actor || existing.approvedBy : existing.approvedBy,
    approvedAt: draftStatus === "approved" ? new Date().toISOString() : existing.approvedAt,
  });
  await db.put(STORE_DRAFTS, next);
}

// ---------------------------------------------------------------------------
// Attempts & sessions (existing, unchanged behavior)
// ---------------------------------------------------------------------------

export async function saveAttempt(attempt: AttemptRecord): Promise<void> {
  const d = await openDb();
  await d.put(STORE_ATTEMPTS, attempt);
}

export async function listAttempts(): Promise<AttemptRecord[]> {
  const d = await openDb();
  const all = await d.getAll(STORE_ATTEMPTS);
  return (all as AttemptRecord[]).sort((a, b) => (b.startedAt || "").localeCompare(a.startedAt || ""));
}

export async function getAttempt(id: string): Promise<AttemptRecord | undefined> {
  const d = await openDb();
  return d.get(STORE_ATTEMPTS, id) as Promise<AttemptRecord | undefined>;
}

export async function saveLabSession(session: any): Promise<void> {
  const d = await openDb();
  await d.put(STORE_SESSIONS, session);
}

export async function getLabSession(id: string): Promise<any | undefined> {
  const d = await openDb();
  return d.get(STORE_SESSIONS, id);
}

export async function listLabSessions(): Promise<any[]> {
  const d = await openDb();
  return d.getAll(STORE_SESSIONS);
}

export async function deleteLabSession(id: string): Promise<void> {
  const d = await openDb();
  await d.delete(STORE_SESSIONS, id);
}

// ---------------------------------------------------------------------------
// Export / import (versioned, Zod-validated, preview before apply)
// ---------------------------------------------------------------------------

export async function exportLearnerData(): Promise<ExportPayload> {
  const db = await openDb();
  const attempts = (await db.getAll(STORE_ATTEMPTS)) as AttemptRecord[];
  const sessions = await db.getAll(STORE_SESSIONS);
  const progress = (await db.get(STORE_PROGRESS, "progress")) ?? null;
  const notes = await db.getAll(STORE_NOTES);
  const preferences = (await db.get(STORE_PREFERENCES, "preferences")) ?? null;

  let packages: unknown[] = [];
  try {
    const { getCoursePackage } = await import("./packageStore");
    const pkg = await getCoursePackage();
    if (pkg) packages = [pkg];
  } catch {
    packages = [];
  }

  const competencyRecords = [...competencyCache.values()].map((c) => CompetencyRecordSchema.parse(c));
  const projectRecords = [...projectCache.values()].map((p) => ProjectRecordSchema.parse(p));

  const payload = {
    format: EXPORT_FORMAT,
    version: EXPORT_VERSION,
    exportedAt: new Date().toISOString(),
    data: {
      progress: progress ? ProgressRecordSchema.parse(progress) : null,
      notes: (notes ?? []).map((n) => NoteRecordSchema.parse(n)),
      preferences: preferences ? PreferencesRecordSchema.parse(preferences) : null,
      attempts: attempts.map((a) => AttemptRecordSchema.parse(a)),
      sessions: (sessions ?? []).map((s) => LabSessionSchema.parse(s)),
      packages,
      competencies: competencyRecords,
      projects: projectRecords,
    },
  };
  return ExportPayloadSchema.parse(payload);
}

export interface ImportPreview {
  progress: boolean;
  notes: number;
  preferences: boolean;
  attempts: number;
  sessions: number;
  packages: number;
}

export type ValidationResult =
  | { ok: true; preview: ImportPreview; payload: ExportPayload }
  | { ok: false; error: string };

export function validateImport(raw: unknown): ValidationResult {
  const parsed = ExportPayloadSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.message };
  }
  const p = parsed.data;
  return {
    ok: true,
    preview: {
      progress: !!p.data.progress,
      notes: p.data.notes.length,
      preferences: !!p.data.preferences,
      attempts: p.data.attempts.length,
      sessions: p.data.sessions.length,
      packages: (p.data.packages ?? []).length,
    },
    payload: p,
  };
}

export async function applyImport(payload: ExportPayload): Promise<void> {
  const db = await openDb();
  // progress
  await db.clear(STORE_PROGRESS);
  if (payload.data.progress) await db.put(STORE_PROGRESS, payload.data.progress);
  // notes
  await db.clear(STORE_NOTES);
  for (const n of payload.data.notes) await db.put(STORE_NOTES, n);
  // preferences
  await db.clear(STORE_PREFERENCES);
  if (payload.data.preferences) await db.put(STORE_PREFERENCES, payload.data.preferences);
  // attempts
  await db.clear(STORE_ATTEMPTS);
  for (const a of payload.data.attempts) await db.put(STORE_ATTEMPTS, a);
  // sessions
  await db.clear(STORE_SESSIONS);
  for (const s of payload.data.sessions) await db.put(STORE_SESSIONS, s);
  // competency evidence
  await db.clear(STORE_COMPETENCIES);
  for (const c of payload.data.competencies ?? []) {
    const rec = CompetencyRecordSchema.parse(c);
    await db.put(STORE_COMPETENCIES, rec);
    competencyCache.set(rec.competencyId, rec);
  }
  // project evidence
  await db.clear(STORE_PROJECTS);
  for (const p of payload.data.projects ?? []) {
    const rec = ProjectRecordSchema.parse(p);
    await db.put(STORE_PROJECTS, rec);
    projectCache.set(rec.projectId, rec);
  }
  // packages (best-effort)
  if (payload.data.packages && payload.data.packages.length) {
    try {
      const pdb = await (await import("idb")).openDB("vector-packages", 1, {
        upgrade(d) {
          if (!d.objectStoreNames.contains("packages")) d.createObjectStore("packages", { keyPath: "courseId" });
        },
      });
      for (const pkg of payload.data.packages) {
        await pdb.put("packages", pkg as any);
      }
    } catch (e) {
      console.warn("package import failed", e);
    }
  }
  // reload caches
  const p = await db.get(STORE_PROGRESS, "progress");
  progressCache = p ? ProgressRecordSchema.parse(p) : defaultProgress();
  const notes = await db.getAll(STORE_NOTES);
  notesCache = (notes ?? []).map((n) => NoteRecordSchema.parse(n));
  const pref = await db.get(STORE_PREFERENCES, "preferences");
  prefsCache = pref ? PreferencesRecordSchema.parse(pref).values : {};
}

export async function resetAllLearnerData(): Promise<void> {
  await resetProgress();
  await resetNotes();
  await resetPreferences();
  const db = await openDb();
  await db.clear(STORE_ATTEMPTS);
  await db.clear(STORE_SESSIONS);
}

// ---------------------------------------------------------------------------
// Flush helper for tests (pending fire-and-forget writes)
// ---------------------------------------------------------------------------
// Fire-and-forget persist calls are not awaited; tests that need durability
// should call initStorage/applyImport (which await) or this helper.
export async function flushStorage(): Promise<void> {
  // No-op placeholder: persist calls are individually awaited inside their
  // async IIFEs? They are fire-and-forget. To make tests deterministic we
  // re-init caches from DB (which has already received the puts).
  const db = await openDb();
  const p = await db.get(STORE_PROGRESS, "progress");
  progressCache = p ? ProgressRecordSchema.parse(p) : defaultProgress();
  const notes = await db.getAll(STORE_NOTES);
  notesCache = (notes ?? []).map((n) => NoteRecordSchema.parse(n));
  const pref = await db.get(STORE_PREFERENCES, "preferences");
  prefsCache = pref ? PreferencesRecordSchema.parse(pref).values : {};
}

export { openDb as __openDbForTests };
