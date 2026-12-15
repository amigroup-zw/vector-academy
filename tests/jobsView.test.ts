import { beforeEach, describe, expect, it } from "vitest";
import { parseJobProgress, renderJobPack, renderJobs } from "../src/views/jobs";
import { jobPacks } from "../src/data/jobPacks";

describe("jobs view", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.body.innerHTML = "";
  });

  it("warns prototype before offering packs and labels target levels", () => {
    const container = document.createElement("div");
    renderJobs(container);
    const html = container.innerHTML;
    expect(html).toContain("Prototype — needs practitioner review");
    expect(html.indexOf("data-prototype-warning")).toBeLessThan(html.indexOf("Open this job"));
    expect(html).toContain("Target evidence level");
    expect(html).toContain("target, not yet achieved");
    expect(html).not.toContain("Evidence level: I practised it");
  });

  it("locks steps until the safety gate is confirmed", () => {
    const container = document.createElement("div");
    renderJobPack(container, jobPacks[0]!.id);
    const firstStep = container.querySelector<HTMLInputElement>('[data-job-tick="steps"]');
    expect(firstStep?.disabled).toBe(true);
    expect(container.innerHTML).toContain("Steps locked");
    const gate = container.querySelector<HTMLInputElement>("[data-job-safety-confirm]")!;
    gate.checked = true;
    gate.dispatchEvent(new Event("change"));
    const unlocked = container.querySelector<HTMLInputElement>('[data-job-tick="steps"]');
    expect(unlocked?.disabled).toBe(false);
    // Second step stays locked until the first is ticked (step order).
    const steps = container.querySelectorAll<HTMLInputElement>('[data-job-tick="steps"]');
    expect(steps[1]?.disabled).toBe(true);
  });

  it("persists readings and does not call ticks evidence or supervised", () => {
    const container = document.createElement("div");
    renderJobPack(container, jobPacks[0]!.id);
    expect(container.innerHTML).toContain("Ticks are my checklist, not evidence");
    expect(container.innerHTML).toContain("Not signed off");
    const gate = container.querySelector<HTMLInputElement>("[data-job-safety-confirm]")!;
    gate.checked = true;
    gate.dispatchEvent(new Event("change"));
    const reading = container.querySelector<HTMLInputElement>("[data-job-reading]")!;
    reading.value = "12.64 V rested";
    reading.dispatchEvent(new Event("input"));
    const stored = parseJobProgress(window.localStorage.getItem("vector-job-progress-v2"));
    expect(Object.values(stored.packs[jobPacks[0]!.id]?.readings ?? {})).toContain("12.64 V rested");
    expect(stored.packs[jobPacks[0]!.id]?.version).toBe(jobPacks[0]!.version);
  });

  it("survives corrupted localStorage shapes", () => {
    expect(parseJobProgress("not json")).toEqual({ packs: {} });
    expect(parseJobProgress('{"packs":{"x":{"steps":"nope","evidence":42,"readings":[1]}}}').packs.x?.steps).toEqual([]);
    window.localStorage.setItem("vector-job-progress-v2", '{"packs":{"job-01-multimeter-battery-checks":{"version":"0.2.0","steps":"broken"}}}');
    const container = document.createElement("div");
    expect(() => renderJobPack(container, jobPacks[0]!.id)).not.toThrow();
  });

  it("renders a diagram and collapsed appendix, checkpoint outside step label", () => {
    const container = document.createElement("div");
    renderJobPack(container, jobPacks[1]!.id);
    expect(container.querySelector("svg")).not.toBeNull();
    expect(container.querySelector("[data-job-appendix] details")).not.toBeNull();
    const checkpoint = container.querySelector("[data-job-reading]");
    expect(checkpoint?.closest("label")).toBeNull();
  });
});
