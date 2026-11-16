// Email service abstraction for Vector launch announcements.
//
// The default provider logs to the console so the system works without any
// third-party credentials. A Resend provider is included and can be enabled
// by supplying an API key. In production the key must live on a server; this
// module is deliberately shaped so a backend can swap the provider without
// changing call sites.

import type { EarlyAccessSubscriber } from "./storage";
import { buildUnsubscribeUrl } from "./storage";

export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
  headers?: Record<string, string>;
}

export interface EmailSendResult {
  ok: boolean;
  providerMessageId?: string;
  error?: string;
}

export interface EmailProvider {
  readonly name: string;
  send(message: EmailMessage): Promise<EmailSendResult>;
}

// ---------------------------------------------------------------- console

export class ConsoleEmailProvider implements EmailProvider {
  readonly name = "console";
  async send(message: EmailMessage): Promise<EmailSendResult> {
    // eslint-disable-next-line no-console
    console.info("[Vector email]", message.to, message.subject);
    return { ok: true, providerMessageId: `console-${Date.now()}` };
  }
}

// ---------------------------------------------------------------- Resend

export interface ResendConfig {
  apiKey: string;
  from: string;
}

export class ResendEmailProvider implements EmailProvider {
  readonly name = "resend";
  constructor(private readonly config: ResendConfig) {}

  async send(message: EmailMessage): Promise<EmailSendResult> {
    if (!this.config.apiKey) {
      return { ok: false, error: "Resend API key is not configured." };
    }
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.config.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: this.config.from,
          to: [message.to],
          subject: message.subject,
          html: message.html,
          text: message.text,
          headers: message.headers,
        }),
      });
      if (!response.ok) {
        const text = await response.text().catch(() => "");
        return { ok: false, error: `Resend ${response.status}: ${text}` };
      }
      const data = (await response.json().catch(() => ({}))) as { id?: string };
      return { ok: true, providerMessageId: data.id };
    } catch (error) {
      return { ok: false, error: String(error) };
    }
  }
}

// ---------------------------------------------------------------- launch announcement

export interface LaunchAnnouncementOptions {
  subject?: string;
  headline?: string;
  bodyText?: string;
  baseUrl?: string;
  provider?: EmailProvider;
  onProgress?: (sent: number, total: number) => void;
}

const DEFAULT_SUBJECT = "Vector is now available — early access";
const DEFAULT_HEADLINE = "Vector is now available";

export function buildLaunchEmail(
  subscriber: EarlyAccessSubscriber,
  options: LaunchAnnouncementOptions = {},
): EmailMessage {
  const subject = options.subject ?? DEFAULT_SUBJECT;
  const headline = options.headline ?? DEFAULT_HEADLINE;
  const bodyText =
    options.bodyText ??
    "Vector — engineering knowledge, applied — is now available. Visit the link below to get started.";
  const unsubscribeUrl = buildUnsubscribeUrl(subscriber.email, subscriber.unsubscribeToken ?? "", options.baseUrl);
  const html = `<!DOCTYPE html><html><body style="font-family:system-ui,sans-serif;background:#f4f2ec;color:#172331;padding:32px">
    <div style="max-width:560px;margin:0 auto;background:#fffefa;border-radius:20px;padding:32px;box-shadow:0 5px 18px rgba(26,44,59,.05)">
      <p style="letter-spacing:.12em;font-weight:600;color:#2458d3;margin:0 0 12px">VECTOR</p>
      <h1 style="margin:0 0 16px;font-size:26px">${escapeHtml(headline)}</h1>
      <p style="line-height:1.6">${escapeHtml(bodyText)}</p>
      <p style="margin-top:24px"><a href="${escapeHtml(options.baseUrl ?? "")}" style="display:inline-block;background:#2458d3;color:#fff;padding:12px 20px;border-radius:12px;text-decoration:none;font-weight:600">Open Vector</a></p>
      <hr style="border:none;border-top:1px solid #e5e3dc;margin:28px 0" />
      <p style="font-size:12px;color:#687583">You are receiving this email because you joined the Vector early-access list. <a href="${escapeHtml(unsubscribeUrl)}">Unsubscribe</a>.</p>
    </div>
  </body></html>`;
  const text = `${headline}\n\n${bodyText}\n\nOpen Vector: ${options.baseUrl ?? ""}\n\nUnsubscribe: ${unsubscribeUrl}`;
  return {
    to: subscriber.email,
    subject,
    html,
    text,
    headers: { "List-Unsubscribe": `<${unsubscribeUrl}>` },
  };
}

export interface LaunchAnnouncementResult {
  total: number;
  sent: number;
  failed: number;
  skipped: number;
  results: { email: string; ok: boolean; error?: string; messageId?: string }[];
}

export async function sendLaunchAnnouncement(
  subscribers: EarlyAccessSubscriber[],
  options: LaunchAnnouncementOptions = {},
): Promise<LaunchAnnouncementResult> {
  const provider = options.provider ?? new ConsoleEmailProvider();
  const result: LaunchAnnouncementResult = {
    total: subscribers.length,
    sent: 0,
    failed: 0,
    skipped: 0,
    results: [],
  };
  let sentCount = 0;
  for (const subscriber of subscribers) {
    if (subscriber.status !== "active" || subscriber.consent !== true) {
      result.skipped += 1;
      result.results.push({ email: subscriber.email, ok: false, error: "skipped (inactive or no consent)" });
      continue;
    }
    const message = buildLaunchEmail(subscriber, options);
    const sendResult = await provider.send(message);
    if (sendResult.ok) {
      result.sent += 1;
      sentCount += 1;
      result.results.push({ email: subscriber.email, ok: true, messageId: sendResult.providerMessageId });
    } else {
      result.failed += 1;
      result.results.push({ email: subscriber.email, ok: false, error: sendResult.error });
    }
    options.onProgress?.(sentCount, subscribers.length);
  }
  return result;
}

// ---------------------------------------------------------------- provider config

let configuredProvider: EmailProvider = new ConsoleEmailProvider();

export function setEmailProvider(provider: EmailProvider): void {
  configuredProvider = provider;
}

export function getEmailProvider(): EmailProvider {
  return configuredProvider;
}

export function configureResend(apiKey: string, from = "Vector <hello@vector.example>"): ResendEmailProvider {
  const provider = new ResendEmailProvider({ apiKey, from });
  setEmailProvider(provider);
  return provider;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}