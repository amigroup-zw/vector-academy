// Jobs views for the job-first redesign: pathway timeline (#/jobs) and one
// job pack (#/job?id=...) as a guided workflow — Before you start, Do the
// job, Prove it, Hand over — rather than a document to read.
//
// Honesty rules enforced here (see docs/REDESIGN_JOB_FIRST.md and
// docs/DESIGN_SYSTEM.md):
// - prototype/supervision warning appears before any pack is offered;
// - the safety gate must be confirmed before steps, readings or evidence
//   unlock, and each reading unlocks only when its step is reached;
// - a prerequisite override must name the supervisor who agreed it;
// - ticks are "my checklist", never evidence; readings are the evidence;
// - sign-off is only shown as recorded on a pass, with assessor name/date;
// - sign-off levels are labelled as targets, not achievements;
// - re-rendering restores focus to the control the learner just used, so
//   keyboard and screen-reader users are never dumped at the top.
// Progress is kept in localStorage, keyed by pack version, so a learner
// can put the phone down mid-job offline and pick up where they left off.

import { invalidJobPacks, jobPack, jobPacks, nextJobPack } from "../data/jobPacks";
import type { JobPack, JobPackCheckpoint, JobPackDiagram } from "../../schemas/jobPack";

const PROGRESS_KEY = "vector-job-progress-v2";

interface PackProgress {
  /** Pack version this progress belongs to; a version change resets it. */
  version: string;
  safetyConfirmed: boolean;
  prerequisiteOverride: boolean;
  /** Name of the supervisor who agreed the override; required to unlock. */
  supervisorName: string;
  steps: string[];
  evidence: string[];
  readings: Record<string, string>;
  assessor: { name: string; date: string; result: string };
}

interface JobProgress {
  packs: Record<string, PackProgress>;
}

function emptyPackProgress(version: string): PackProgress {
  return {
    version,
    safetyConfirmed: false,
    prerequisiteOverride: false,
    supervisorName: "",
    steps: [],
    evidence: [],
    readings: {},
    assessor: { name: "", date: "", result: "" },
  };
}

function stringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function stringRecord(value: unknown): Record<string, string> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const out: Record<string, string> = {};
  for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
    if (typeof entry === "string") out[key] = entry;
  }
  return out;
}

/** Parse stored progress defensively: corrupted data must never throw. */
export function parseJobProgress(raw: string | null): JobProgress {
  if (!raw) return { packs: {} };
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { packs: {} };
    }
    const packsRaw = (parsed as Record<string, unknown>).packs;
    if (!packsRaw || typeof packsRaw !== "object" || Array.isArray(packsRaw)) {
      return { packs: {} };
    }
    const packs: Record<string, PackProgress> = {};
    for (const [packId, entry] of Object.entries(packsRaw as Record<string, unknown>)) {
      if (!entry || typeof entry !== "object" || Array.isArray(entry)) continue;
      const e = entry as Record<string, unknown>;
      const assessorRaw =
        e.assessor && typeof e.assessor === "object" && !Array.isArray(e.assessor)
          ? (e.assessor as Record<string, unknown>)
          : {};
      packs[packId] = {
        version: typeof e.version === "string" ? e.version : "",
        safetyConfirmed: e.safetyConfirmed === true,
        prerequisiteOverride: e.prerequisiteOverride === true,
        supervisorName: typeof e.supervisorName === "string" ? e.supervisorName : "",
        steps: stringArray(e.steps),
        evidence: stringArray(e.evidence),
        readings: stringRecord(e.readings),
        assessor: {
          name: typeof assessorRaw.name === "string" ? assessorRaw.name : "",
          date: typeof assessorRaw.date === "string" ? assessorRaw.date : "",
          result: typeof assessorRaw.result === "string" ? assessorRaw.result : "",
        },
      };
    }
    return { packs };
  } catch {
    return { packs: {} };
  }
}

function loadProgress(): JobProgress {
  try {
    return parseJobProgress(window.localStorage.getItem(PROGRESS_KEY));
  } catch {
    return { packs: {} };
  }
}

function saveProgress(progress: JobProgress): void {
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Storage unavailable (private mode, full device): the pack still works.
  }
}

/** Progress for one pack; a pack-version change starts the checklist again. */
function packProgress(progress: JobProgress, pack: JobPack): PackProgress {
  const stored = progress.packs[pack.id];
  if (!stored || stored.version !== pack.version) {
    return emptyPackProgress(pack.version);
  }
  return stored;
}

/**
 * Steps are a sequence, not a set: only the longest ticked prefix counts.
 * Stored ticks beyond a gap (older app version, tampering) are ignored for
 * progress and gating rather than claiming later steps done out of order.
 */
export function normalizeSteps(pack: JobPack, ticked: string[]): string[] {
  const set = new Set(ticked);
  const prefix: string[] = [];
  for (const step of pack.steps) {
    if (!set.has(step.id)) break;
    prefix.push(step.id);
  }
  return prefix;
}

