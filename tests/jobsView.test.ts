import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import {
  JOB_ANCHOR_SCROLL_MARGIN_PX,
  nextBarShouldShow,
  parseJobProgress,
  renderJobPack,
  renderJobs,
} from "../src/views/jobs";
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
    expect(html.indexOf("data-prototype-warning")).toBeLessThan(html.indexOf("Start Job 1"));
    // Short chip, full honesty wording still present for assistive tech.
    expect(html).toContain("Target: practised");
    expect(html).toContain("Target evidence level");
    expect(html).toContain("target, not yet achieved");
    expect(html).not.toContain("Evidence level: I practised it");
  });

  it("locks steps until theory check AND safety gate are confirmed", () => {
    const container = document.createElement("div");
    renderJobPack(container, jobPacks[0]!.id);
    const firstStep = container.querySelector<HTMLInputElement>('[data-job-tick="steps"]');
    expect(firstStep?.disabled).toBe(true);
    expect(container.innerHTML).toContain("Steps locked");
    expect(container.innerHTML).toContain("Theory before touch");
    expect(container.innerHTML).toContain("Understand first");
    // Safety gate alone no longer unlocks: theory comes first.
    const gate = container.querySelector<HTMLInputElement>("[data-job-safety-confirm]")!;
    gate.checked = true;
    gate.dispatchEvent(new Event("change"));
    expect(container.querySelector<HTMLInputElement>('[data-job-tick="steps"]')?.disabled).toBe(true);
    const theory = container.querySelector<HTMLInputElement>("[data-job-theory-confirm]")!;
    theory.checked = true;
    theory.dispatchEvent(new Event("change"));
    expect(container.innerHTML).toContain("self-marked");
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
    for (const sel of ["[data-job-theory-confirm]", "[data-job-safety-confirm]"]) {
      const box = container.querySelector<HTMLInputElement>(sel)!;
      box.checked = true;
      box.dispatchEvent(new Event("change"));
    }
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
    for (const sel of ["[data-job-theory-confirm]", "[data-job-safety-confirm]"]) {
      const box = container.querySelector<HTMLInputElement>(sel)!;
      box.checked = true;
      box.dispatchEvent(new Event("change"));
    }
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
    expect(container.innerHTML).toContain(`0/${jobPacks[0]!.steps.length} steps`);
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

  it("diagrams draw what their alt text promises, at legible size", () => {
    const containers = jobPacks.map((pack) => {
      const container = document.createElement("div");
      renderJobPack(container, pack.id);
      return container;
    });
    // Job 1: distinct terminals, meter display, COM and VΩ sockets.
    expect(containers[0]!.innerHTML).toContain(">DC V<");
    expect(containers[0]!.innerHTML).toContain(">COM<");
    expect(containers[0]!.innerHTML).toContain(">VΩ<");
    expect(containers[0]!.innerHTML).toContain("12 V battery");
    // Job 2: fuse, switch in positive, parallel lamps.
    expect(containers[1]!.innerHTML).toContain(">Fuse<");
    expect(containers[1]!.innerHTML).toContain(">Switch<");
    expect(containers[1]!.innerHTML).toContain(">Lamp 1<");
    expect(containers[1]!.innerHTML).toContain(">Lamp 2<");
    // Job 3: six labelled controller terminals, fuse, numbered order.
    for (const label of ["Batt +", "Batt −", "PV +", "PV −", "Load +", "Load −"]) {
      expect(containers[2]!.innerHTML).toContain(`>${label}<`);
    }
    expect(containers[2]!.innerHTML).toContain(">Fuse<");
    expect(containers[2]!.querySelectorAll("[data-job-guide]").length).toBeGreaterThanOrEqual(6);
    // Label floor: viewBox 640 wide at ~340px => scale 0.53, so font-size
    // 26 renders at ~13.8px; nothing smaller may ship.
    for (const container of containers) {
      const svg = container.querySelector("figure.diagram svg")!;
      expect(svg.getAttribute("viewBox")).toMatch(/^0 0 640 /);
      const sizes = [...svg.innerHTML.matchAll(/font-size="(\d+)"/g)].map((m) =>
        Number(m[1]),
      );
      expect(Math.min(...sizes)).toBeGreaterThanOrEqual(26);
    }
  });
});

