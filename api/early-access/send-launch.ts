import { kv, kvConfigured, SUBS_SET, subKey, generateToken, isValidEmail } from "./kv.js";

const DEFAULT_SUBJECT = "Vector is now available — early access";
const DEFAULT_HEADLINE = "Vector is now available";
const DEFAULT_BODY = "Vector — engineering knowledge, applied — is now available.";
const DEFAULT_BASE_URL = "https://vector-academy-rust.vercel.app";

function isAdmin(req: any): boolean {
  const token = process.env.EARLY_ACCESS_ADMIN_TOKEN;
  if (!token) {
    return process.env.VERCEL_ENV !== "production" && process.env.NODE_ENV !== "production";
  }
  const provided = req.headers["x-admin-token"] || (req.query && req.query.token);
  return typeof provided === "string" && provided === token;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case "&": return "&amp;";
      case "<": return "&lt;";
      case ">": return "&gt;";
      case '"': return "&quot;";
      default: return "&#39;";
    }
  });
}

function clampText(value: unknown, fallback: string, max: number): string {
  if (typeof value !== "string" || value.trim().length === 0) return fallback;
  return value.trim().slice(0, max);
}

function oneLine(value: unknown, fallback: string, max: number): string {
  return clampText(value, fallback, max).replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").trim();
}

function safeBaseUrl(value: unknown): string {
  if (typeof value !== "string") return DEFAULT_BASE_URL;
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return DEFAULT_BASE_URL;
    return url.origin;
  } catch {
    return DEFAULT_BASE_URL;
  }
}

export default async function handler(req: any, res: any): Promise<void> {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }
  if (!isAdmin(req)) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  if (!kvConfigured()) {
    res.status(503).json({ error: "storage_not_configured" });
    return;
  }
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    res.status(503).json({ error: "email_not_configured" });
    return;
  }

  const rawBody = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const body = rawBody && typeof rawBody === "object" ? rawBody : {};
  const subject = oneLine(body.subject, DEFAULT_SUBJECT, 200);
  const headline = clampText(body.headline, DEFAULT_HEADLINE, 200);
  const bodyText = clampText(body.bodyText, DEFAULT_BODY, 2000);
  const baseUrl = safeBaseUrl(body.baseUrl);
  const safeHeadline = escapeHtml(headline);
  const safeBodyText = escapeHtml(bodyText).replace(/\r?\n/g, "<br/>");
  const baseUrlHtml = escapeHtml(baseUrl);

  const emails = (await kv(["SMEMBERS", SUBS_SET])) as string[] | null;
  const list = emails || [];
  const results: { email: string; ok: boolean; error?: string }[] = [];
  let sent = 0;
  let failed = 0;
  let skipped = 0;

  for (const email of list) {
    if (typeof email !== "string" || !isValidEmail(email)) {
      skipped += 1;
      results.push({ email: String(email), ok: false, error: "skipped" });
      continue;
    }
    const raw = await kv(["GET", subKey(email)]);
    const sub = raw ? (typeof raw === "string" ? JSON.parse(raw) : raw) : null;
    if (!sub || sub.status !== "active" || sub.consent !== true) {
      skipped += 1;
      results.push({ email, ok: false, error: "skipped" });
      continue;
    }
    if (!sub.unsubscribeToken) {
      sub.unsubscribeToken = generateToken();
      await kv(["SET", subKey(email), JSON.stringify(sub)]);
    }
    const unsubscribeUrl = `${baseUrl}/early-access.html?unsubscribe=1&email=${encodeURIComponent(email)}&token=${encodeURIComponent(sub.unsubscribeToken)}`;
    const safeUnsubscribeUrl = escapeHtml(unsubscribeUrl);
    const html = `<!DOCTYPE html><html><body style="font-family:system-ui,sans-serif;background:#f4f2ec;color:#172331;padding:32px"><div style="max-width:560px;margin:0 auto;background:#fffefa;border-radius:20px;padding:32px"><p style="letter-spacing:.12em;font-weight:600;color:#2458d3;margin:0 0 12px">VECTOR</p><h1 style="margin:0 0 16px;font-size:26px">${safeHeadline}</h1><p style="line-height:1.6">${safeBodyText}</p><p style="margin-top:24px"><a href="${baseUrlHtml}" style="display:inline-block;background:#2458d3;color:#fff;padding:12px 20px;border-radius:12px;text-decoration:none;font-weight:600">Open Vector</a></p><hr style="border:none;border-top:1px solid #e5e3dc;margin:28px 0"/><p style="font-size:12px;color:#687583">You are receiving this because you joined the Vector early-access list. <a href="${safeUnsubscribeUrl}">Unsubscribe</a>.</p></div></body></html>`;
    const text = `${headline}\n\n${bodyText}\n\nOpen Vector: ${baseUrl}\n\nUnsubscribe: ${unsubscribeUrl}`;

    try {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM || "Vector <hello@vector.example>",
          to: [email],
          subject,
          html,
          text,
          headers: { "List-Unsubscribe": `<${unsubscribeUrl}>` },
        }),
      });
      if (!r.ok) {
        const t = await r.text().catch(() => "");
        throw new Error(`Resend ${r.status}: ${t}`);
      }
      const data = (await r.json().catch(() => ({}))) as { id?: string };
      sub.launchEmailStatus = "sent";
      sub.launchEmailSentAt = new Date().toISOString();
      await kv(["SET", subKey(email), JSON.stringify(sub)]);
      sent += 1;
      results.push({ email, ok: true });
    } catch (error) {
      sub.launchEmailStatus = "failed";
      sub.launchEmailError = String(error);
      await kv(["SET", subKey(email), JSON.stringify(sub)]);
      failed += 1;
      results.push({ email, ok: false, error: String(error) });
    }
  }

  res.status(200).json({ total: list.length, sent, failed, skipped, results });
}
