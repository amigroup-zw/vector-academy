// Resume policy for saved lab sessions.
// Kept framework-free so the rule is testable without IndexedDB or the DOM.

export interface SavedLabSession {
  scenarioVersion?: string;
  updatedAt?: string;
  attempt?: { status?: string } | null;
}

/**
 * A saved session may resume only when it belongs to the same scenario version
 * and its attempt is still in progress. Completed attempts must not be resumed
 * as if they were unfinished, and older scenario versions may have different
 * faults, safety steps or assessment rules.
 */
export function shouldResumeSession(
  saved: SavedLabSession | null | undefined,
  scenarioVersion: string,
): boolean {
  return !!saved
    && saved.scenarioVersion === scenarioVersion
    && saved.attempt?.status === "in_progress";
}
