import {
  kv,
  kvConfigured,
  normalizeEmail,
  isValidEmail,
  generateToken,
  subKey,
  SUBS_SET,
  type Subscriber,
} from "../../lib/earlyAccessKv";

export default async function handler(req: any, res: any): Promise<void> {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const email = normalizeEmail(body.email || "");
  const consent = body.consent === true;
  const source = typeof body.source === "string" ? body.source : "early-access-page";

  if (!isValidEmail(email)) {
    res.status(400).json({ ok: false, reason: "invalid_email" });
    return;
  }
  if (!consent) {
    res.status(400).json({ ok: false, reason: "consent_required" });
    return;
  }

  // Basic bot protection: honeypot.
  if (body.company && String(body.company).trim().length > 0) {
    res.status(400).json({ ok: false, reason: "bot" });
    return;
  }

  if (!kvConfigured()) {
    res.status(503).json({ ok: false, reason: "storage_not_configured" });
    return;
  }

  // Rate limiting by IP.
  const ip = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown").split(",")[0].trim();
  const rlKey = `ea:rl:${ip}`;
  const count = Number(await kv(["INCR", rlKey]));
  if (count === 1) await kv(["EXPIRE", rlKey, 600]);
  if (count > 10) {
    res.status(429).json({ ok: false, reason: "rate_limited" });
    return;
  }

  const existing = await kv(["GET", subKey(email)]);
  if (existing) {
    const subscriber = typeof existing === "string" ? JSON.parse(existing) : existing;
    res.status(200).json({ ok: false, reason: "duplicate", subscriber });
    return;
  }

  const subscriber: Subscriber = {
    email,
    createdAt: new Date().toISOString(),
    consent: true,
    source,
    status: "active",
    launchEmailStatus: "pending",
    unsubscribeToken: generateToken(),
  };

  await kv(["SET", subKey(email), JSON.stringify(subscriber)]);
  await kv(["SADD", SUBS_SET, email]);

  res.status(200).json({ ok: true, subscriber, duplicate: false });
}
