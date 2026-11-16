// Client for the Vector early-access backend (Vercel serverless functions).
// Falls back to local IndexedDB storage when the API is unavailable, so the
// page keeps working in pure static/preview environments.

import * as local from "./storage";

export interface ApiSubscriber {
  email: string;
  createdAt: string;
  consent: true;
  status?: "active" | "unsubscribed";
  unsubscribeToken?: string;
  launchEmailStatus?: string;
  launchEmailSentAt?: string;
}

export async function apiSubscribe(input: { email: string; consent: boolean; source?: string; company?: string }): Promise<
  | { ok: true; subscriber: ApiSubscriber; duplicate: false }
  | { ok: false; reason: "duplicate"; subscriber: ApiSubscriber }
  | { ok: false; reason: string }
> {
  try {
    const res = await fetch("/api/early-access/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 503 || data.reason === "storage_not_configured") {
      throw new Error("storage_not_configured");
    }
    if (data && data.ok === true) {
      return { ok: true, subscriber: data.subscriber, duplicate: false };
    }
    if (data && data.reason === "duplicate") {
      return { ok: false, reason: "duplicate", subscriber: data.subscriber };
    }
    if (data && data.reason) {
      return { ok: false, reason: data.reason };
    }
    // Fallback to local storage.
    const r = await local.subscribe({ email: input.email, consent: input.consent, source: input.source });
    if (r.ok) return { ok: true, subscriber: r.subscriber as ApiSubscriber, duplicate: false };
    if (r.reason === "duplicate") return { ok: false, reason: "duplicate", subscriber: r.subscriber as ApiSubscriber };
    return { ok: false, reason: r.reason };
  } catch {
    const r = await local.subscribe({ email: input.email, consent: input.consent, source: input.source });
    if (r.ok) return { ok: true, subscriber: r.subscriber as ApiSubscriber, duplicate: false };
    if (r.reason === "duplicate") return { ok: false, reason: "duplicate", subscriber: r.subscriber as ApiSubscriber };
    return { ok: false, reason: r.reason };
  }
}

export async function apiListSubscribers(token?: string): Promise<ApiSubscriber[]> {
  try {
    const url = token ? `/api/early-access/subscribers?token=${encodeURIComponent(token)}` : "/api/early-access/subscribers";
    const res = await fetch(url, { headers: token ? { "x-admin-token": token } : {} });
    if (!res.ok) throw new Error("list failed");
    const data = await res.json();
    return (data.subscribers || []) as ApiSubscriber[];
  } catch {
    return (await local.listSubscribers({ status: "all" })) as ApiSubscriber[];
  }
}

export async function apiUnsubscribe(email: string, token?: string): Promise<boolean> {
  try {
    const res = await fetch("/api/early-access/unsubscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, token }),
    });
    if (res.ok) return true;
    // fallback
    return local.unsubscribe(email, token);
  } catch {
    return local.unsubscribe(email, token);
  }
}

export async function apiSendLaunch(payload: { token?: string; subject?: string; headline?: string; bodyText?: string; baseUrl?: string }): Promise<unknown> {
  const res = await fetch("/api/early-access/send-launch", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(payload.token ? { "x-admin-token": payload.token } : {}),
    },
    body: JSON.stringify(payload),
  });
  return res.json();
}