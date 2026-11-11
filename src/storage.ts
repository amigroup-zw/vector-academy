import { openDB } from "idb";
import type { AttemptRecord } from "../engine/types";

const DB_NAME = "vector-learning";
const STORE = "attempts";
const SESSION_STORE = "sessions";

async function db() {
  return openDB(DB_NAME, 2, {
    upgrade(db, oldVersion) {
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "attemptId" });
      }
      if (oldVersion < 2 && !db.objectStoreNames.contains(SESSION_STORE)) {
        db.createObjectStore(SESSION_STORE, { keyPath: "sessionId" });
      }
    },
  });
}

export async function saveAttempt(attempt: AttemptRecord): Promise<void> {
  const d = await db();
  await d.put(STORE, attempt);
}

export async function listAttempts(): Promise<AttemptRecord[]> {
  const d = await db();
  const all = await d.getAll(STORE);
  return all.sort((a, b) => (b.startedAt || "").localeCompare(a.startedAt || ""));
}

export async function getAttempt(id: string): Promise<AttemptRecord | undefined> {
  const d = await db();
  return d.get(STORE, id);
}

export async function saveLabSession(session: any): Promise<void> {
  const d = await db();
  await d.put(SESSION_STORE, session);
}
export async function getLabSession(id: string): Promise<any | undefined> {
  const d = await db();
  return d.get(SESSION_STORE, id);
}
export async function listLabSessions(): Promise<any[]> {
  const d = await db();
  return d.getAll(SESSION_STORE);
}
export async function deleteLabSession(id: string): Promise<void> {
  const d = await db();
  await d.delete(SESSION_STORE, id);
}