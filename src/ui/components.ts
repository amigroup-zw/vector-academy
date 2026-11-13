export function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function mount(target: HTMLElement, html: string): void {
  target.innerHTML = html;
}

export function htmlElement(html: string): HTMLElement {
  const template = document.createElement("template");
  template.innerHTML = html.trim();
  const element = template.content.firstElementChild;
  if (!(element instanceof HTMLElement)) throw new Error("Expected an HTML element");
  return element;
}

export function text(target: HTMLElement, value: unknown): void {
  target.textContent = String(value ?? "");
}

export function badge(value: string, tone: "neutral" | "success" | "warning" | "error" | "info" = "neutral"): string {
  return `<span class="badge badge-${tone}"><span class="dot"></span>${escapeHtml(value)}</span>`;
}

export function statusPill(state: string): string {
  const normalized = state.toLowerCase();
  const tone = normalized.includes("isolat")
    ? "isolated"
    : normalized === "verified"
      ? "isolation_verified"
      : normalized.includes("isolat")
        ? "isolated"
        : normalized.includes("unsafe")
          ? "unsafe"
          : normalized === "verified"
            ? "isolation_verified"
            : "energised";
  return `<span class="status-pill ${tone}"><span class="dot"></span>${escapeHtml(state)}</span>`;
}

export function progressBar(value: number, complete = false, label = "Progress"): string {
  const width = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));
  const state = complete ? "complete" : "";
  return `<div class="progress" role="progressbar" aria-label="${escapeHtml(label)}" aria-valuenow="${Math.round(width)}" aria-valuemin="0" aria-valuemax="100"><div class="progress-bar ${state}" style="width:${width}%"></div></div>`;
}

export function progressText(value: number, complete = false): string {
  const percent = Math.round(Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0)));
  const state = complete ? "complete" : "";
  return `<div class="progress">${complete ? `<div class="progress-bar complete" style="width:100%"></div>` : `<div class="progress-bar ${state}" style="width:${percent}%"></div>`}</div><p class="small muted progress-meta"><span>${percent}%</span><span>${complete ? "Complete" : "In progress"}</span></p>`;
}

export function emptyState(options: { title: string; body: string; action?: string; actionHref?: string }): string {
  return `<div class="empty"><strong>${escapeHtml(options.title)}</strong><p>${escapeHtml(options.body)}</p>${
    options.action && options.actionHref
      ? `<div class="row"><a class="btn" href="${escapeHtml(options.actionHref)}">${escapeHtml(options.action)}</a></div>`
      : ""
  }</div>`;
}

const alertIcons: Record<string, string> = {
  info: '<circle cx="12" cy="12" r="8"/><path d="M12 8 V13"/><path d="M12 16 H12.01"/>',
  success: '<path d="M4.5 12.5 L9 17 L19.5 6.5"/>',
  warning: '<path d="M12 3.5 L21 20 H3 Z"/><path d="M12 9.5 V13.5"/><path d="M12 16.5 H12"/>',
  error: '<path d="M12 3.5 L21 20 H3 Z"/><path d="M12 9.5 V13.5"/><path d="M12 16.5 H12"/>',
};

export function alert(options: { tone: "info" | "success" | "warning" | "error"; title: string; body?: string }): string {
  const icon = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${alertIcons[options.tone]}</svg>`;
  return `<div class="alert alert-${options.tone}" role="alert"><span class="icon">${icon}</span><div class="grow"><strong>${escapeHtml(options.title)}</strong>${
    options.body ? `<p class="small" style="margin-top:2px">${escapeHtml(options.body)}</p>` : ""
  }</div></div>`;
}

export function formatDate(value?: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

export function formatDateTime(value?: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString(undefined, { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function formatTime(value?: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
}
