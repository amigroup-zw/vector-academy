// Shared helpers for the early-access Vercel serverless functions.
// Uses Vercel KV (Upstash Redis) via its REST API so no extra dependency
// is required.

export function kvConfigured(): boolean {
  return Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);
}

export async function kv(command: unknown[]): Promise<unknown> {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) throw new Error("KV is not configured");
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
  });
  const data = (await res.json().catch(() => ({}))) as { result?: unknown; error?: string };
  if (!res.ok) throw new Error(data.error || res.statusText);
  return data.result;
}

export async function kvPipeline(commands: unknown[][]): Promise<unknown[]> {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) throw new Error("KV is not configured");
  const res = await fetch(`${url}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(commands),
  });
  const data = (await res.json().catch(() => ({}))) as { result?: unknown[]; error?: string } | unknown[];
  if (!res.ok) throw new Error((data as { error?: string }).error || res.statusText);
  if (Array.isArray(data)) return data.map((d) => (d as { result?: unknown }).result);
  return (data as { result?: unknown[] }).result ?? [];
}

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;

export function isValidEmail(value: string): boolean {
  const email = normalizeEmail(value);
  if (email.length === 0 || email.length > 254) return false;
  if (!EMAIL_REGEX.test(email)) return false;
  const labels = email.split("@")[1]?.split(".") ?? [];
  if (labels.length < 2) return false;
  for (const label of labels) {
    if (label.length === 0 || label.length > 63) return false;
    if (label.startsWith("-") || label.endsWith("-")) return false;
  }
  return true;
}

export function generateToken(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID().replaceAll("-", "");
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export interface Subscriber {
  email: string;
  createdAt: string;
  consent: true;
  source?: string;
  status: "active" | "unsubscribed";
  unsubscribedAt?: string;
  launchEmailStatus?: "pending" | "sent" | "failed" | "bounced";
  launchEmailSentAt?: string;
  launchEmailError?: string;
  unsubscribeToken: string;
}

export const SUBS_SET = "ea:subs";

export function subKey(email: string): string {
  return `ea:sub:${email}`;
}