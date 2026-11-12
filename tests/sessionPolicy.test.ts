import { describe, expect, it } from "vitest";
import { shouldResumeSession } from "../src/sessionPolicy";

describe("shouldResumeSession", () => {
  it("resumes an in-progress session for the same scenario version", () => {
    expect(shouldResumeSession(
      { scenarioVersion: "1.0.0", attempt: { status: "in_progress" } },
      "1.0.0",
    )).toBe(true);
  });

  it("does not resume when nothing was saved", () => {
    expect(shouldResumeSession(undefined, "1.0.0")).toBe(false);
    expect(shouldResumeSession(null, "1.0.0")).toBe(false);
  });

  it("does not resume a session from a different scenario version", () => {
    expect(shouldResumeSession(
      { scenarioVersion: "0.9.0", attempt: { status: "in_progress" } },
      "1.0.0",
    )).toBe(false);
  });

  it("does not resume a completed attempt", () => {
    expect(shouldResumeSession(
      { scenarioVersion: "1.0.0", attempt: { status: "completed" } },
      "1.0.0",
    )).toBe(false);
  });

  it("does not resume when the attempt status is missing", () => {
    expect(shouldResumeSession({ scenarioVersion: "1.0.0", attempt: {} }, "1.0.0")).toBe(false);
    expect(shouldResumeSession({ scenarioVersion: "1.0.0" }, "1.0.0")).toBe(false);
  });
});
