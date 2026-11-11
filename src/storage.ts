import { openDB } from "idb";
import type { AttemptRecord } from "../engine/types";

const DB_NAME = "vector-learning";
const STORE = "attempts";

async function db() {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "attemptId" });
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
  return d.getAll(STORE);
}

export async function getAttempt(id: string): Promise<AttemptRecord | undefined> {
  const d = await db();
  return d.get(STORE, id);
}