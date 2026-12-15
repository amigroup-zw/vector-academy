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
    expect(html.indexOf("data-prototype-warning")).toBeLessThan(html.indexOf("Start job 1"));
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
    window.localStorage.setItem("vector-job-progress-v2", '{"packs":{"job-01-multimeter-battery-checks":{"version":"0.3.0","steps":"broken"}}}');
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

describe("gating, focus and honesty states", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.body.innerHTML = "";
  });

  function confirmGate(container: HTMLElement) {
    const gate = container.querySelector<HTMLInputElement>("[data-job-safety-confirm]")!;
    gate.checked = true;
    gate.dispatchEvent(new Event("change"));
  }
  function tickStep(container: HTMLElement, index: number) {
    const step = container.querySelectorAll<HTMLInputElement>('[data-job-tick="steps"]')[index]!;
    step.checked = true;
    step.dispatchEvent(new Event("change"));
  }

  it("gates evidence, assessor and later readings like steps", () => {
    const container = document.createElement("div");
    document.body.append(container);
    renderJobPack(container, jobPacks[0]!.id);
    // Before the gate: everything locked.
    expect(container.querySelector<HTMLInputElement>('[data-job-tick="evidence"]')?.disabled).toBe(true);
    expect(container.querySelector<HTMLInputElement>("[data-job-assessor]")?.disabled).toBe(true);
    expect(container.querySelector<HTMLInputElement>("[data-job-reading]")?.disabled).toBe(true);
    confirmGate(container);
    // First checkpoint is at step 2, so its reading is still locked, and
    // evidence stays locked until all steps are ticked.
    expect(container.querySelector<HTMLInputElement>("[data-job-reading]")?.disabled).toBe(true);
    expect(container.querySelector<HTMLInputElement>('[data-job-tick="evidence"]')?.disabled).toBe(true);
    tickStep(container, 0);
    expect(container.querySelector<HTMLInputElement>("[data-job-reading]")?.disabled).toBe(false);
    for (let i = 1; i < jobPacks[0]!.steps.length; i += 1) tickStep(container, i);
    expect(container.querySelector<HTMLInputElement>('[data-job-tick="evidence"]')?.disabled).toBe(false);
    expect(container.querySelector<HTMLInputElement>("[data-job-assessor]")?.disabled).toBe(false);
  });

  it("restores focus to the control just used after re-render", () => {
    const container = document.createElement("div");
    document.body.append(container);
    renderJobPack(container, jobPacks[0]!.id);
    confirmGate(container);
    expect(document.activeElement).toBe(
      container.querySelector("[data-job-safety-confirm]"),
    );
    tickStep(container, 0);
    expect(document.activeElement).toBe(
      container.querySelectorAll('[data-job-tick="steps"]')[0],
    );
  });

  it("unticking a step cascades to later steps and evidence", () => {
    const container = document.createElement("div");
    document.body.append(container);
    renderJobPack(container, jobPacks[0]!.id);
    confirmGate(container);
    tickStep(container, 0);
    tickStep(container, 1);
    tickStep(container, 2);
    const first = container.querySelectorAll<HTMLInputElement>('[data-job-tick="steps"]')[0]!;
    first.checked = false;
    first.dispatchEvent(new Event("change"));
    const stored = parseJobProgress(window.localStorage.getItem("vector-job-progress-v2"));
    expect(stored.packs[jobPacks[0]!.id]?.steps).toEqual([]);
    expect(stored.packs[jobPacks[0]!.id]?.evidence).toEqual([]);
    expect(container.innerHTML).toContain("0 of");
  });

  it("prerequisite override needs a named supervisor", () => {
    const container = document.createElement("div");
    document.body.append(container);
    renderJobPack(container, jobPacks[1]!.id);
    confirmGate(container);
    // Gate confirmed but prerequisite unfinished: steps still locked.
    expect(container.querySelector<HTMLInputElement>('[data-job-tick="steps"]')?.disabled).toBe(true);
    const override = container.querySelector<HTMLInputElement>("[data-job-prereq-override]")!;
    override.checked = true;
    override.dispatchEvent(new Event("change"));
    // Unnamed override unlocks nothing.
    expect(container.querySelector<HTMLInputElement>('[data-job-tick="steps"]')?.disabled).toBe(true);
    const name = container.querySelector<HTMLInputElement>("[data-job-supervisor-name]")!;
    name.value = "M. Supervisor";
    name.dispatchEvent(new Event("change"));
    expect(container.querySelector<HTMLInputElement>('[data-job-tick="steps"]')?.disabled).toBe(false);
    expect(container.innerHTML).toContain("Override recorded for M. Supervisor");
    const stored = parseJobProgress(window.localStorage.getItem("vector-job-progress-v2"));
    expect(stored.packs[jobPacks[1]!.id]?.supervisorName).toBe("M. Supervisor");
  });

  it("shows sign-off as recorded only on a pass", () => {
    const pack = jobPacks[0]!;
    const seed = (result: string) => {
      window.localStorage.setItem("vector-job-progress-v2", JSON.stringify({
        packs: { [pack.id]: {
          version: pack.version, safetyConfirmed: true, prerequisiteOverride: false,
          supervisorName: "", steps: pack.steps.map((s) => s.id), evidence: [],
          readings: {}, assessor: { name: "A. Assessor", date: "2026-12-15", result },
        } },
      }));
      const container = document.createElement("div");
      renderJobPack(container, pack.id);
      return container.innerHTML;
    };
    expect(seed("not yet")).toContain("not yet");
    expect(seed("not yet")).not.toContain("Signed off:");
    expect(seed("pass")).toContain("Signed off:");
    expect(seed("")).toContain("Not signed off");
  });

  it("diagrams draw what their alt text promises", () => {
    const one = document.createElement("div");
    renderJobPack(one, jobPacks[0]!.id);
    expect(one.innerHTML).toContain("black lead → COM");
    expect(one.innerHTML).toContain("red lead → V");
    const three = document.createElement("div");
    renderJobPack(three, jobPacks[2]!.id);
    expect(three.innerHTML).toContain(">Fuse<");
    expect(three.innerHTML).toContain("1 · Battery + fuse near battery");
    expect(three.innerHTML).toContain("PV +/−");
    // Guides are present and expandable for print.
    expect(three.querySelectorAll("[data-job-guide]").length).toBe(2);
  });
});
