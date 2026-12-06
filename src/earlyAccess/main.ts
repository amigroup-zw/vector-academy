import "./styles.css";

import {
  toCsv,
  downloadText,
} from "./storage";
import {
  apiSubscribe,
  apiListSubscribers,
  apiUnsubscribe,
  apiSendLaunch,
} from "./api";
import { validateRegistration } from "./validation";
import { checkRateLimit, recordAttempt } from "./rateLimit";
// Email sending is now handled server-side via /api/early-access/send-launch.

const root = document.getElementById("app")!;

function qs(sel: string): HTMLElement | null {
  return root.querySelector(sel);
}

function params(): URLSearchParams {
  return new URLSearchParams(window.location.search);
}

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderBrand(): string {
  return `<div class="ea-brand">
    <img src="/logo-v.png" alt="" width="26" height="18" decoding="async" />
    VECTOR
  </div>`;
}

function renderForm(renderedAt: number): string {
  return `
    <section class="ea-page">
      <div class="ea-shell">
        ${renderBrand()}
        <p class="ea-kicker">Early access</p>
        <h1 class="ea-headline">Engineering knowledge. Applied.</h1>
        <p class="ea-support">We're building a new way to learn engineering — combining technical theory, practical understanding and real-world application.<br/><br/>Be among the first to experience Vector.</p>

        <div class="ea-card">
          <form id="ea-form" novalidate>
            <div class="ea-field">
              <label class="ea-label" for="ea-email">Email address</label>
              <input class="ea-input" id="ea-email" name="email" type="email" required autocomplete="email" inputmode="email" aria-describedby="ea-email-error" />
              <div class="ea-error" id="ea-email-error" role="alert"></div>
            </div>

            <div class="ea-hp" aria-hidden="true">
              <label>Company <input type="text" name="company" tabindex="-1" autocomplete="off" /></label>
            </div>

            <label class="ea-consent">
              <input type="checkbox" id="ea-consent" name="consent" required />
              <span>I consent to receive Vector launch announcements and early-access updates. See our <a href="#privacy">privacy notice</a>.</span>
            </label>
            <div class="ea-error" id="ea-consent-error" role="alert"></div>

            <p class="ea-privacy" id="privacy">
              We only use your email to announce Vector's availability and early-access milestones. Your address is stored securely, never sold, and you can unsubscribe at any time using the link in every email.
            </p>

            <button class="ea-btn" id="ea-submit" type="submit">JOIN EARLY ACCESS</button>
            <div class="ea-message" id="ea-message" aria-live="polite"></div>
          </form>
        </div>

        <p class="ea-footer">© ${new Date().getFullYear()} Vector — engineering learning and education.</p>
      </div>
      <span class="ea-engineering">Engineering-inspired</span>
    </section>
  `;
}

function showMessage(html: string): void {
  const el = qs("#ea-message");
  if (el) el.innerHTML = html;
}

function setFieldError(fieldId: string, message: string): void {
  const el = qs(fieldId);
  if (el) el.textContent = message;
  const input = qs(fieldId.replace("-error", "")) as HTMLInputElement | null;
  if (input) {
    const invalid = message.length > 0;
    input.classList.toggle("is-error", invalid);
    input.setAttribute("aria-invalid", invalid ? "true" : "false");
  }
}

