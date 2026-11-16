import "fake-indexeddb/auto";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { IDBFactory } from "fake-indexeddb";

import { __resetDbCache } from "../src/earlyAccess/storage";
import * as EA from "../src/earlyAccess/storage";
import { validateRegistration, normalizeEmail, isValidEmail } from "../src/earlyAccess/validation";
import { checkRateLimit, recordAttempt, resetRateLimit } from "../src/earlyAccess/rateLimit";

const DB_NAME = "vector-early-access";

async function deleteDb() {
  await new Promise<void>((resolve) => {
    const req = indexedDB.deleteDatabase(DB_NAME);
    req.onsuccess = () => resolve();
    req.onerror = () => resolve();
    req.onblocked = () => resolve();
  });
}

beforeEach(async () => {
  (globalThis as any).indexedDB = new IDBFactory();
  await deleteDb();
  __resetDbCache();
  resetRateLimit();
});

afterEach(async () => {
  await deleteDb();
  __resetDbCache();
});

describe("early access validation", () => {
  it("normalizes and validates email", () => {
    expect(normalizeEmail("  Foo@Bar.com ")).toBe("foo@bar.com");
    expect(isValidEmail("foo@bar.com")).toBe(true);
    expect(isValidEmail("not-an-email")).toBe(false);
  });

  it("requires consent", () => {
    const r = validateRegistration({ email: "a@b.com", consent: false });
    expect(r.ok).toBe(false);
    expect(r.errors.consent).toBeTruthy();
  });

  it("rejects honeypot", () => {
    const r = validateRegistration({ email: "a@b.com", consent: true, company: "spam" });
    expect(r.ok).toBe(false);
    expect(r.errors.bot).toBeTruthy();
  });
});

describe("early access storage", () => {
  it("stores a subscriber", async () => {
    const res = await EA.subscribe({ email: "Test@Example.com", consent: true });
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.subscriber.email).toBe("test@example.com");
    const got = await EA.getSubscriber("test@example.com");
    expect(got?.email).toBe("test@example.com");
  });

  it("prevents duplicates", async () => {
    await EA.subscribe({ email: "dup@example.com", consent: true });
    const res = await EA.subscribe({ email: "DUP@example.com", consent: true });
    expect(res.ok).toBe(false);
    if (!res.ok && res.reason === "duplicate") expect(res.subscriber.email).toBe("dup@example.com");
  });

  it("rejects invalid email", async () => {
    const res = await EA.subscribe({ email: "bad", consent: true });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.reason).toBe("invalid_email");
  });

  it("requires consent", async () => {
    const res = await EA.subscribe({ email: "a@b.com", consent: false as any });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.reason).toBe("consent_required");
  });

  it("unsubscribes", async () => {
    const res = await EA.subscribe({ email: "u@example.com", consent: true });
    expect(res.ok).toBe(true);
    if (res.ok) {
      const ok = await EA.unsubscribe("u@example.com", res.subscriber.unsubscribeToken);
      expect(ok).toBe(true);
      const list = await EA.listSubscribers({ status: "active" });
      expect(list.find((s) => s.email === "u@example.com")).toBeUndefined();
    }
  });

  it("exports csv", async () => {
    await EA.subscribe({ email: "c@example.com", consent: true });
    const subs = await EA.listSubscribers({ status: "all" });
    const csv = EA.toCsv(subs);
    expect(csv).toContain("c@example.com");
    expect(csv.split("\r\n").length).toBeGreaterThan(1);
  });

  it("counts", async () => {
    await EA.subscribe({ email: "x@example.com", consent: true });
    const c = await EA.countSubscribers();
    expect(c.total).toBe(1);
    expect(c.active).toBe(1);
  });
});

describe("rate limit", () => {
  it("allows then blocks after max", () => {
    for (let i = 0; i < 5; i++) recordAttempt();
    const r = checkRateLimit();
    expect(r.allowed).toBe(false);
  });
});