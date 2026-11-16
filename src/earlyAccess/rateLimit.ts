// Lightweight client-side rate limiting for the early-access form.
//
// This is a best-effort guard against accidental double-submits and casual
// abuse. A real deployment should also enforce limits at the server/edge.

const STORAGE_KEY = "vector-early-access-rate";
const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_ATTEMPTS = 5;

interface RateState {
  attempts: number[];
}

function readState(): RateState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { attempts: [] };
    const parsed = JSON.parse(raw) as RateState;
    if (!Array.isArray(parsed.attempts)) return { attempts: [] };
    return { attempts: parsed.attempts.filter((n) => typeof n === "number") };
  } catch {
    return { attempts: [] };
  }
}

function writeState(state: RateState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage failures (private mode, quota, etc.).
  }
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterMs: number;
}

export function checkRateLimit(now: number = Date.now()): RateLimitResult {
  const state = readState();
  const cutoff = now - WINDOW_MS;
  const recent = state.attempts.filter((t) => t >= cutoff);
  if (recent.length >= MAX_ATTEMPTS) {
    const oldest = Math.min(...recent);
    const retryAfterMs = Math.max(0, oldest + WINDOW_MS - now);
    return { allowed: false, remaining: 0, retryAfterMs };
  }
  return { allowed: true, remaining: MAX_ATTEMPTS - recent.length, retryAfterMs: 0 };
}

export function recordAttempt(now: number = Date.now()): void {
  const state = readState();
  const cutoff = now - WINDOW_MS;
  const recent = state.attempts.filter((t) => t >= cutoff);
  recent.push(now);
  writeState({ attempts: recent });
}

export function resetRateLimit(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore.
  }
}