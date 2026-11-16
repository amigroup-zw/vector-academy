import { kv, kvConfigured, SUBS_SET, subKey } from "../../lib/earlyAccessKv";

function isAdmin(req: any): boolean {
  const token = process.env.EARLY_ACCESS_ADMIN_TOKEN;
  if (!token) return true; // dev convenience
  const provided = req.headers["x-admin-token"] || (req.query && req.query.token);
  return provided === token;
}

export default async function handler(req: any, res: any): Promise<void> {
  if (req.method !== "GET") {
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

  const emails = (await kv(["SMEMBERS", SUBS_SET])) as string[] | null;
  const list = emails || [];
  const subscribers: unknown[] = [];
  for (const email of list) {
    const raw = await kv(["GET", subKey(email)]);
    if (raw) {
      subscribers.push(typeof raw === "string" ? JSON.parse(raw) : raw);
    }
  }
  res.status(200).json({ subscribers });
}