async function handleSubmit(event: Event, renderedAt: number): Promise<void> {
  event.preventDefault();
  const form = event.target as HTMLFormElement;
  const emailInput = qs("#ea-email") as HTMLInputElement;
  const consentInput = qs("#ea-consent") as HTMLInputElement;
  const companyInput = form.querySelector<HTMLInputElement>('input[name="company"]');
  const submitBtn = qs("#ea-submit") as HTMLButtonElement;
  if (submitBtn.disabled) return;

  setFieldError("#ea-email-error", "");
  setFieldError("#ea-consent-error", "");
  showMessage("");

  const rl = checkRateLimit();
  if (!rl.allowed) {
    const seconds = Math.ceil(rl.retryAfterMs / 1000);
    showMessage(`<div class="ea-error">Too many attempts. Please try again in ${seconds}s.</div>`);
    return;
  }

  const validation = validateRegistration({
    email: emailInput.value,
    consent: consentInput.checked,
    company: companyInput?.value ?? "",
    renderedAt,
    submittedAt: Date.now(),
  });

  if (!validation.ok) {
    if (validation.errors.email) setFieldError("#ea-email-error", validation.errors.email);
    if (validation.errors.consent) setFieldError("#ea-consent-error", validation.errors.consent);
    if (validation.errors.bot) showMessage(`<div class="ea-error">Submission rejected.</div>`);
    const firstInvalid = qs('[aria-invalid="true"]') as HTMLInputElement | null;
    firstInvalid?.focus();
    recordAttempt();
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Submitting…";

  try {
    const result = await apiSubscribe({
      email: validation.email!,
      consent: true,
      source: "early-access-page",
    });

    recordAttempt();

    if (!result.ok && result.reason === "duplicate") {
      showMessage(`<div class="ea-error">This email is already registered.</div>`);
      return;
    }
    if (!result.ok) {
      showMessage(`<div class="ea-error">Something went wrong. Please try again.</div>`);
      return;
    }

    // Success: replace form contents.
    const card = qs(".ea-card")!;
    card.innerHTML = `
      <div class="ea-success">
        <h2>You're on the list.</h2>
        <p>Thank you for your interest in Vector. We'll email you as soon as early access becomes available.</p>
      </div>
    `;
  } catch (error) {
    showMessage(`<div class="ea-error">Something went wrong. Please try again.</div>`);
    // eslint-disable-next-line no-console
    console.error(error);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "JOIN EARLY ACCESS";
  }
}

async function handleUnsubscribe(): Promise<void> {
  const p = params();
  const email = p.get("email") ?? "";
  const token = p.get("token") ?? "";
  root.innerHTML = `
    <section class="ea-page">
      <div class="ea-shell">
        ${renderBrand()}
        <h1 class="ea-headline" style="font-size:36px">Unsubscribe</h1>
        <p class="ea-support">Confirm you'd like to stop receiving Vector launch announcements.</p>
        <div class="ea-card">
          <p style="margin:0 0 16px;color:var(--text-muted)">Email: <strong>${escapeHtml(email)}</strong></p>
          <button class="ea-btn" id="ea-unsub-confirm">Confirm unsubscribe</button>
          <div class="ea-message" id="ea-message" aria-live="polite"></div>
        </div>
      </div>
    </section>
  `;
  qs("#ea-unsub-confirm")?.addEventListener("click", async () => {
    const ok = await apiUnsubscribe(email, token);
    const msg = qs("#ea-message")!;
    if (ok) {
      msg.innerHTML = `<div class="ea-success"><h2>Unsubscribed</h2><p>You will no longer receive Vector launch announcements.</p></div>`;
    } else {
      msg.innerHTML = `<div class="ea-error">Unable to unsubscribe. The link may be invalid or expired.</div>`;
    }
  });
}

function renderAdmin(): string {
  return `
    <div class="ea-admin">
      <h3>Early access — administration</h3>
      <div class="ea-admin-row">
        <input id="ea-admin-token" type="password" placeholder="Admin token" style="height:40px;padding:0 12px;border:1px solid var(--border-strong);border-radius:var(--radius-sm);flex:1;min-width:200px" />
      </div>
      <div class="ea-admin-row">
        <button id="ea-admin-refresh">Refresh counts</button>
        <button id="ea-admin-export-json">Export JSON</button>
        <button id="ea-admin-export-csv">Export CSV</button>
      </div>
      <div id="ea-admin-status" class="ea-error" style="color:var(--text-muted);min-height:20px"></div>
      <div class="ea-admin-row">
        <button id="ea-admin-send-launch">Send launch announcement</button>
      </div>
      <div id="ea-admin-progress" class="ea-error" style="color:var(--text-muted);min-height:20px"></div>
    </div>
  `;
}

async function wireAdmin(): Promise<void> {
  const tokenInput = qs("#ea-admin-token") as HTMLInputElement;
  const token = () => tokenInput.value.trim() || localStorage.getItem("vector-ea-admin-token") || "";

  const refresh = async () => {
    const subs = await apiListSubscribers(token());
    const active = subs.filter((s) => s.status !== "unsubscribed").length;
    const unsub = subs.filter((s) => s.status === "unsubscribed").length;
    const status = qs("#ea-admin-status")!;
    status.textContent = `Total: ${subs.length} · Active: ${active} · Unsubscribed: ${unsub}`;
    localStorage.setItem("vector-ea-admin-token", token());
  };
  await refresh();

  qs("#ea-admin-refresh")?.addEventListener("click", refresh);

  qs("#ea-admin-export-json")?.addEventListener("click", async () => {
    const subs = await apiListSubscribers(token());
    downloadText("vector-early-access.json", JSON.stringify(subs, null, 2), "application/json");
  });

  qs("#ea-admin-export-csv")?.addEventListener("click", async () => {
    const subs = await apiListSubscribers(token());
    downloadText("vector-early-access.csv", toCsv(subs as any), "text/csv");
  });

  qs("#ea-admin-send-launch")?.addEventListener("click", async () => {
    const progress = qs("#ea-admin-progress")!;
    progress.textContent = "Sending launch announcement…";
    try {
      const result = (await apiSendLaunch({ token: token(), baseUrl: window.location.origin })) as {
        sent: number; failed: number; skipped: number;
      };
      progress.textContent = `Done. Sent ${result.sent}, failed ${result.failed}, skipped ${result.skipped}.`;
    } catch (e) {
      progress.textContent = "Failed to send: " + String(e);
    }
  });
}

async function main(): Promise<void> {
  // The early-access page is standalone; make sure the app's service worker
  // never caches or serves this page.
  if (typeof navigator !== "undefined" && navigator.serviceWorker) {
    void navigator.serviceWorker.getRegistrations().then((regs) => regs.forEach((r) => void r.unregister()));
  }

  const p = params();
  if (p.get("unsubscribe") === "1") {
    await handleUnsubscribe();
    return;
  }

  const renderedAt = Date.now();
  root.innerHTML = renderForm(renderedAt);

  const form = qs("#ea-form") as HTMLFormElement;
  form.addEventListener("submit", (e) => {
    void handleSubmit(e, renderedAt);
  });

  // Admin panel: enabled via ?admin=1 or localStorage flag.
  const adminEnabled = p.get("admin") === "1" || localStorage.getItem("vector-ea-admin") === "1";
  if (adminEnabled) {
    const shell = qs(".ea-shell")!;
    const wrapper = document.createElement("div");
    wrapper.innerHTML = renderAdmin();
    shell.appendChild(wrapper.firstElementChild!);
    await wireAdmin();
  }
}

void main();