describe("visual polish: next bar, anchors, locked, gate copy", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.body.innerHTML = "";
  });

  it("locked job next bar is short, with the full title accessible", () => {
    const container = document.createElement("div");
    renderJobPack(container, jobPacks[2]!.id);
    const bar = container.querySelector(".job-nextbar .btn")!;
    expect(bar.querySelector(".nextbar-label")?.textContent).toBe(
      "Locked — finish Job 1 first",
    );
    expect(bar.getAttribute("aria-label")).toContain(jobPacks[0]!.title);
    expect(bar.textContent).not.toContain(jobPacks[0]!.title);
  });

  it("next bar names the actual next incomplete action", () => {
    const container = document.createElement("div");
    document.body.append(container);
    renderJobPack(container, jobPacks[0]!.id);
    expect(container.querySelector(".nextbar-label")?.textContent).toContain(
      "theory check",
    );
    const theory = container.querySelector<HTMLInputElement>("[data-job-theory-confirm]")!;
    theory.checked = true;
    theory.dispatchEvent(new Event("change"));
    expect(container.querySelector(".nextbar-label")?.textContent).toContain(
      "safety gate",
    );
    const gate = container.querySelector<HTMLInputElement>("[data-job-safety-confirm]")!;
    gate.checked = true;
    gate.dispatchEvent(new Event("change"));
    expect(container.querySelector(".nextbar-label")?.textContent).toContain(
      `Next: step 1 of ${jobPacks[0]!.steps.length}`,
    );
    // Tick steps 1-2: step 2's checkpoint reading becomes the next action.
    for (const index of [0, 1]) {
      const step = container.querySelectorAll<HTMLInputElement>('[data-job-tick="steps"]')[index]!;
      step.checked = true;
      step.dispatchEvent(new Event("change"));
    }
    expect(container.querySelector(".nextbar-label")?.textContent).toContain(
      "record your reading",
    );
  });

  it("safety-gate copy is state-aware", () => {
    const container = document.createElement("div");
    document.body.append(container);
    renderJobPack(container, jobPacks[0]!.id);
    expect(container.innerHTML).toContain("stay locked until this is ticked");
    const gate = container.querySelector<HTMLInputElement>("[data-job-safety-confirm]")!;
    gate.checked = true;
    gate.dispatchEvent(new Event("change"));
    expect(container.innerHTML).toContain("Safety gate confirmed");
    expect(container.innerHTML).not.toContain("stay locked until this is ticked");
    expect(container.querySelector(".gate-confirm.is-confirmed")).not.toBeNull();
  });

  it("locked pathway cards use the locked treatment, current stays primary", () => {
    const container = document.createElement("div");
    renderJobs(container);
    const locked = container.querySelector(".pathway-item.is-locked")!;
    expect(locked.querySelector(".btn-locked")).not.toBeNull();
    // Short visible label fits one line at 360px (no ellipsis); the
    // prerequisite wording sits in the note above and the aria-label.
    expect(locked.querySelector(".btn-locked .btn-label")?.textContent).toBe(
      "Locked · Preview",
    );
    expect(locked.querySelector(".locked-note")?.textContent).toContain(
      "finish Job 1 first",
    );
    expect(locked.querySelector(".btn-locked")?.getAttribute("aria-label")).toContain(
      "finish Job 1 first",
    );
    expect(locked.querySelector(".chip-locked")?.textContent).toContain("Locked");
    const current = container.querySelector(".pathway-item.is-current")!;
    expect(current.querySelector(".btn-locked")).toBeNull();
    expect(current.querySelector(".btn")?.textContent).toContain("Start Job 1");
    expect(current.querySelector(".btn")?.textContent).not.toContain("…");
    expect(current.querySelector(".btn")?.getAttribute("aria-label")).toContain(
      jobPacks[0]!.title,
    );
    // Compact warning still precedes the first offer.
    expect(container.querySelector(".prototype-banner.is-compact")).not.toBeNull();
  });

  it("anchor offset maths: header + gap + sticky + breathing room", () => {
    // 56px app header + 4px gap + 90px compact sticky header + 12px room.
    expect(JOB_ANCHOR_SCROLL_MARGIN_PX).toBe(56 + 4 + 90 + 12);
    const css = readFileSync("src/styles/field.css", "utf8");
    expect(css).toContain("--field-sticky-h: 90px;");
    // Job-pack header budget: compression tokens/rules that keep the
    // full progress/phase card above the bottom nav in the first
    // viewport on Job 3 (longest header) at 390x797 / 360x740.
    expect(css).toContain("--field-job-gap: 10px;");
    expect(css).toContain("--field-job-title-size: clamp(24px, 6.2vw, 30px);");
    expect(css).toContain(".content:has(.page-job) { padding-top: 10px !important; }");
    expect(css).toContain(".page-job { gap: var(--field-job-gap); }");
    expect(css).toContain("font-size: var(--field-job-title-size) !important;");
    expect(css).toContain(".page-job .prototype-banner { padding: var(--field-job-banner-pad); gap: 10px; }");
    expect(css).toContain("min-height: 44px !important; padding: 8px 14px !important;");
    expect(css).toContain("min-height: 42px; padding: 4px 1px 3px;");
    expect(css).toContain(`--field-anchor-offset: calc(${JOB_ANCHOR_SCROLL_MARGIN_PX}px`);
    expect(css).toContain(".phase, .step, .checkpoint, #safety-gate { scroll-margin-top: var(--field-anchor-offset); }");
    expect(css).toContain("scroll-padding-bottom");
    // Eyebrow glyphs cannot clip: field letter-spacing wins over the
    // legacy 0.17em !important, with inline-start padding.
    expect(css).toContain("letter-spacing: 0.08em !important");
    expect(css).toContain("padding-left: 3px");
    // Every element can scroll clear of next bar + bottom nav.
    expect(css).toContain("scroll-margin-bottom: calc(var(--field-nextbar-h) + var(--field-bottomnav-h) + 28px");
    expect(css).toContain(".page-job { padding-bottom: calc(var(--field-nextbar-h) + var(--field-bottomnav-h) + 40px); }");
    // Next bar can never overflow its container.
    expect(css).toContain(".nextbar-label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }");
    // Compact sticky header: one row of five equal phase segments.
    expect(css).toContain("grid-template-columns: repeat(5, minmax(0, 1fr))");
    // Tab labels never truncate: short labels, no ellipsis on the label.
    expect(css).toContain(".phase-tab-label { display: block; text-align: center; white-space: nowrap; letter-spacing: -0.01em; }");
    expect(css).not.toContain(".phase-tab-label { display: block; text-align: center; white-space: nowrap; overflow: hidden");
    // Next bar is fixed (fully visible), never a sticky sliver, and
    // centred by auto margins — never transform, which the legacy
    // .page > * view-enter animation (fill both, transform: none)
    // overrides, pushing the pill off the right edge.
    expect(css).toContain("position: fixed; left: 16px; right: 16px; margin-inline: auto;");
    expect(css).not.toContain("left: 50%; transform: translateX(-50%)");
    expect(css).toContain(".page > .job-nextbar { animation: none; }");
    // Stacking: the pill is the primary action and overlaps the sticky
    // progress card at page top, so its z-index must sit above the
    // card's — but below the legacy bottom nav (mobile.css: 60), sheet
    // backdrop (90) and modal overlay (170).
    const zToken = (name: string) =>
      Number(css.match(new RegExp(`--field-z-${name}:\\s*(\\d+)`))?.[1]);
    expect(css).toContain("z-index: var(--field-z-sticky);");
    expect(css).toContain("z-index: var(--field-z-nextbar);");
    expect(zToken("nextbar")).toBeGreaterThan(zToken("sticky"));
    expect(zToken("nextbar")).toBeLessThan(60);
    expect(css).toContain("width: min(640px, calc(100vw - 32px));");
    expect(css).toContain("bottom: calc(var(--field-bottomnav-h) + 6px + env(safe-area-inset-bottom))");
    // Desktop search is a single-line field, never the 48px icon
    // square (label + Ctrl K wrapped vertically and spilled below
    // the header); on phones the label/chip hide, icon only.
    expect(css).toContain(".topbar .topbar-search .grow, .topbar .topbar-search .mono { display: none; }");
    expect(css).toContain("flex: 1 1 280px;");
    expect(css).toContain(".topbar .topbar-search .grow {");
    expect(css).toContain("overflow: hidden; text-overflow: ellipsis; white-space: nowrap;");
    expect(css).toContain(".topbar-actions { flex: none;");
  });

  it("next bar reveal threshold: hidden at page top, shown past the phase card", () => {
    // Sentinel (just after the progress/phase card) still below the
    // anchor offset = card low in first viewport = pill would cover
    // the phase tabs, so it stays hidden.
    expect(nextBarShouldShow(JOB_ANCHOR_SCROLL_MARGIN_PX + 1)).toBe(false);
    expect(nextBarShouldShow(600)).toBe(false);
    // Sentinel reaches/passes the offset = scrolled past the card.
    expect(nextBarShouldShow(JOB_ANCHOR_SCROLL_MARGIN_PX)).toBe(true);
    expect(nextBarShouldShow(0)).toBe(true);
    expect(nextBarShouldShow(-200)).toBe(true);
  });

  it("next bar hides/shows with scroll, inert while hidden, focus rescued", () => {
    // Force the scroll-listener fallback so the test drives updates.
    vi.stubGlobal("IntersectionObserver", undefined);
    try {
      const container = document.createElement("div");
      document.body.append(container);
      renderJobPack(container, jobPacks[0]!.id);
      const sentinel = container.querySelector<HTMLElement>(".job-nextbar-sentinel")!;
      const bar = container.querySelector<HTMLElement>(".job-nextbar")!;
      // Sentinel sits immediately after the progress/phase card.
      expect(sentinel.previousElementSibling?.classList.contains("job-sticky")).toBe(true);
      let sentinelTop = 600; // page top: card low, tabs would be covered
      sentinel.getBoundingClientRect = () =>
        ({ top: sentinelTop }) as DOMRect;
      window.dispatchEvent(new Event("scroll"));
      expect(bar.classList.contains("is-visible")).toBe(false);
      expect(bar.hasAttribute("inert")).toBe(true);
      expect(bar.getAttribute("aria-hidden")).toBe("true");

      sentinelTop = 100; // scrolled past the card
      window.dispatchEvent(new Event("scroll"));
      expect(bar.classList.contains("is-visible")).toBe(true);
      expect(bar.hasAttribute("inert")).toBe(false);
      expect(bar.getAttribute("aria-hidden")).toBe("false");

      // Focus the pill, scroll back to top: focus must move to the
      // current phase tab, never stay on (or be dropped by) the
      // now-hidden pill.
      bar.querySelector<HTMLElement>(".btn")!.focus();
      expect(bar.contains(document.activeElement)).toBe(true);
      sentinelTop = 600;
      window.dispatchEvent(new Event("scroll"));
      expect(bar.classList.contains("is-visible")).toBe(false);
      expect(document.activeElement?.classList.contains("phase-tab")).toBe(true);
      expect(document.activeElement?.classList.contains("is-current")).toBe(true);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("next bar CSS: hidden by default, visible class, reduced motion", () => {
    const css = readFileSync("src/styles/field.css", "utf8");
    // Hidden state removes it from view, pointer and (with inert in
    // the view) keyboard reach; fixed position = no layout shift.
    expect(css).toContain("visibility: hidden;");
    expect(css).toContain("pointer-events: none;");
    expect(css).toContain(".job-nextbar.is-visible {");
    expect(css).toContain("visibility: visible;");
    expect(css).toContain("pointer-events: auto;");
    expect(css).toContain(".job-nextbar-sentinel { height: 1px; margin-bottom: -1px; }");
    // Reduced motion: instant show/hide, no slide or visibility lag.
    expect(css).toContain(
      ".job-nextbar, .job-nextbar.is-visible { transition: none; transform: none; }",
    );
  });

  it("phase tab labels are short and consistent on every job", () => {
    for (const pack of jobPacks) {
      const container = document.createElement("div");
      renderJobPack(container, pack.id);
      const labels = [...container.querySelectorAll(".phase-tab-label")].map(
        (el) => el.textContent?.trim(),
      );
      expect(labels).toEqual(["1 Learn", "2 Ready", "3 Do", "4 Prove", "5 Finish"]);
      // Full phase names remain in aria-labels and headings.
      const aria = [...container.querySelectorAll(".phase-tab")].map((el) =>
        el.getAttribute("aria-label"),
      );
      expect(aria[0]).toContain("Understand first");
      expect(aria[1]).toContain("Before you start");
      expect(aria[4]).toContain("Hand over");
      expect(container.innerHTML).toContain(">Understand first</h2>");
      expect(container.innerHTML).toContain(">Hand over</h2>");
    }
  });

  it("step checkbox is in the header row, body is full width below", () => {
    const container = document.createElement("div");
    renderJobPack(container, jobPacks[0]!.id);
    const step = container.querySelector(".step")!;
    expect(step.querySelector(".step-head input[type=checkbox]")).not.toBeNull();
    expect(step.querySelector(".step-head .step-title")).not.toBeNull();
    expect(step.querySelector(".step-body")).not.toBeNull();
    expect(step.querySelector(".step-head .step-body")).toBeNull();
  });
});
