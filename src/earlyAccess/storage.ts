// Persistent storage for early-access subscribers.
//
// Uses IndexedDB (already a project dependency via `idb`) so submissions
// survive reloads and browser restarts. The store is keyed by the normalised
// email address, which gives duplicate prevention for free.

import { openDB } from "idb";
import type { IDBPDatabase } from "idb";
import { z } from "zod";
import { normalizeEmail, isValidEmail } from "./validation";

const DB_NAME = "vector-early-access";
const DB_VERSION = 1;
const STORE = "subscribers";

export const SubscriberStatusSchema = z.enum(["active", "unsubscribed"]);
export const LaunchEmailStatusSchema = z.enum(["pending", "sent", "failed", "bounced"]);

export const EarlyAccessSubscriberSchema = z.object({
  email: z.string().email(),
  createdAt: z.string(),
  consent: z.literal(true),
  source: z.string().optional(),
  status: SubscriberStatusSchema.default("active"),
  unsubscribedAt: z.string().optional(),
  launchEmailStatus: LaunchEmailStatusSchema.optional(),
  launchEmailSentAt: z.string().optional(),
  launchEmailError: z.string().optional(),
  // Opaque token used for one-click unsubscribe links in launch emails.
  unsubscribeToken: z.string().optional(),
});

export type EarlyAccessSubscriber = z.infer<typeof EarlyAccessSubscriberSchema>;

export interface AddSubscriberResult {
  ok: true;
  subscriber: EarlyAccessSubscriber;
  duplicate: false;
}

export interface DuplicateSubscriberResult {
  ok: false;
  reason: "duplicate";
  subscriber: EarlyAccessSubscriber;
}

export interface InvalidSubscriberResult {
  ok: false;
  reason: "invalid_email" | "consent_required";
}

export type SubscribeResult = AddSubscriberResult | DuplicateSubscriberResult | InvalidSubscriberResult;

let dbPromise: Promise<IDBPDatabase> | null = null;

function getDb(): Promise<IDBPDatabase> {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE)) {
          const store = db.createObjectStore(STORE, { keyPath: "email" });
          store.createIndex("createdAt", "createdAt");
          store.createIndex("status", "status");
        }
      },
    });
  }
  return dbPromise;
}

// Test hook: allow resetting the cached connection (used by tests).
export function __resetDbCache(): void {
  dbPromise = null;
}

export async function getSubscriber(email: string): Promise<EarlyAccessSubscriber | undefined> {
  const db = await getDb();
  const key = normalizeEmail(email);
  const record = await db.get(STORE, key);
  if (!record) return undefined;
  const parsed = EarlyAccessSubscriberSchema.safeParse(record);
  return parsed.success ? parsed.data : undefined;
}

export async function subscribe(input: {
  email: string;
  consent: boolean;
  source?: string;
}): Promise<SubscribeResult> {
  if (!isValidEmail(input.email)) {
    return { ok: false, reason: "invalid_email" };
  }
  if (input.consent !== true) {
    return { ok: false, reason: "consent_required" };
  }
  const email = normalizeEmail(input.email);
  const db = await getDb();
  const existing = await db.get(STORE, email);
  if (existing) {
    const parsed = EarlyAccessSubscriberSchema.safeParse(existing);
    const subscriber = parsed.success ? parsed.data : (existing as EarlyAccessSubscriber);
    return { ok: false, reason: "duplicate", subscriber };
  }
  const subscriber: EarlyAccessSubscriber = {
    email,
    createdAt: new Date().toISOString(),
    consent: true,
    source: input.source,
    status: "active",
    launchEmailStatus: "pending",
    unsubscribeToken: generateToken(),
  };
  const validated = EarlyAccessSubscriberSchema.parse(subscriber);
  await db.put(STORE, validated);
  return { ok: true, subscriber: validated, duplicate: false };
}

export async function unsubscribe(email: string, token?: string): Promise<boolean> {
  const db = await getDb();
  const key = normalizeEmail(email);
  const existing = await db.get(STORE, key);
  if (!existing) return false;
  const parsed = EarlyAccessSubscriberSchema.safeParse(existing);
  const record = parsed.success ? parsed.data : (existing as EarlyAccessSubscriber);
  if (token && record.unsubscribeToken && token !== record.unsubscribeToken) {
    return false;
  }
  const updated: EarlyAccessSubscriber = {
    ...record,
    status: "unsubscribed",
    unsubscribedAt: new Date().toISOString(),
  };
  await db.put(STORE, EarlyAccessSubscriberSchema.parse(updated));
  return true;
}

export async function listSubscribers(options?: {
  status?: "active" | "unsubscribed" | "all";
}): Promise<EarlyAccessSubscriber[]> {
  const db = await getDb();
  const all = (await db.getAll(STORE)) as EarlyAccessSubscriber[];
  const parsed = all
    .map((r) => EarlyAccessSubscriberSchema.safeParse(r))
    .filter((r) => r.success)
    .map((r) => (r as { data: EarlyAccessSubscriber }).data);
  const status = options?.status ?? "all";
  if (status === "all") return parsed;
  return parsed.filter((s) => s.status === status);
}

export async function countSubscribers(): Promise<{ total: number; active: number; unsubscribed: number }> {
  const all = await listSubscribers({ status: "all" });
  return {
    total: all.length,
    active: all.filter((s) => s.status === "active").length,
    unsubscribed: all.filter((s) => s.status === "unsubscribed").length,
  };
}

export function toCsv(subscribers: EarlyAccessSubscriber[]): string {
  const header = "email,createdAt,consent,status,source,launchEmailStatus,launchEmailSentAt";
  const rows = subscribers.map((s) =>
    [
      csvEscape(s.email),
      csvEscape(s.createdAt),
      s.consent ? "true" : "false",
      csvEscape(s.status ?? "active"),
      csvEscape(s.source ?? ""),
      csvEscape(s.launchEmailStatus ?? ""),
      csvEscape(s.launchEmailSentAt ?? ""),
    ].join(","),
  );
  return [header, ...rows].join("\r\n");
}

function csvEscape(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replaceAll('"', '""')}"`;
  }
  return value;
}

export function downloadText(filename: string, content: string, mime = "text/plain"): void {
  if (typeof document === "undefined") return;
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function generateToken(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID().replaceAll("-", "");
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export async function updateLaunchStatus(
  email: string,
  status: "pending" | "sent" | "failed" | "bounced",
  details?: { sentAt?: string; error?: string },
): Promise<void> {
  const db = await getDb();
  const key = normalizeEmail(email);
  const existing = await db.get(STORE, key);
  if (!existing) return;
  const parsed = EarlyAccessSubscriberSchema.safeParse(existing);
  const record = parsed.success ? parsed.data : (existing as EarlyAccessSubscriber);
  const updated: EarlyAccessSubscriber = {
    ...record,
    launchEmailStatus: status,
    launchEmailSentAt: details?.sentAt ?? (status === "sent" ? new Date().toISOString() : record.launchEmailSentAt),
    launchEmailError: details?.error,
  };
  await db.put(STORE, EarlyAccessSubscriberSchema.parse(updated));
}

export function buildUnsubscribeUrl(email: string, token: string, baseUrl?: string): string {
  const base = baseUrl ?? (typeof window !== "undefined" ? window.location.origin : "");
  const params = new URLSearchParams({ email, token });
  return `${base}/early-access.html?unsubscribe=1&${params.toString()}`;
}