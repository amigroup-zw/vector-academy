import { kv, kvConfigured, normalizeEmail, subKey } from "../../lib/earlyAccessKv";

export default async function handler(req: any, res: any): Promise<void> {
  const email = normalizeEmail((req.query && req.query.email) || (req.body && req.body.email) || "");
  const token = (req.query && req.query.token) || (req.body && req.body.token) || "";

  if (!email) {
    res.status(400).json({ error: "email required" });
    return;
  }
  if (!kvConfigured()) {
    res.status(503).json({ error: "storage_not_configured" });
    return;
  }

  const raw = await kv(["GET", subKey(email)]);
  if (!raw) {
    res.status(404).json({ error: "not_found" });
    return;
  }
  const subscriber = typeof raw === "string" ? JSON.parse(raw) : raw;
  if (subscriber.unsubscribeToken && token && token !== subscriber.unsubscribeToken) {
    res.status(403).json({ error: "invalid_token" });
    return;
  }

  subscriber.status = "unsubscribed";
  subscriber.unsubscribedAt = new Date().toISOString();
  await kv(["SET", subKey(email), JSON.stringify(subscriber)]);

  res.status(200).json({ ok: true });
}