function esc(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function list(items: string[]): string {
  return `<ul>${items.map((item) => `<li>${esc(item)}</li>`).join("")}</ul>`;
}

export const SIGN_OFF_LABELS: Record<JobPack["signOff"]["level"], string> = {
  watched: "I watched it",
  practised: "I practised it",
  supervised: "I did it supervised",
  "independent-verified": "I did it myself and it was verified",
};

export const KIT_LABELS: Record<JobPack["kitTier"], string> = {
  "personal-tools": "Personal tools",
  "shared-training-kit": "Shared training kit",
  "customer-job-kit": "Customer job kit",
};

export type PathwayState = "done" | "current" | "locked" | "available";

export interface PathwayEntry {
  pack: JobPack;
  doneSteps: number;
  totalSteps: number;
  state: PathwayState;
}

/** Pathway state for Home and the jobs timeline, from stored progress. */
export function jobPathwaySummary(): {
  entries: PathwayEntry[];
  next: PathwayEntry | null;
  completedJobs: number;
} {
  const progress = loadProgress();
  const entries: PathwayEntry[] = jobPacks.map((pack) => {
    const doneSteps = normalizeSteps(pack, packProgress(progress, pack).steps).length;
    return { pack, doneSteps, totalSteps: pack.steps.length, state: "available" as PathwayState };
  });
  let currentAssigned = false;
  for (const entry of entries) {
    const prereqsDone = entry.pack.prerequisites.every((id) => {
      const pre = entries.find((e) => e.pack.id === id);
      return pre !== undefined && pre.doneSteps >= pre.totalSteps;
    });
    if (entry.doneSteps >= entry.totalSteps) entry.state = "done";
    else if (!prereqsDone) entry.state = "locked";
    else if (!currentAssigned) {
      entry.state = "current";
      currentAssigned = true;
    }
  }
  return {
    entries,
    next: entries.find((e) => e.state === "current") ?? null,
    completedJobs: entries.filter((e) => e.state === "done").length,
  };
}

export function prototypeWarning(): string {
  return `
    <article class="prototype-banner" role="note" data-prototype-warning>
      <span class="banner-mark" aria-hidden="true">!</span>
      <div>
        <h2>Prototype — needs practitioner review</h2>
        <p><strong>These job packs are unreviewed prototypes, not approved training.</strong>
        Work supervised, follow the equipment manuals, and treat the stop rules as final.
        Do not use them for unsupervised work in a home.</p>
      </div>
    </article>`;
}

function packProgressText(pack: JobPack, progress: JobProgress): string {
  const done = normalizeSteps(pack, packProgress(progress, pack).steps).length;
  return done === 0
    ? "Not started"
    : done >= pack.steps.length
      ? "All checklist steps ticked"
      : `${done} of ${pack.steps.length} checklist steps ticked`;
}

function chipsHtml(pack: JobPack, entry?: PathwayEntry): string {
  const stateChip =
    entry?.state === "done"
      ? `<span class="chip chip-done">✓ Checklist complete</span>`
      : entry?.state === "current"
        ? `<span class="chip chip-current">${entry.doneSteps > 0 ? `In progress · step ${entry.doneSteps + 1} of ${entry.totalSteps}` : "Start here"}</span>`
        : entry?.state === "locked"
          ? `<span class="chip chip-locked">Locked — finish the earlier job first</span>`
          : "";
  return `<div class="chip-row">
    ${stateChip}
    <span class="chip">About ${pack.estimatedMinutes} min</span>
    <span class="chip">${esc(KIT_LABELS[pack.kitTier])}</span>
    <span class="chip">Target evidence level: ${esc(SIGN_OFF_LABELS[pack.signOff.level])} (target, not yet achieved)</span>
  </div>`;
}

/**
 * Inline diagrams. Large, labelled, high contrast, static safe SVG.
 * Red is always positive, black always negative, and the two leads never
 * share a path. The controller diagram draws the battery fuse and +/-
 * polarity its alt text promises.
 */
function diagramSvg(diagram: JobPackDiagram): string {
  const common = `role="img" aria-label="${esc(diagram.altText)}" viewBox="0 0 560 260"`;
  const ink = "#14202e";
  const red = "#c1271b";
  if (diagram.kind === "battery-probes") {
    return `<svg ${common}>
      <rect x="40" y="80" width="170" height="100" rx="10" fill="#fff" stroke="${ink}" stroke-width="3"/>
      <text x="66" y="66" font-size="26" font-weight="700" fill="${ink}">−</text>
      <text x="176" y="66" font-size="26" font-weight="700" fill="${red}">+</text>
      <text x="72" y="138" font-size="18" fill="${ink}">12 V battery</text>
      <circle cx="72" cy="80" r="6" fill="${ink}"/>
      <circle cx="182" cy="80" r="6" fill="${red}"/>
      <path d="M72 74 V40 H400 V84" fill="none" stroke="${ink}" stroke-width="4"/>
      <path d="M182 74 V58 H452 V84" fill="none" stroke="${red}" stroke-width="4"/>
      <text x="196" y="34" font-size="15" font-weight="700" fill="${ink}">black lead → COM</text>
      <text x="300" y="52" font-size="15" font-weight="700" fill="${red}">red lead → V</text>
      <rect x="360" y="84" width="160" height="120" rx="12" fill="#fff" stroke="${ink}" stroke-width="3"/>
      <circle cx="400" cy="96" r="7" fill="${ink}"/>
      <circle cx="452" cy="96" r="7" fill="${red}"/>
      <text x="384" y="130" font-size="14" font-weight="700" fill="${ink}">COM</text>
      <text x="444" y="130" font-size="14" font-weight="700" fill="${red}">V</text>
      <text x="392" y="168" font-size="18" font-weight="700" fill="${ink}">DC volts</text>
      <text x="40" y="232" font-size="15" fill="${ink}">Black probe on − · red probe on + · tips apart</text>
    </svg>`;
  }
  if (diagram.kind === "dc-lighting-parallel") {
    return `<svg ${common}>
      <rect x="24" y="92" width="104" height="72" rx="10" fill="#fff" stroke="${ink}" stroke-width="3"/>
      <text x="44" y="126" font-size="16" fill="${ink}">Battery</text>
      <text x="104" y="112" font-size="18" font-weight="700" fill="${red}">+</text>
      <text x="104" y="156" font-size="18" font-weight="700" fill="${ink}">−</text>
      <line x1="128" y1="106" x2="164" y2="106" stroke="${red}" stroke-width="4"/>
      <rect x="164" y="92" width="58" height="28" fill="#fff" stroke="${ink}" stroke-width="3"/>
      <text x="150" y="78" font-size="15" font-weight="700" fill="${ink}">Fuse near battery</text>
      <line x1="222" y1="106" x2="272" y2="106" stroke="${red}" stroke-width="4"/>
      <circle cx="272" cy="106" r="5" fill="${ink}"/>
      <line x1="272" y1="106" x2="306" y2="82" stroke="${ink}" stroke-width="4"/>
      <circle cx="312" cy="106" r="5" fill="${ink}"/>
      <text x="258" y="66" font-size="15" font-weight="700" fill="${ink}">Switch</text>
      <line x1="312" y1="106" x2="516" y2="106" stroke="${red}" stroke-width="4"/>
      <line x1="128" y1="150" x2="516" y2="150" stroke="${ink}" stroke-width="4"/>
      <line x1="392" y1="106" x2="392" y2="150" stroke="${ink}" stroke-width="3"/>
      <line x1="486" y1="106" x2="486" y2="150" stroke="${ink}" stroke-width="3"/>
      <circle cx="392" cy="128" r="13" fill="#fff" stroke="${ink}" stroke-width="3"/>
      <circle cx="486" cy="128" r="13" fill="#fff" stroke="${ink}" stroke-width="3"/>
      <text x="360" y="184" font-size="15" fill="${ink}">Lamp 1</text>
      <text x="438" y="184" font-size="15" fill="${ink}">Lamp 2 (parallel)</text>
      <text x="24" y="228" font-size="15" font-weight="700" fill="${ink}">Fuse out? Test from the LOAD side of the fuse holder.</text>
    </svg>`;
  }
  return `<svg ${common}>
    <rect x="216" y="66" width="168" height="128" rx="12" fill="#fff" stroke="${ink}" stroke-width="3"/>
    <text x="248" y="104" font-size="18" font-weight="700" fill="${ink}">Controller</text>
    <text x="232" y="134" font-size="14" fill="${ink}">PV +/− · Batt +/− · Load +/−</text>
    <text x="232" y="162" font-size="13" fill="${ink}">Manual order wins</text>
    <rect x="28" y="24" width="124" height="62" rx="8" fill="#fff" stroke="${ink}" stroke-width="3"/>
    <text x="62" y="52" font-size="16" fill="${ink}">Panel</text>
    <text x="128" y="44" font-size="16" font-weight="700" fill="${red}">+</text>
    <text x="128" y="76" font-size="16" font-weight="700" fill="${ink}">−</text>
    <path d="M152 42 H196 V92 H216" fill="none" stroke="${red}" stroke-width="4"/>
    <path d="M152 68 H182 V112 H216" fill="none" stroke="${ink}" stroke-width="4"/>
    <text x="154" y="30" font-size="15" font-weight="700" fill="${ink}">2 · Panel</text>
    <rect x="28" y="168" width="124" height="62" rx="8" fill="#fff" stroke="${ink}" stroke-width="3"/>
    <text x="56" y="196" font-size="16" fill="${ink}">Battery</text>
    <text x="128" y="188" font-size="16" font-weight="700" fill="${red}">+</text>
    <text x="128" y="220" font-size="16" font-weight="700" fill="${ink}">−</text>
    <line x1="152" y1="184" x2="176" y2="184" stroke="${red}" stroke-width="4"/>
    <rect x="176" y="170" width="52" height="28" fill="#fff" stroke="${ink}" stroke-width="3"/>
    <text x="182" y="189" font-size="13" font-weight="700" fill="${ink}">Fuse</text>
    <path d="M228 184 H252 V150 H216" fill="none" stroke="${red}" stroke-width="4" transform="translate(0,-6)"/>
    <path d="M152 214 H196 V170 H216" fill="none" stroke="${ink}" stroke-width="4"/>
    <text x="154" y="248" font-size="15" font-weight="700" fill="${ink}">1 · Battery + fuse near battery</text>
    <circle cx="492" cy="130" r="22" fill="#fff" stroke="${ink}" stroke-width="3"/>
    <path d="M384 116 H470" stroke="${red}" stroke-width="4"/>
    <path d="M384 146 H470" stroke="${ink}" stroke-width="4"/>
    <text x="398" y="102" font-size="15" font-weight="700" fill="${ink}">3 · Load +/−</text>
    <text x="462" y="184" font-size="15" fill="${ink}">Lamp</text>
  </svg>`;
}

function diagramsHtml(pack: JobPack): string {
  return pack.diagrams
    .map(
      (diagram) => `
      <figure class="diagram">
        ${diagramSvg(diagram)}
        <figcaption><strong>${esc(diagram.title)}.</strong> ${esc(diagram.caption)}</figcaption>
      </figure>`,
    )
    .join("");
}

/** The pathway timeline: warning first, then jobs in sequence. */
export function renderJobs(container: HTMLElement): void {
  const { entries } = jobPathwaySummary();
  const items = entries
    .map((entry) => {
      const pack = entry.pack;
      const node =
        entry.state === "done" ? "✓" : String(pack.sequence);
      const buttonText =
        entry.state === "done"
          ? "Review this job"
          : entry.state === "locked"
            ? "Look at this job"
            : entry.doneSteps > 0
              ? `Continue job ${pack.sequence}`
              : `Start job ${pack.sequence}`;
      return `
      <li class="pathway-item is-${entry.state}">
        <span class="pathway-node" aria-hidden="true">${node}</span>
        <article class="card pathway-card">
          <p class="eyebrow">Job ${pack.sequence} · ${esc(pack.stage)}</p>
          <h2>${esc(pack.title)}</h2>
          <p>${esc(pack.subtitle)}</p>
          <ul class="outcome-list">${pack.outcomeSummary.map((o) => `<li>${esc(o)}</li>`).join("")}</ul>
          ${chipsHtml(pack, entry)}
          ${
            entry.state === "locked"
              ? `<p class="small"><strong>Do the earlier job first.</strong> You can look at this job now, but its steps stay locked until the prerequisite checklist is finished or a named supervisor agrees an override.</p>`
              : ""
          }
          <p><a class="btn${entry.state === "locked" ? " btn-secondary" : ""} btn-block" href="#/job?id=${encodeURIComponent(pack.id)}">${buttonText} →</a></p>
        </article>
      </li>`;
    })
    .join("");

  container.innerHTML = `
    <section class="page">
      <div class="page-header">
        <span class="eyebrow">Solar Installer and Fault-Finder · Prototype pathway</span>
        <h1>Learn by doing the job</h1>
        <p class="page-sub">Three real jobs, in order. Each ends with something working, measurements recorded, and evidence you can show. Everything here works offline.</p>
      </div>
      ${prototypeWarning()}
      ${
        invalidJobPacks.length
          ? `<article class="card" role="alert"><h2>Some job packs could not be loaded</h2><p class="small">${invalidJobPacks.length} pack(s) failed validation and are hidden rather than shown broken. Staff: check the console for details.</p></article>`
          : ""
      }
      ${
        entries.length
          ? `<ol class="pathway">${items}</ol>`
          : `<article class="card"><h2>No job packs yet</h2><p class="small">The first job packs are being prepared.</p></article>`
      }
    </section>`;
}

function checkpointHtml(
  pack: JobPack,
  checkpoint: JobPackCheckpoint,
  reading: string,
  locked: boolean,
  lockNote: string,
): string {
  const branches = checkpoint.branches
    .map(
      (branch) => `
        <li>
          <strong>If you read ${esc(branch.ifYouRead)}:</strong> ${esc(branch.likelyCause)}
          <br /><span class="muted">Check next:</span> ${esc(branch.checkNext)}${branch.stop ? ' <span class="branch-stop">Stop work and get help.</span>' : ""}
        </li>`,
    )
    .join("");
  const inputId = `reading-${pack.id}-${checkpoint.id}`;
  return `
    <div class="checkpoint" id="checkpoint-${esc(checkpoint.id)}">
      <h3>Measure: ${esc(checkpoint.title)}</h3>
      <p class="small"><strong>How:</strong> ${esc(checkpoint.howToMeasure)}</p>
      <p class="expected"><strong>A good result:</strong> ${esc(checkpoint.expected)}</p>
      <details class="why">
        <summary>If your reading is different</summary>
        <div class="details-body"><ul class="branch-list">${branches}</ul></div>
      </details>
      <div class="reading-field">
        <label for="${esc(inputId)}">Your reading / recorded values (saved on this device)</label>
        <input id="${esc(inputId)}" type="text" data-job-reading="${esc(checkpoint.id)}"
          value="${esc(reading)}" ${locked ? "disabled" : ""}
          placeholder="e.g. 12.64 V, rested, flooded lead-acid" autocomplete="off" />
        ${locked ? `<p class="small muted">${esc(lockNote)}</p>` : ""}
      </div>
    </div>`;
}

function guidesHtml(pack: JobPack): string {
  if (!pack.sizingGuide && !pack.matchingGuide) return "";
  const sizing = pack.sizingGuide
    ? `<details class="guide" data-job-guide>
        <summary>${esc(pack.sizingGuide.title)}</summary>
        <div class="details-body">
          <h3>Method</h3>${list(pack.sizingGuide.method)}
          <h3>Worked example</h3>${list(pack.sizingGuide.workedExample)}
          <h3>Selection rules</h3>${list(pack.sizingGuide.selectionRules)}
        </div>
      </details>`
    : "";
  const matching = pack.matchingGuide
    ? `<details class="guide" data-job-guide>
        <summary>${esc(pack.matchingGuide.title)}</summary>
        <div class="details-body">
          ${pack.matchingGuide.rows
            .map(
              (row) => `<p><strong>${esc(row.check)}</strong><br />
                PWM: ${esc(row.pwm)}<br />MPPT: ${esc(row.mppt)}<br />
                <span class="muted">Record:</span> ${esc(row.record)}</p>`,
            )
            .join("")}
        </div>
      </details>`
    : "";
  return sizing + matching;
}

type PhaseId = "before" | "do" | "prove" | "handover";
const PHASES: { id: PhaseId; label: string }[] = [
  { id: "before", label: "Before you start" },
  { id: "do", label: "Do the job" },
  { id: "prove", label: "Prove it" },
  { id: "handover", label: "Hand over" },
];

/** One job pack as a guided workflow. */
export function renderJobPack(
  container: HTMLElement,
  id: string,
  focusSelector?: string,
): void {
  const pack = jobPack(id);
  if (!pack) {
    container.innerHTML = `
      <section class="page">
        <div class="page-header">
          <span class="eyebrow">Jobs</span>
          <h1>Job not found</h1>
          <p class="page-sub">That job pack is not on this device.</p>
        </div>
        <p><a class="btn" href="#/jobs">Back to jobs →</a></p>
      </section>`;
    return;
  }

  const progress = loadProgress();
  const mine = packProgress(progress, pack);
  const doneSteps = normalizeSteps(pack, mine.steps);
  const tickedSteps = new Set(doneSteps);
  const tickedEvidence = new Set(mine.evidence);
  const checkpointsById = new Map(pack.checkpoints.map((c) => [c.id, c]));
  const next = nextJobPack(pack.id);
  const prerequisites = pack.prerequisites
    .map((prereqId) => jobPack(prereqId))
    .filter((p): p is JobPack => p !== null);
  const incompletePrereqs = prerequisites.filter((p) => {
    const pp = packProgress(progress, p);
    return normalizeSteps(p, pp.steps).length < p.steps.length;
  });
  const overrideValid = mine.prerequisiteOverride && mine.supervisorName.trim().length > 0;
  const prereqLocked = incompletePrereqs.length > 0 && !overrideValid;
  const stepsLocked = !mine.safetyConfirmed || prereqLocked;
  const allStepsDone = doneSteps.length >= pack.steps.length;
  const currentStepIndex = allStepsDone ? -1 : doneSteps.length;
  const readingsDone = pack.checkpoints.filter(
    (c) => (mine.readings[c.id] ?? "").trim().length > 0,
  ).length;
  const assessorPass =
    mine.assessor.result === "pass" &&
    mine.assessor.name.trim().length > 0 &&
    mine.assessor.date.trim().length > 0;
  const assessorNotYet =
    mine.assessor.result === "not yet" && mine.assessor.name.trim().length > 0;

  const currentPhase: PhaseId = stepsLocked
    ? "before"
    : !allStepsDone
      ? "do"
      : readingsDone < pack.checkpoints.length
        ? "prove"
        : "handover";
  const phaseDone: Record<PhaseId, boolean> = {
    before: !stepsLocked,
    do: allStepsDone,
    prove: readingsDone >= pack.checkpoints.length,
    handover: assessorPass,
  };

  // Earliest step that references each checkpoint gates its reading input.
  const checkpointStepIndex = new Map<string, number>();
  pack.steps.forEach((step, index) => {
    if (step.checkpointId && !checkpointStepIndex.has(step.checkpointId)) {
      checkpointStepIndex.set(step.checkpointId, index);
    }
  });

  const stepsHtml = pack.steps
    .map((step, index) => {
      const checkpoint = step.checkpointId ? checkpointsById.get(step.checkpointId) : undefined;
      const isDone = tickedSteps.has(step.id);
      const isCurrent = index === currentStepIndex && !stepsLocked;
      const reachable = !stepsLocked && index <= doneSteps.length;
      const inputId = `steps-${pack.id}-${step.id}`;
      const body = `
        <span class="step-action">${esc(step.action)}</span>
        ${
          checkpoint
            ? `<span class="step-expected"><strong>Measure at this step:</strong> ${esc(checkpoint.title)}.
               <strong>A good result:</strong> ${esc(checkpoint.expected)}
               <button type="button" class="btn btn-ghost btn-sm" data-scroll-to="checkpoint-${esc(checkpoint.id)}">Record the reading ↓</button></span>`
            : ""
        }
        ${step.warning ? `<span class="stop-box" style="display:block"><strong>Careful:</strong> ${esc(step.warning)}</span>` : ""}
        <details class="why">
          <summary>Why / detail</summary>
          <div class="details-body"><p>${esc(step.detail)}</p></div>
        </details>`;
      return `
      <div class="step${isDone ? " is-done" : isCurrent ? " is-current" : " is-locked"}" id="step-${esc(step.id)}">
        <div class="step-head">
          <span class="step-check">
            <input type="checkbox" id="${esc(inputId)}" data-job-tick="steps" data-item="${esc(step.id)}"
              ${isDone ? "checked" : ""} ${reachable ? "" : "disabled"}
              aria-label="Step ${index + 1} done: ${esc(step.title)}" />
          </span>
          <div style="flex:1;min-width:0">
            <label class="step-title" for="${esc(inputId)}">${index + 1}. ${esc(step.title)}${isDone ? " ✓" : isCurrent ? " — do this now" : ""}</label>
            ${
              isDone
                ? `<details class="why"><summary>Step done — show detail</summary><div class="details-body">${body}</div></details>`
                : !reachable
                  ? `<details class="why"><summary>Preview this step</summary><div class="details-body">${body}</div></details>`
                  : body
            }
            ${
              !reachable && !isDone
                ? `<span class="step-lock-note">${stepsLocked ? "Locked until the safety gate above is confirmed." : "Locked until the step before it is ticked — order matters in this job."}</span>`
                : ""
            }
          </div>
        </div>
      </div>`;
    })
    .join("");

  const checkpointsHtml = pack.checkpoints
    .map((checkpoint) => {
      const stepIndex = checkpointStepIndex.get(checkpoint.id) ?? 0;
      const reached = !stepsLocked && doneSteps.length >= stepIndex;
      const lockNote = stepsLocked
        ? "Locked until the safety gate is confirmed."
        : `Locked until you reach step ${stepIndex + 1} (${pack.steps[stepIndex]?.title ?? ""}).`;
      return checkpointHtml(
        pack,
        checkpoint,
        mine.readings[checkpoint.id] ?? "",
        !reached,
        lockNote,
      );
    })
    .join("");

  const evidenceLocked = stepsLocked || !allStepsDone;
  const evidenceHtml = pack.evidence
    .map((item) => {
      const inputId = `evidence-${pack.id}-${item.id}`;
      return `
      <div class="check-row">
        <input type="checkbox" id="${esc(inputId)}" data-job-tick="evidence" data-item="${esc(item.id)}"
          ${tickedEvidence.has(item.id) ? "checked" : ""} ${evidenceLocked ? "disabled" : ""} />
        <div style="flex:1;min-width:0">
          <label class="check-label" for="${esc(inputId)}">${esc(item.capture)}</label>
          <span class="check-why">${esc(item.why)}</span>
        </div>
      </div>`;
    })
    .join("");

  const nextAction = prereqLocked
    ? `<a class="btn" href="#/job?id=${encodeURIComponent(incompletePrereqs[0]!.id)}">Finish the earlier job first: ${esc(incompletePrereqs[0]!.title)} →</a>`
    : !mine.safetyConfirmed
      ? `<button type="button" class="btn" data-scroll-to="safety-gate">Read the safety gate, then confirm it ↑</button>`
      : !allStepsDone
        ? `<button type="button" class="btn" data-scroll-to="step-${esc(pack.steps[currentStepIndex]!.id)}">Next: step ${currentStepIndex + 1} — ${esc(pack.steps[currentStepIndex]!.title)} ↓</button>`
        : readingsDone < pack.checkpoints.length
          ? `<button type="button" class="btn" data-scroll-to="phase-prove">Record your readings (${readingsDone} of ${pack.checkpoints.length} done) ↓</button>`
          : !assessorPass
            ? `<button type="button" class="btn" data-scroll-to="phase-handover">Capture evidence and hand over ↓</button>`
            : next
              ? `<a class="btn" href="#/job?id=${encodeURIComponent(next.id)}">Next job: ${esc(next.title)} →</a>`
              : `<a class="btn" href="#/jobs">Back to the pathway →</a>`;

  container.innerHTML = `
    <section class="page">
      <div class="page-header">
        <span class="eyebrow">Job ${pack.sequence} · ${esc(pack.stage)}</span>
        <h1>${esc(pack.title)}</h1>
        <p class="page-sub">${esc(pack.subtitle)}</p>
        ${chipsHtml(pack)}
        <div class="job-actions">
          <button type="button" class="btn btn-secondary" data-job-print>Print job card</button>
          <a class="btn btn-secondary" href="#/jobs">All jobs</a>
        </div>
      </div>

      ${pack.review.status !== "approved" ? prototypeWarning() : ""}

      <div class="job-sticky" aria-label="Job progress">
        <div class="job-sticky-row">
          <span class="phase-label">${esc(PHASES.find((p) => p.id === currentPhase)!.label)}</span>
          <span class="step-count" data-job-progress aria-live="polite">${esc(packProgressText(pack, progress))} · ${readingsDone} of ${pack.checkpoints.length} readings recorded</span>
        </div>
        <div class="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="${pack.steps.length}" aria-valuenow="${doneSteps.length}" aria-label="Checklist steps ticked">
          <div class="progress-fill" style="width:${Math.round((doneSteps.length / pack.steps.length) * 100)}%"></div>
        </div>
        <nav class="phase-tabs" aria-label="Job phases">
          ${PHASES.map(
            (phase, i) =>
              `<button type="button" class="phase-tab${phase.id === currentPhase ? " is-current" : phaseDone[phase.id] ? " is-done" : ""}" data-scroll-to="phase-${phase.id}">${i + 1} · ${phase.label}${phaseDone[phase.id] ? " ✓" : ""}</button>`,
          ).join("")}
        </nav>
      </div>

      <section class="phase" id="phase-before" aria-labelledby="phase-before-title">
        <div class="phase-head"><span class="phase-num" aria-hidden="true">1</span><h2 id="phase-before-title">Before you start</h2></div>
        <p class="phase-intro">Know the finished job, check the kit, pass the safety gate. Nothing is touched before this phase.</p>

        <article class="card">
          <h3>The job</h3>
          <p class="small">${esc(pack.customerSituation)}</p>
          <ul class="outcome-list">${pack.outcomeSummary.map((o) => `<li>${esc(o)}</li>`).join("")}</ul>
          <details class="why">
            <summary>Finished result, scope and limits</summary>
            <div class="details-body">
              <p><strong>Finished result:</strong> ${esc(pack.finishedResult)}</p>
              <p><strong>In scope:</strong></p>${list(pack.scope.inScope)}
              <p><strong>Out of scope:</strong></p>${list(pack.scope.outOfScope)}
              <p><strong>Limits:</strong></p>${list(pack.scope.limits)}
            </div>
          </details>
          ${diagramsHtml(pack)}
          ${
            prerequisites.length
              ? `<p class="small"><strong>Do first:</strong> ${prerequisites
                  .map((p) => `<a href="#/job?id=${encodeURIComponent(p.id)}">${esc(p.title)}</a>`)
                  .join(" · ")}</p>`
              : ""
          }
        </article>

        <article class="card">
          <h3>Kit check — ${esc(KIT_LABELS[pack.kitTier])}</h3>
          <p class="small">${esc(pack.kitNotes)}</p>
          <details class="why">
            <summary>Kit list — ${pack.tools.length} tools, ${pack.materials.length} materials</summary>
            <div class="details-body">
          <ul class="kit-list">
            ${pack.tools.map((tool) => `<li><strong>${esc(tool.name)}</strong> — ${esc(tool.purpose)}${tool.alternatives.length ? `<br /><span class="muted">If you do not have one:</span> ${tool.alternatives.map(esc).join("; ")}` : ""}</li>`).join("")}
            ${pack.materials.map((material) => `<li><strong>${esc(material.name)}</strong> — ${esc(material.specification)}<br /><span class="muted">${esc(material.notes)}</span>${material.alternatives.length ? `<br /><span class="muted">Alternatives:</span> ${material.alternatives.map(esc).join("; ")}` : ""}</li>`).join("")}
          </ul>
            </div>
          </details>
          ${guidesHtml(pack)}
        </article>

        ${
          incompletePrereqs.length
            ? `<article class="card" role="note">
                <h3>Prerequisite not finished</h3>
                <p class="small">Finish first: ${incompletePrereqs.map((p) => esc(p.title)).join(", ")}.
                A supervisor may agree an override, but it must be named — an unnamed tick unlocks nothing.</p>
                <div class="field-block">
                  <label for="supervisor-name-${esc(pack.id)}">Supervisor name</label>
                  <input id="supervisor-name-${esc(pack.id)}" type="text" data-job-supervisor-name
                    value="${esc(mine.supervisorName)}" placeholder="Who agreed you may start?" autocomplete="off" />
                </div>
                <label class="gate-confirm">
                  <input type="checkbox" data-job-prereq-override ${mine.prerequisiteOverride ? "checked" : ""} />
                  <span><strong>My supervisor agrees I may start this job now.</strong>
                  ${overrideValid ? `Override recorded for ${esc(mine.supervisorName.trim())}.` : "Steps stay locked until the supervisor is named above and this is ticked."}</span>
                </label>
              </article>`
            : ""
        }

        <article class="card safety-card" id="safety-gate">
          <h3>Safety gate — before you touch anything</h3>
          ${list(pack.safety.gate)}
          <h3>Stop rules</h3>
          <div class="stop-box">${list(pack.safety.stopRules)}</div>
          <p class="small"><strong>Wear / use:</strong> ${pack.safety.ppe.map(esc).join(" · ")}</p>
          <label class="gate-confirm">
            <input type="checkbox" data-job-safety-confirm ${mine.safetyConfirmed ? "checked" : ""} />
            <span><strong>I have checked every safety-gate item and I understand the stop rules.</strong>
            Steps, readings and evidence stay locked until this is ticked.</span>
          </label>
        </article>
      </section>

      <section class="phase" id="phase-do" aria-labelledby="phase-do-title">
        <div class="phase-head"><span class="phase-num" aria-hidden="true">2</span><h2 id="phase-do-title">Do the job</h2></div>
        <p class="phase-intro">One step at a time, in order. Ticks are my checklist, not evidence — the readings in “Prove it” are the evidence.</p>
        ${
          stepsLocked
            ? `<p class="stop-box"><strong>Steps locked:</strong> ${prereqLocked ? "finish the prerequisite job, or record a named supervisor override above" : "confirm the safety gate above"}.</p>`
            : ""
        }
        ${stepsHtml}
      </section>

      <section class="phase" id="phase-prove" aria-labelledby="phase-prove-title">
        <div class="phase-head"><span class="phase-num" aria-hidden="true">3</span><h2 id="phase-prove-title">Prove it</h2></div>
        <p class="phase-intro">Record what you actually measured. A reading unlocks when you reach its step.</p>
        ${checkpointsHtml}
      </section>

      <section class="phase" id="phase-handover" aria-labelledby="phase-handover-title">
        <div class="phase-head"><span class="phase-num" aria-hidden="true">4</span><h2 id="phase-handover-title">Hand over</h2></div>
        <p class="phase-intro">Evidence and sign-off. Target evidence level: <strong>${esc(SIGN_OFF_LABELS[pack.signOff.level])}</strong> (target, not yet achieved).</p>
        <article class="card">
          <p class="small">${esc(pack.signOff.statement)}</p>
          <p class="signoff-state${assessorPass ? " is-pass" : ""}">${
            assessorPass
              ? `Signed off: <strong>${esc(mine.assessor.name.trim())}</strong>, ${esc(mine.assessor.date)}, result: <strong>pass</strong>.`
              : assessorNotYet
                ? `Assessed by <strong>${esc(mine.assessor.name.trim())}</strong>${mine.assessor.date ? `, ${esc(mine.assessor.date)}` : ""}: <strong>not yet</strong>. This is not a sign-off — agree what to practise and be assessed again.`
                : "Not signed off: no assessor pass recorded yet. Ticking boxes does not make this supervised."
          }</p>
          <h3>Evidence to capture</h3>
          ${
            evidenceLocked
              ? `<p class="small"><strong>Evidence locked</strong> until every checklist step is ticked${stepsLocked ? " and the safety gate is confirmed" : ""}.</p>`
              : ""
          }
          ${evidenceHtml}
          <h3>Assessor sign-off</h3>
          <div class="field-block">
            <label for="assessor-name-${esc(pack.id)}">Assessor name</label>
            <input id="assessor-name-${esc(pack.id)}" type="text" data-job-assessor="name" value="${esc(mine.assessor.name)}" ${evidenceLocked ? "disabled" : ""} autocomplete="off" />
          </div>
          <div class="field-block">
            <label for="assessor-date-${esc(pack.id)}">Date</label>
            <input id="assessor-date-${esc(pack.id)}" type="date" data-job-assessor="date" value="${esc(mine.assessor.date)}" ${evidenceLocked ? "disabled" : ""} />
          </div>
          <div class="field-block">
            <label for="assessor-result-${esc(pack.id)}">Result</label>
            <select id="assessor-result-${esc(pack.id)}" data-job-assessor="result" ${evidenceLocked ? "disabled" : ""}>
              <option value="" ${mine.assessor.result === "" ? "selected" : ""}>Not assessed</option>
              <option value="pass" ${mine.assessor.result === "pass" ? "selected" : ""}>Pass</option>
              <option value="not yet" ${mine.assessor.result === "not yet" ? "selected" : ""}>Not yet</option>
            </select>
          </div>
          <details class="why">
            <summary>An assessor will check</summary>
            <div class="details-body">${list(pack.signOff.assessorChecks)}</div>
          </details>
          <p style="margin-top:14px"><button type="button" class="btn btn-secondary" data-job-reset>Clear my checklist, readings and assessor entry for this job</button></p>
        </article>
      </section>

      <div data-job-appendix>
        <details class="appendix">
          <summary>Reference appendix — mistakes, ideas, glossary</summary>
          <div class="details-body">
            <h3>Mistakes that cause failures</h3>
            <ul>${pack.commonMistakes.map((m) => `<li><strong>${esc(m.mistake)}</strong> ${esc(m.whyItMatters)}<br /><span class="muted">Do instead:</span> ${esc(m.doInstead)}</li>`).join("")}</ul>
            <h3>The ideas behind this job</h3>
            ${pack.theory.map((item) => `<h3>${esc(item.title)}</h3><p>${esc(item.plainEnglish)}</p><p class="muted">Why it matters now: ${esc(item.whyItMattersNow)}</p>`).join("")}
            <h3>Glossary</h3>
            <ul>${pack.glossary.map((g) => `<li><strong>${esc(g.term)}:</strong> ${esc(g.plainMeaning)} <span class="muted">${esc(g.localLanguageNote)}</span></li>`).join("")}</ul>
            <h3>After this job you can</h3>
            ${list(pack.canDoAfter)}
          </div>
        </details>
        <details class="appendix">
          <summary>Reference appendix — practise another way, offline notes</summary>
          <div class="details-body">
            <p><strong>${esc(pack.practiceVariation.title)}.</strong> ${esc(pack.practiceVariation.task)}</p>
            <p><strong>Success looks like:</strong> ${esc(pack.practiceVariation.successLooksLike)}</p>
            <h3>Offline notes</h3>
            ${list(pack.offlineNotes)}
            <h3>Review status</h3>
            <p>${esc(pack.review.note)}</p>
          </div>
        </details>
      </div>

      <div class="job-nextbar">${nextAction}</div>
    </section>`;

  if (focusSelector) {
    container.querySelector<HTMLElement>(focusSelector)?.focus({ preventScroll: true });
  }

  const rerender = (selector?: string) => renderJobPack(container, pack.id, selector);
  const update = (mutate: (entry: PackProgress) => void) => {
    const current = loadProgress();
    const entry = packProgress(current, pack);
    entry.steps = normalizeSteps(pack, entry.steps);
    mutate(entry);
    current.packs[pack.id] = entry;
    saveProgress(current);
    return current;
  };

  container.querySelector<HTMLInputElement>("[data-job-safety-confirm]")?.addEventListener("change", (event) => {
    const input = event.target as HTMLInputElement;
    update((entry) => { entry.safetyConfirmed = input.checked; });
    rerender("[data-job-safety-confirm]");
  });
  container.querySelector<HTMLInputElement>("[data-job-prereq-override]")?.addEventListener("change", (event) => {
    const input = event.target as HTMLInputElement;
    update((entry) => { entry.prerequisiteOverride = input.checked; });
    rerender("[data-job-prereq-override]");
  });
  container.querySelector<HTMLInputElement>("[data-job-supervisor-name]")?.addEventListener("change", (event) => {
    const input = event.target as HTMLInputElement;
    update((entry) => { entry.supervisorName = input.value; });
    rerender("[data-job-supervisor-name]");
  });
  container.querySelectorAll<HTMLInputElement>("[data-job-tick]").forEach((input) => {
    input.addEventListener("change", () => {
      const kind = input.getAttribute("data-job-tick") as "steps" | "evidence" | null;
      const itemId = input.getAttribute("data-item");
      if (!kind || !itemId) return;
      update((entry) => {
        if (kind === "steps") {
          const index = pack.steps.findIndex((s) => s.id === itemId);
          if (input.checked) {
            entry.steps = normalizeSteps(pack, [...entry.steps, itemId]);
          } else {
            // Unticking cascades: later steps and evidence no longer stand.
            entry.steps = entry.steps.filter(
              (s) => pack.steps.findIndex((step) => step.id === s) < index,
            );
            entry.evidence = [];
          }
        } else {
          const ticked = new Set(entry.evidence);
          if (input.checked) ticked.add(itemId);
          else ticked.delete(itemId);
          entry.evidence = [...ticked];
        }
      });
      rerender(`[data-job-tick="${kind}"][data-item="${itemId}"]`);
    });
  });
  container.querySelectorAll<HTMLInputElement>("[data-job-reading]").forEach((input) => {
    input.addEventListener("input", () => {
      const checkpointId = input.getAttribute("data-job-reading");
      if (!checkpointId) return;
      update((entry) => { entry.readings[checkpointId] = input.value; });
    });
    input.addEventListener("change", () => {
      const checkpointId = input.getAttribute("data-job-reading");
      if (checkpointId) rerender(`[data-job-reading="${checkpointId}"]`);
    });
  });
  container.querySelectorAll<HTMLInputElement | HTMLSelectElement>("[data-job-assessor]").forEach((input) => {
    input.addEventListener("change", () => {
      const field = input.getAttribute("data-job-assessor") as "name" | "date" | "result" | null;
      if (!field) return;
      update((entry) => { entry.assessor[field] = input.value; });
      rerender(`[data-job-assessor="${field}"]`);
    });
  });
  container.querySelectorAll<HTMLElement>("[data-scroll-to]").forEach((el) => {
    el.addEventListener("click", () => {
      const targetId = el.getAttribute("data-scroll-to");
      const target = targetId ? container.querySelector<HTMLElement>(`#${targetId}`) : null;
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
      target?.querySelector<HTMLElement>("input:not([disabled]), button, summary")?.focus({ preventScroll: true });
    });
  });
  container.querySelector<HTMLButtonElement>("[data-job-print]")?.addEventListener("click", () => {
    // The printed card must carry guides and reference expanded.
    const closed = [...container.querySelectorAll<HTMLDetailsElement>("details:not([open])")];
    closed.forEach((d) => { d.open = true; });
    const restore = () => {
      closed.forEach((d) => { d.open = false; });
      window.removeEventListener("afterprint", restore);
    };
    window.addEventListener("afterprint", restore);
    window.print();
  });
  container.querySelector<HTMLButtonElement>("[data-job-reset]")?.addEventListener("click", () => {
    const current = loadProgress();
    delete current.packs[pack.id];
    saveProgress(current);
    rerender("[data-job-safety-confirm]");
  });
}
