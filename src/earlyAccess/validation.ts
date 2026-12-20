// Email validation helpers for the Vector early-access registration.

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function isValidEmail(value: string): boolean {
  const email = normalizeEmail(value);
  if (email.length === 0 || email.length > 254) return false;
  if (!EMAIL_REGEX.test(email)) return false;
  // Guard against obviously malformed domains.
  const domain = email.split("@")[1] ?? "";
  if (domain.startsWith(".") || domain.endsWith(".") || domain.includes("..")) return false;
  const labels = domain.split(".");
  if (labels.length < 2) return false;
  for (const label of labels) {
    if (label.length === 0 || label.length > 63) return false;
    if (label.startsWith("-") || label.endsWith("-")) return false;
  }
  return true;
}

export type ConsentValue = boolean;

export function isConsentGiven(value: unknown): value is true {
  return value === true;
}

export interface RegistrationInput {
  email: string;
  consent: boolean;
  // Honeypot: must be empty.
  company?: string;
  // Epoch ms when the form was rendered.
  renderedAt?: number;
  // Epoch ms when submitted.
  submittedAt?: number;
}

export interface ValidationResult {
  ok: boolean;
  email?: string;
  errors: {
    email?: string;
    consent?: string;
    bot?: string;
    rateLimit?: string;
  };
}

export function validateRegistration(input: RegistrationInput): ValidationResult {
  const errors: ValidationResult["errors"] = {};
  const email = normalizeEmail(input.email ?? "");
  if (!isValidEmail(email)) {
    errors.email = "Please enter a valid email address.";
  }
  if (!isConsentGiven(input.consent)) {
    errors.consent = "Consent to receive launch announcements is required.";
  }
  if (input.company && input.company.trim().length > 0) {
    errors.bot = "Submission rejected.";
  }
  // Timing-based checks are intentionally not enforced here: they cause
  // false positives for fast (but legitimate) submissions and automated
  // tests. Bot protection relies on the honeypot field plus rate limiting.
  const ok = Object.keys(errors).length === 0;
  return { ok, email: ok ? email : undefined, errors };
}