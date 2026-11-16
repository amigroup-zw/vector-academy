import { kv, kvConfigured, SUBS_SET, subKey } from "../../lib/earlyAccessKv";

function isAdmin(req: any): boolean {
  const token = process.env.EARLY_ACCESS_ADMIN_TOKEN;
  if (!token) return true;
  const provided = req.headers["x-admin-token"] || (req.query && req.query.token);
  return provided === token;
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

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const subject = body.subject || "Vector is now available — early access";
  const headline = body.headline || "Vector is now available";
  const bodyText = body.bodyText || "Vector — engineering knowledge, applied — is now available.";
  const baseUrl = body.baseUrl || "https://vector-academy-rust.vercel.app";

  const emails = (await kv(["SMEMBERS", SUBS_SET])) as string[] | null;
  const list = emails || [];
  const results: { email: string; ok: boolean; error?: string }[] = [];
  let sent = 0;
  let failed = 0;
  let skipped = 0;

  for (const email of list) {
    const raw = await kv(["GET", subKey(email)]);
    const sub = raw ? (typeof raw === "string" ? JSON.parse(raw) : raw) : null;
    if (!sub || sub.status !== "active" || sub.consent !== true) {
      skipped += 1;
      results.push({ email, ok: false, error: "skipped" });
      continue;
    }
    const unsubscribeUrl = `${baseUrl}/early-access.html?unsubscribe=1&email=${encodeURIComponent(email)}&token=${encodeURIComponent(sub.unsubscribeToken || "")}`;
    const html = `<!DOCTYPE html><html><body style="font-family:system-ui,sans-serif;background:#f4f2ec;color:#172331;padding:32px"><div style="max-width:560px;margin:0 auto;background:#fffefa;border-radius:20px;padding:32px"><p style="letter-spacing:.12em;font-weight:600;color:#2458d3;margin:0 0 12px">VECTOR</p><h1 style="margin:0 0 16px;font-size:26px">${headline}</h1><p style="line-height:1.6">${bodyText}</p><p style="margin-top:24px"><a href="${baseUrl}" style="display:inline-block;background:#2458d3;color:#fff;padding:12px 20px;border-radius:12px;text-decoration:none;font-weight:600">Open Vector</a></p><hr style="border:none;border-top:1px solid #e5e3dc;margin:28px 0"/><p style="font-size:12px;color:#687583">You are receiving this because you joined the Vector early-access list. <a href="${unsubscribeUrl}">Unsubscribe</a>.</p></div></body></html>`;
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
