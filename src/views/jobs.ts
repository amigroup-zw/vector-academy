// Jobs views for the job-first redesign: pathway list (#/jobs) and one
// job pack (#/job?id=...), rendered as a short job card used during work
// with reference material collapsed into an appendix.
//
// Honesty rules enforced here (see docs/REDESIGN_JOB_FIRST.md):
// - prototype/supervision warning appears before any pack is offered;
// - the safety gate must be confirmed before steps unlock;
// - ticks are "my checklist", never evidence; readings are recorded at
//   checkpoints, and "supervised" is only shown with assessor name, date
//   and result entered;
// - sign-off levels are labelled as targets, not achievements.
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

function esc(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function list(items: string[]): string {
  return `<ul class="small">${items.map((item) => `<li>${esc(item)}</li>`).join("")}</ul>`;
}

const SIGN_OFF_LABELS: Record<JobPack["signOff"]["level"], string> = {
  watched: "I watched it",
  practised: "I practised it",
  supervised: "I did it supervised",
  "independent-verified": "I did it myself and it was verified",
};

const KIT_LABELS: Record<JobPack["kitTier"], string> = {
  "personal-tools": "Personal tools",
  "shared-training-kit": "Shared training kit",
  "customer-job-kit": "Customer job kit",
};

function prototypeWarning(): string {
  return `
    <article class="card" role="note" data-prototype-warning>
      <h2 class="card-title">Prototype — needs practitioner review</h2>
      <p class="small"><strong>These job packs are unreviewed prototypes, not approved training.</strong>
      Work supervised, follow the equipment manuals, and treat the stop rules as final.
      Do not use them for unsupervised work in a home.</p>
    </article>`;
}

function packProgressText(pack: JobPack, progress: JobProgress): string {
  const done = packProgress(progress, pack).steps.filter((id) =>
    pack.steps.some((step) => step.id === id),
  ).length;
  return done === 0
    ? "Not started"
    : done >= pack.steps.length
      ? "All checklist steps ticked"
      : `${done} of ${pack.steps.length} checklist steps ticked`;
}

/** Simple inline diagrams. Static, safe SVG; text comes from the pack. */
function diagramSvg(diagram: JobPackDiagram): string {
  const common = `role="img" aria-label="${esc(diagram.altText)}" style="width:100%;max-width:520px;height:auto;display:block"`;
  if (diagram.kind === "battery-probes") {
    return `<svg ${common} viewBox="0 0 520 190">
      <rect x="60" y="60" width="170" height="90" rx="8" fill="none" stroke="currentColor" stroke-width="3"/>
      <text x="85" y="50" font-size="22" fill="currentColor">−</text>
      <text x="195" y="50" font-size="22" fill="currentColor">+</text>
      <text x="95" y="115" font-size="16" fill="currentColor">12 V battery</text>
      <line x1="95" y1="60" x2="360" y2="55" stroke="currentColor" stroke-width="3"/>
      <line x1="205" y1="60" x2="410" y2="55" stroke="#c0392b" stroke-width="3"/>
      <rect x="340" y="40" width="130" height="110" rx="10" fill="none" stroke="currentColor" stroke-width="3"/>
      <text x="362" y="90" font-size="16" fill="currentColor">DC volts</text>
      <text x="352" y="118" font-size="13" fill="currentColor">black COM · red V</text>
    </svg>`;
  }
  if (diagram.kind === "dc-lighting-parallel") {
    return `<svg ${common} viewBox="0 0 520 230">
      <rect x="20" y="85" width="90" height="60" rx="8" fill="none" stroke="currentColor" stroke-width="3"/>
      <text x="38" y="120" font-size="14" fill="currentColor">Battery</text>
      <line x1="110" y1="95" x2="150" y2="95" stroke="#c0392b" stroke-width="3"/>
      <rect x="150" y="82" width="55" height="26" fill="none" stroke="currentColor" stroke-width="3"/>
      <text x="152" y="72" font-size="13" fill="currentColor">Fuse (near battery)</text>
      <line x1="205" y1="95" x2="250" y2="95" stroke="#c0392b" stroke-width="3"/>
      <line x1="250" y1="95" x2="285" y2="78" stroke="currentColor" stroke-width="3"/>
      <text x="248" y="68" font-size="13" fill="currentColor">Switch</text>
      <line x1="285" y1="95" x2="470" y2="95" stroke="#c0392b" stroke-width="3"/>
      <line x1="110" y1="135" x2="470" y2="135" stroke="currentColor" stroke-width="3"/>
      <line x1="350" y1="95" x2="350" y2="135" stroke="currentColor" stroke-width="2"/>
      <line x1="440" y1="95" x2="440" y2="135" stroke="currentColor" stroke-width="2"/>
      <circle cx="350" cy="115" r="11" fill="none" stroke="currentColor" stroke-width="2"/>
      <circle cx="440" cy="115" r="11" fill="none" stroke="currentColor" stroke-width="2"/>
      <text x="320" y="165" font-size="13" fill="currentColor">Lamp 1</text>
      <text x="410" y="165" font-size="13" fill="currentColor">Lamp 2 (parallel)</text>
      <text x="20" y="205" font-size="13" fill="currentColor">Fuse out? Test from the load side of the fuse holder.</text>
    </svg>`;
  }
  return `<svg ${common} viewBox="0 0 520 240">
    <rect x="200" y="70" width="150" height="100" rx="10" fill="none" stroke="currentColor" stroke-width="3"/>
    <text x="228" y="112" font-size="16" fill="currentColor">Controller</text>
    <text x="212" y="140" font-size="12" fill="currentColor">PV · Battery · Load</text>
    <rect x="30" y="30" width="110" height="55" rx="6" fill="none" stroke="currentColor" stroke-width="3"/>
    <text x="58" y="63" font-size="14" fill="currentColor">Panel</text>
    <line x1="140" y1="58" x2="230" y2="70" stroke="currentColor" stroke-width="3"/>
    <text x="150" y="45" font-size="13" fill="currentColor">2 · Panel</text>
    <rect x="30" y="150" width="110" height="55" rx="6" fill="none" stroke="currentColor" stroke-width="3"/>
    <text x="52" y="183" font-size="14" fill="currentColor">Battery</text>
    <line x1="140" y1="178" x2="230" y2="170" stroke="#c0392b" stroke-width="3"/>
    <text x="145" y="205" font-size="13" fill="currentColor">1 · Battery + fuse</text>
    <circle cx="455" cy="120" r="18" fill="none" stroke="currentColor" stroke-width="3"/>
    <line x1="350" y1="120" x2="437" y2="120" stroke="currentColor" stroke-width="3"/>
    <text x="395" y="95" font-size="13" fill="currentColor">3 · Load</text>
    <text x="30" y="232" font-size="13" fill="currentColor">Manual order wins. Disconnect in reverse.</text>
  </svg>`;
}

function diagramsHtml(pack: JobPack): string {
  return pack.diagrams
    .map(
      (diagram) => `
      <figure style="margin:12px 0">
        ${diagramSvg(diagram)}
        <figcaption class="small muted"><strong>${esc(diagram.title)}.</strong> ${esc(diagram.caption)}</figcaption>
      </figure>`,
    )
    .join("");
}

/** The pathway list: warning first, then jobs in sequence. */
export function renderJobs(container: HTMLElement): void {
  const progress = loadProgress();
  const cards = jobPacks
    .map(
      (pack) => `
      <article class="card">
        <p class="muted small">Job ${pack.sequence} · ${esc(pack.stage)} · about ${pack.estimatedMinutes} minutes · ${esc(KIT_LABELS[pack.kitTier])}</p>
        <h2 class="card-title">${esc(pack.title)}</h2>
        <p class="small">${esc(pack.subtitle)}</p>
        <p class="small"><strong>Finished result:</strong> ${esc(pack.finishedResult)}</p>
        <p class="small muted">${esc(packProgressText(pack, progress))} · Target evidence level: ${esc(SIGN_OFF_LABELS[pack.signOff.level])} (target, not yet achieved)</p>
        <p><a class="btn" href="#/job?id=${encodeURIComponent(pack.id)}">Open this job →</a></p>
      </article>`,
    )
    .join("");

  container.innerHTML = `
    <section class="page">
      <div class="page-header">
        <div>
          <span class="eyebrow">Learn by doing the job</span>
          <h1 class="page-title">Solar Installer and Fault-Finder</h1>
          <p class="page-sub">Real jobs, in order. Each one ends with something working, measurements recorded, and evidence you can show. Everything here works offline.</p>
        </div>
      </div>
      ${prototypeWarning()}
      ${
        invalidJobPacks.length
          ? `<article class="card" role="alert"><h2 class="card-title">Some job packs could not be loaded</h2><p class="small">${invalidJobPacks.length} pack(s) failed validation and are hidden rather than shown broken. Staff: check the console for details.</p></article>`
          : ""
      }
      ${
        jobPacks.length
          ? `<div class="grid grid-2">${cards}</div>`
          : `<article class="card"><h2 class="card-title">No job packs yet</h2><p class="small">The first job packs are being prepared.</p></article>`
      }
    </section>`;
}

function checkpointHtml(
  pack: JobPack,
  checkpoint: JobPackCheckpoint,
  reading: string,
  locked: boolean,
): string {
  const branches = checkpoint.branches
    .map(
      (branch) => `
        <li>
          <strong>If you read ${esc(branch.ifYouRead)}:</strong> ${esc(branch.likelyCause)}
          <br /><span class="muted">Check next:</span> ${esc(branch.checkNext)}${branch.stop ? ' <strong>Stop work and get help.</strong>' : ""}
        </li>`,
    )
    .join("");
  const inputId = `reading-${pack.id}-${checkpoint.id}`;
  return `
    <div class="card" style="margin:10px 0">
      <h3 class="card-title">Measure: ${esc(checkpoint.title)}</h3>
      <p class="small"><strong>How:</strong> ${esc(checkpoint.howToMeasure)}</p>
      <p class="small"><strong>A good result:</strong> ${esc(checkpoint.expected)}</p>
      <ul class="small">${branches}</ul>
      <p class="small">
        <label for="${esc(inputId)}"><strong>Your reading / recorded values</strong> (saved on this device)</label><br />
        <input id="${esc(inputId)}" type="text" data-job-reading="${esc(checkpoint.id)}"
          value="${esc(reading)}" ${locked ? "disabled" : ""}
          placeholder="e.g. 12.64 V, rested, flooded lead-acid"
          style="width:100%;min-height:44px;margin-top:6px" />
      </p>
    </div>`;
}

function sizingHtml(pack: JobPack): string {
  if (!pack.sizingGuide && !pack.matchingGuide) return "";
  const sizing = pack.sizingGuide
    ? `<details class="card"><summary><strong>${esc(pack.sizingGuide.title)}</strong></summary>
        <h3 class="card-title">Method</h3>${list(pack.sizingGuide.method)}
        <h3 class="card-title">Worked example</h3>${list(pack.sizingGuide.workedExample)}
        <h3 class="card-title">Selection rules</h3>${list(pack.sizingGuide.selectionRules)}
      </details>`
    : "";
  const matching = pack.matchingGuide
    ? `<details class="card"><summary><strong>${esc(pack.matchingGuide.title)}</strong></summary>
        ${pack.matchingGuide.rows
          .map(
            (row) => `<p class="small"><strong>${esc(row.check)}</strong><br />
              PWM: ${esc(row.pwm)}<br />MPPT: ${esc(row.mppt)}<br />
              <span class="muted">Record:</span> ${esc(row.record)}</p>`,
          )
          .join("")}
      </details>`
    : "";
  return sizing + matching;
}

/** One job pack: short job card first, reference appendix collapsed. */
export function renderJobPack(container: HTMLElement, id: string): void {
  const pack = jobPack(id);
  if (!pack) {
    container.innerHTML = `
      <section class="page">
        <div class="page-header"><div>
          <span class="eyebrow">Jobs</span>
          <h1 class="page-title">Job not found</h1>
          <p class="page-sub">That job pack is not on this device.</p>
        </div></div>
        <p><a class="btn" href="#/jobs">Back to jobs →</a></p>
      </section>`;
    return;
  }

  const progress = loadProgress();
  const mine = packProgress(progress, pack);
  const tickedSteps = new Set(mine.steps);
  const tickedEvidence = new Set(mine.evidence);
  const checkpointsById = new Map(pack.checkpoints.map((c) => [c.id, c]));
  const next = nextJobPack(pack.id);
  const prerequisites = pack.prerequisites
    .map((prereqId) => jobPack(prereqId))
    .filter((p): p is JobPack => p !== null);
  const incompletePrereqs = prerequisites.filter((p) => {
    const pp = packProgress(progress, p);
    return pp.steps.filter((s) => p.steps.some((step) => step.id === s)).length < p.steps.length;
  });
  const prereqLocked = incompletePrereqs.length > 0 && !mine.prerequisiteOverride;
  const stepsLocked = !mine.safetyConfirmed || prereqLocked;
  const assessorComplete = Boolean(
    mine.assessor.name.trim() && mine.assessor.date.trim() && mine.assessor.result.trim(),
  );

  const stepsHtml = pack.steps
    .map((step, index) => {
      const checkpoint = step.checkpointId ? checkpointsById.get(step.checkpointId) : undefined;
      const previousDone =
        index === 0 || tickedSteps.has(pack.steps[index - 1]!.id) || tickedSteps.has(step.id);
      const disabled = stepsLocked || !previousDone;
      const inputId = `steps-${pack.id}-${step.id}`;
      return `
      <div style="display:flex;gap:12px;align-items:flex-start;padding:12px 0;border-top:1px solid rgba(127,127,127,.25)">
        <input type="checkbox" id="${esc(inputId)}" data-job-tick="steps" data-item="${esc(step.id)}"
          ${tickedSteps.has(step.id) ? "checked" : ""} ${disabled ? "disabled" : ""}
          style="width:26px;height:26px;flex:0 0 auto;margin-top:2px" />
        <div style="flex:1">
          <label for="${esc(inputId)}" style="cursor:pointer"><strong>${index + 1}. ${esc(step.title)}</strong></label>
          <span class="small" style="display:block;margin-top:4px">${esc(step.action)}</span>
          <span class="small muted" style="display:block;margin-top:4px">${esc(step.detail)}</span>
          ${step.warning ? `<span class="small" style="display:block;margin-top:6px"><strong>Careful:</strong> ${esc(step.warning)}</span>` : ""}
          ${!previousDone && !stepsLocked ? `<span class="small muted" style="display:block;margin-top:6px">Tick the previous step first — order matters in this job.</span>` : ""}
          ${checkpoint ? checkpointHtml(pack, checkpoint, mine.readings[checkpoint.id] ?? "", stepsLocked) : ""}
        </div>
      </div>`;
    })
    .join("");

  const evidenceHtml = pack.evidence
    .map((item) => {
      const inputId = `evidence-${pack.id}-${item.id}`;
      return `
      <div style="display:flex;gap:12px;align-items:flex-start;padding:12px 0;border-top:1px solid rgba(127,127,127,.25)">
        <input type="checkbox" id="${esc(inputId)}" data-job-tick="evidence" data-item="${esc(item.id)}"
          ${tickedEvidence.has(item.id) ? "checked" : ""} style="width:26px;height:26px;flex:0 0 auto;margin-top:2px" />
        <div style="flex:1">
          <label for="${esc(inputId)}" style="cursor:pointer"><strong>${esc(item.capture)}</strong></label>
          <span class="small muted" style="display:block;margin-top:4px">${esc(item.why)}</span>
        </div>
      </div>`;
    })
    .join("");

  container.innerHTML = `
    <style>
      @media print {
        [data-job-appendix], [data-job-print], [data-job-reset] { display: none !important; }
        .page { font-size: 12pt; }
      }
    </style>
    <section class="page">
      <div class="page-header">
        <div>
          <span class="eyebrow">Job ${pack.sequence} · ${esc(pack.stage)} · ${esc(KIT_LABELS[pack.kitTier])}</span>
          <h1 class="page-title">${esc(pack.title)}</h1>
          <p class="page-sub">${esc(pack.subtitle)} About ${pack.estimatedMinutes} minutes. Works offline.</p>
        </div>
        <div class="row">
          <button type="button" class="btn btn-secondary" data-job-print>Print job card</button>
          <a class="btn btn-secondary" href="#/jobs">All jobs</a>
        </div>
      </div>

      ${pack.review.status !== "approved" ? prototypeWarning() : ""}
      <p class="small muted">${esc(pack.review.note)}</p>

      <article class="card" data-job-card>
        <h2 class="card-title">Job card</h2>
        <p class="small">${esc(pack.customerSituation)}</p>
        <p class="small"><strong>Finished result:</strong> ${esc(pack.finishedResult)}</p>
        <h3 class="card-title">Scope and limits</h3>
        <p class="small"><strong>In scope:</strong></p>${list(pack.scope.inScope)}
        <p class="small"><strong>Out of scope:</strong></p>${list(pack.scope.outOfScope)}
        <p class="small"><strong>Limits:</strong></p>${list(pack.scope.limits)}
        <p class="small"><strong>Kit:</strong> ${esc(KIT_LABELS[pack.kitTier])}. ${esc(pack.kitNotes)}</p>
        ${diagramsHtml(pack)}
        ${
          prerequisites.length
            ? `<p class="small"><strong>Do first:</strong> ${prerequisites
                .map((p) => `<a href="#/job?id=${encodeURIComponent(p.id)}">${esc(p.title)}</a>`)
                .join(" · ")}</p>`
            : ""
        }
        ${
          incompletePrereqs.length
            ? `<div class="card" role="note">
                <p class="small"><strong>Prerequisite not finished:</strong> ${incompletePrereqs.map((p) => esc(p.title)).join(", ")}.
                Finish the earlier job checklist first, or record a supervisor override.</p>
                <label class="small"><input type="checkbox" data-job-prereq-override ${mine.prerequisiteOverride ? "checked" : ""} />
                My supervisor agrees I may start this job now</label>
              </div>`
            : ""
        }
      </article>

      <article class="card">
        <h2 class="card-title">Safety gate — before you touch anything</h2>
        ${list(pack.safety.gate)}
        <h3 class="card-title">Stop rules</h3>
        ${list(pack.safety.stopRules)}
        <p class="small"><strong>Wear / use:</strong> ${pack.safety.ppe.map(esc).join(" · ")}</p>
        <label class="small">
          <input type="checkbox" data-job-safety-confirm ${mine.safetyConfirmed ? "checked" : ""} />
          <strong>I have checked every safety-gate item and I understand the stop rules.</strong>
          Steps stay locked until this is ticked.
        </label>
      </article>

      ${sizingHtml(pack)}

      <article class="card">
        <h2 class="card-title">Do the job — my checklist</h2>
        <p class="small muted" data-job-progress aria-live="polite">${esc(packProgressText(pack, progress))}. Ticks are my checklist, not evidence. Readings you enter are the evidence.</p>
        ${stepsLocked ? `<p class="small"><strong>Steps locked:</strong> ${!mine.safetyConfirmed ? "confirm the safety gate above" : "finish the prerequisite job or record a supervisor override"}.</p>` : ""}
        ${stepsHtml}
        <p style="margin-top:14px"><button type="button" class="btn btn-secondary" data-job-reset>Clear my checklist, readings and assessor entry for this job</button></p>
      </article>

      <article class="card">
        <h2 class="card-title">Evidence to capture</h2>
        <p class="small">Target evidence level for this job: <strong>${esc(SIGN_OFF_LABELS[pack.signOff.level])}</strong> (target, not yet achieved). ${esc(pack.signOff.statement)}</p>
        <p class="small">${
          assessorComplete
            ? `Assessor recorded: <strong>${esc(mine.assessor.name)}</strong>, ${esc(mine.assessor.date)}, result: <strong>${esc(mine.assessor.result)}</strong>.`
            : "Not signed off: no assessor name, date and result recorded yet. Ticking boxes does not make this supervised."
        }</p>
        ${evidenceHtml}
        <h3 class="card-title">Assessor sign-off</h3>
        <p class="small">
          <label>Assessor name<br /><input type="text" data-job-assessor="name" value="${esc(mine.assessor.name)}" style="width:100%;min-height:44px" /></label><br />
          <label>Date<br /><input type="date" data-job-assessor="date" value="${esc(mine.assessor.date)}" style="width:100%;min-height:44px" /></label><br />
          <label>Result<br />
            <select data-job-assessor="result" style="width:100%;min-height:44px">
              <option value="" ${mine.assessor.result === "" ? "selected" : ""}>Not assessed</option>
              <option value="pass" ${mine.assessor.result === "pass" ? "selected" : ""}>Pass</option>
              <option value="not yet" ${mine.assessor.result === "not yet" ? "selected" : ""}>Not yet</option>
            </select>
          </label>
        </p>
        <h3 class="card-title">An assessor will check</h3>
        ${list(pack.signOff.assessorChecks)}
      </article>

      <div data-job-appendix>
        <details class="card">
          <summary><strong>Reference appendix — tools and materials</strong></summary>
          <h3 class="card-title">Tools</h3>
          <ul class="small">${pack.tools.map((tool) => `<li><strong>${esc(tool.name)}</strong> — ${esc(tool.purpose)}${tool.alternatives.length ? `<br /><span class="muted">If you do not have one:</span> ${tool.alternatives.map(esc).join("; ")}` : ""}</li>`).join("")}</ul>
          <h3 class="card-title">Materials</h3>
          <ul class="small">${pack.materials.map((material) => `<li><strong>${esc(material.name)}</strong> — ${esc(material.specification)}<br /><span class="muted">${esc(material.notes)}</span>${material.alternatives.length ? `<br /><span class="muted">Alternatives:</span> ${material.alternatives.map(esc).join("; ")}` : ""}</li>`).join("")}</ul>
        </details>
        <details class="card">
          <summary><strong>Reference appendix — mistakes, ideas, glossary</strong></summary>
          <h3 class="card-title">Mistakes that cause failures</h3>
          <ul class="small">${pack.commonMistakes.map((m) => `<li><strong>${esc(m.mistake)}</strong> ${esc(m.whyItMatters)}<br /><span class="muted">Do instead:</span> ${esc(m.doInstead)}</li>`).join("")}</ul>
          <h3 class="card-title">The ideas behind this job</h3>
          ${pack.theory.map((item) => `<h3 class="card-title">${esc(item.title)}</h3><p class="small">${esc(item.plainEnglish)}</p><p class="small muted">Why it matters now: ${esc(item.whyItMattersNow)}</p>`).join("")}
          <h3 class="card-title">Glossary</h3>
          <ul class="small">${pack.glossary.map((g) => `<li><strong>${esc(g.term)}:</strong> ${esc(g.plainMeaning)} <span class="muted">${esc(g.localLanguageNote)}</span></li>`).join("")}</ul>
          <h3 class="card-title">After this job you can</h3>
          ${list(pack.canDoAfter)}
        </details>
        <details class="card">
          <summary><strong>Reference appendix — practise another way, offline notes</strong></summary>
          <p class="small"><strong>${esc(pack.practiceVariation.title)}.</strong> ${esc(pack.practiceVariation.task)}</p>
          <p class="small"><strong>Success looks like:</strong> ${esc(pack.practiceVariation.successLooksLike)}</p>
          <h3 class="card-title">Offline notes</h3>
          ${list(pack.offlineNotes)}
        </details>
      </div>

      ${
        next
          ? `<p style="margin-top:12px"><a class="btn" href="#/job?id=${encodeURIComponent(next.id)}">Next job: ${esc(next.title)} →</a></p>`
          : ""
      }
    </section>`;

  const update = (mutate: (entry: PackProgress) => void, rerender = false) => {
    const current = loadProgress();
    const entry = packProgress(current, pack);
    mutate(entry);
    current.packs[pack.id] = entry;
    saveProgress(current);
    if (rerender) renderJobPack(container, pack.id);
    return current;
  };

  container.querySelector<HTMLInputElement>("[data-job-safety-confirm]")?.addEventListener("change", (event) => {
    const input = event.target as HTMLInputElement;
    update((entry) => { entry.safetyConfirmed = input.checked; }, true);
  });
  container.querySelector<HTMLInputElement>("[data-job-prereq-override]")?.addEventListener("change", (event) => {
    const input = event.target as HTMLInputElement;
    update((entry) => { entry.prerequisiteOverride = input.checked; }, true);
  });
  container.querySelectorAll<HTMLInputElement>("[data-job-tick]").forEach((input) => {
    input.addEventListener("change", () => {
      const kind = input.getAttribute("data-job-tick") as "steps" | "evidence" | null;
      const itemId = input.getAttribute("data-item");
      if (!kind || !itemId) return;
      const current = update((entry) => {
        const ticked = new Set(entry[kind]);
        if (input.checked) ticked.add(itemId);
        else ticked.delete(itemId);
        entry[kind] = [...ticked];
      });
      // Re-render so step-order locking updates immediately.
      if (kind === "steps") renderJobPack(container, pack.id);
      else {
        const label = container.querySelector("[data-job-progress]");
        if (label) label.textContent = `${packProgressText(pack, current)}. Ticks are my checklist, not evidence.`;
      }
    });
  });
  container.querySelectorAll<HTMLInputElement>("[data-job-reading]").forEach((input) => {
    input.addEventListener("input", () => {
      const checkpointId = input.getAttribute("data-job-reading");
      if (!checkpointId) return;
      update((entry) => { entry.readings[checkpointId] = input.value; });
    });
  });
  container.querySelectorAll<HTMLInputElement | HTMLSelectElement>("[data-job-assessor]").forEach((input) => {
    input.addEventListener("change", () => {
      const field = input.getAttribute("data-job-assessor") as "name" | "date" | "result" | null;
      if (!field) return;
      update((entry) => { entry.assessor[field] = input.value; }, true);
    });
  });
  container.querySelector<HTMLButtonElement>("[data-job-print]")?.addEventListener("click", () => {
    window.print();
  });
  container.querySelector<HTMLButtonElement>("[data-job-reset]")?.addEventListener("click", () => {
    const current = loadProgress();
    delete current.packs[pack.id];
    saveProgress(current);
    renderJobPack(container, pack.id);
  });
}
