// Jobs views for the job-first redesign: the pathway list (#/jobs) and a
// single job pack (#/job?id=...).
//
// A pack is rendered as work to do, not a document to read: safety gate
// first, then tickable steps with measurement checkpoints and fault
// branches, then evidence to capture. Ticked steps and evidence are kept
// in localStorage so a learner can put the phone down mid-job, lose
// connectivity, and pick up where they left off. Nothing here needs a
// network connection or an account.
//
// See docs/REDESIGN_JOB_FIRST.md.

import { jobPack, jobPacks, nextJobPack } from "../data/jobPacks";
import type { JobPack, JobPackCheckpoint } from "../../schemas/jobPack";

const PROGRESS_KEY = "vector-job-progress-v1";

interface JobProgress {
  /** packId -> ticked step ids */
  steps: Record<string, string[]>;
  /** packId -> ticked evidence ids */
  evidence: Record<string, string[]>;
}

function loadProgress(): JobProgress {
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return { steps: {}, evidence: {} };
    const parsed = JSON.parse(raw) as Partial<JobProgress>;
    return {
      steps: parsed.steps && typeof parsed.steps === "object" ? parsed.steps : {},
      evidence: parsed.evidence && typeof parsed.evidence === "object" ? parsed.evidence : {},
    };
  } catch {
    return { steps: {}, evidence: {} };
  }
}

function saveProgress(progress: JobProgress): void {
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Storage can be unavailable (private mode, full device). The job pack
    // must still work; ticks simply will not persist.
  }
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

function reviewBanner(pack: JobPack): string {
  if (pack.review.status === "approved") return "";
  return `
    <article class="card" role="note">
      <h2 class="card-title">Prototype — needs practitioner review</h2>
      <p class="small">${esc(pack.review.note)}</p>
      <p class="small muted">Work supervised, follow the equipment manuals, and treat the stop rules as final.</p>
    </article>`;
}

function packProgressText(pack: JobPack, progress: JobProgress): string {
  const done = (progress.steps[pack.id] ?? []).filter((id) =>
    pack.steps.some((step) => step.id === id),
  ).length;
  return done === 0
    ? "Not started"
    : done >= pack.steps.length
      ? "All steps ticked"
      : `${done} of ${pack.steps.length} steps ticked`;
}

/** The pathway list: jobs in sequence, not a course library. */
export function renderJobs(container: HTMLElement): void {
  const progress = loadProgress();
  const cards = jobPacks
    .map(
      (pack) => `
      <article class="card">
        <p class="muted small">Job ${pack.sequence} · ${esc(pack.stage)} · about ${pack.estimatedMinutes} minutes</p>
        <h2 class="card-title">${esc(pack.title)}</h2>
        <p class="small">${esc(pack.subtitle)}</p>
        <p class="small"><strong>Finished result:</strong> ${esc(pack.finishedResult)}</p>
        <p class="small muted">${esc(packProgressText(pack, progress))} · Evidence level: ${esc(SIGN_OFF_LABELS[pack.signOff.level])}</p>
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
      ${
        jobPacks.length
          ? `<div class="grid grid-2">${cards}</div>`
          : `<article class="card"><h2 class="card-title">No job packs yet</h2><p class="small">The first job packs are being prepared.</p></article>`
      }
      <article class="card">
        <h2 class="card-title">Prototype</h2>
        <p class="small">These first three job packs are a prototype of the job-first redesign and still need review by working installers before they are treated as approved training. The existing courses remain available as reference.</p>
      </article>
    </section>`;
}

function checkpointHtml(checkpoint: JobPackCheckpoint): string {
  const branches = checkpoint.branches
    .map(
      (branch) => `
        <li>
          <strong>If you read ${esc(branch.ifYouRead)}:</strong> ${esc(branch.likelyCause)}
          <br /><span class="muted">Check next:</span> ${esc(branch.checkNext)}${branch.stop ? ' <strong>Stop work and get help.</strong>' : ""}
        </li>`,
    )
    .join("");
  return `
    <div class="card" style="margin:10px 0">
      <h3 class="card-title">Measure: ${esc(checkpoint.title)}</h3>
      <p class="small"><strong>How:</strong> ${esc(checkpoint.howToMeasure)}</p>
      <p class="small"><strong>A good result:</strong> ${esc(checkpoint.expected)}</p>
      <ul class="small">${branches}</ul>
    </div>`;
}

function tickRow(
  kind: "steps" | "evidence",
  packId: string,
  id: string,
  title: string,
  bodyHtml: string,
  ticked: boolean,
): string {
  const inputId = `${kind}-${packId}-${id}`;
  return `
    <div style="display:flex;gap:12px;align-items:flex-start;padding:12px 0;border-top:1px solid rgba(127,127,127,.25)">
      <input type="checkbox" id="${esc(inputId)}" data-job-tick="${kind}" data-pack="${esc(packId)}" data-item="${esc(id)}" ${ticked ? "checked" : ""} style="width:26px;height:26px;flex:0 0 auto;margin-top:2px" />
      <label for="${esc(inputId)}" style="flex:1;cursor:pointer">
        <strong>${esc(title)}</strong>
        ${bodyHtml}
      </label>
    </div>`;
}

/** One job pack, rendered as a job to do. */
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
  const tickedSteps = new Set(progress.steps[pack.id] ?? []);
  const tickedEvidence = new Set(progress.evidence[pack.id] ?? []);
  const checkpointsById = new Map(pack.checkpoints.map((c) => [c.id, c]));
  const next = nextJobPack(pack.id);
  const prerequisites = pack.prerequisites
    .map((prereqId) => jobPack(prereqId))
    .filter((p): p is JobPack => p !== null);

  const stepsHtml = pack.steps
    .map((step, index) => {
      const checkpoint = step.checkpointId ? checkpointsById.get(step.checkpointId) : undefined;
      const body = `
        <span class="small" style="display:block;margin-top:4px">${esc(step.action)}</span>
        <span class="small muted" style="display:block;margin-top:4px">${esc(step.detail)}</span>
        ${step.warning ? `<span class="small" style="display:block;margin-top:6px"><strong>Careful:</strong> ${esc(step.warning)}</span>` : ""}
        ${checkpoint ? checkpointHtml(checkpoint) : ""}`;
      return tickRow("steps", pack.id, step.id, `${index + 1}. ${step.title}`, body, tickedSteps.has(step.id));
    })
    .join("");

  const evidenceHtml = pack.evidence
    .map((item) =>
      tickRow(
        "evidence",
        pack.id,
        item.id,
        item.capture,
        `<span class="small muted" style="display:block;margin-top:4px">${esc(item.why)}</span>`,
        tickedEvidence.has(item.id),
      ),
    )
    .join("");

  container.innerHTML = `
    <section class="page">
      <div class="page-header">
        <div>
          <span class="eyebrow">Job ${pack.sequence} · ${esc(pack.stage)}</span>
          <h1 class="page-title">${esc(pack.title)}</h1>
          <p class="page-sub">${esc(pack.subtitle)} About ${pack.estimatedMinutes} minutes. Works offline.</p>
        </div>
        <div class="row"><a class="btn btn-secondary" href="#/jobs">All jobs</a></div>
      </div>

      ${reviewBanner(pack)}

      <article class="card">
        <h2 class="card-title">The job</h2>
        <p class="small">${esc(pack.customerSituation)}</p>
        <p class="small"><strong>Finished result:</strong> ${esc(pack.finishedResult)}</p>
        <h3 class="card-title">After this job you can</h3>
        ${list(pack.canDoAfter)}
        ${
          prerequisites.length
            ? `<p class="small"><strong>Do first:</strong> ${prerequisites
                .map((p) => `<a href="#/job?id=${encodeURIComponent(p.id)}">${esc(p.title)}</a>`)
                .join(" · ")}</p>`
            : ""
        }
      </article>

      <article class="card">
        <h2 class="card-title">Safety gate — before you touch anything</h2>
        ${list(pack.safety.gate)}
        <h3 class="card-title">Stop rules</h3>
        ${list(pack.safety.stopRules)}
        <p class="small"><strong>Wear / use:</strong> ${pack.safety.ppe.map(esc).join(" · ")}</p>
      </article>

      <div class="grid grid-2">
        <article class="card">
          <h2 class="card-title">Tools</h2>
          <ul class="small">${pack.tools
            .map(
              (tool) =>
                `<li><strong>${esc(tool.name)}</strong> — ${esc(tool.purpose)}${
                  tool.alternatives.length
                    ? `<br /><span class="muted">If you do not have one:</span> ${tool.alternatives.map(esc).join("; ")}`
                    : ""
                }</li>`,
            )
            .join("")}</ul>
        </article>
        <article class="card">
          <h2 class="card-title">Materials</h2>
          <ul class="small">${pack.materials
            .map(
              (material) =>
                `<li><strong>${esc(material.name)}</strong> — ${esc(material.specification)}<br /><span class="muted">${esc(material.notes)}</span>${
                  material.alternatives.length
                    ? `<br /><span class="muted">Alternatives:</span> ${material.alternatives.map(esc).join("; ")}`
                    : ""
                }</li>`,
            )
            .join("")}</ul>
        </article>
      </div>

      <article class="card">
        <h2 class="card-title">Do the job</h2>
        <p class="small muted" data-job-progress>${esc(packProgressText(pack, progress))}. Ticks are saved on this device.</p>
        ${stepsHtml}
        <p style="margin-top:14px"><button type="button" class="btn btn-secondary" data-job-reset="${esc(pack.id)}">Clear ticks for this job</button></p>
      </article>

      <article class="card">
        <h2 class="card-title">Mistakes that cause failures</h2>
        <ul class="small">${pack.commonMistakes
          .map(
            (mistake) =>
              `<li><strong>${esc(mistake.mistake)}</strong> ${esc(mistake.whyItMatters)}<br /><span class="muted">Do instead:</span> ${esc(mistake.doInstead)}</li>`,
          )
          .join("")}</ul>
      </article>

      <article class="card">
        <h2 class="card-title">The ideas behind this job</h2>
        ${pack.theory
          .map(
            (item) => `
            <h3 class="card-title">${esc(item.title)}</h3>
            <p class="small">${esc(item.plainEnglish)}</p>
            <p class="small muted">Why it matters now: ${esc(item.whyItMattersNow)}</p>`,
          )
          .join("")}
      </article>

      <article class="card">
        <h2 class="card-title">Practise it another way</h2>
        <p class="small"><strong>${esc(pack.practiceVariation.title)}.</strong> ${esc(pack.practiceVariation.task)}</p>
        <p class="small"><strong>Success looks like:</strong> ${esc(pack.practiceVariation.successLooksLike)}</p>
      </article>

      <article class="card">
        <h2 class="card-title">Evidence to capture</h2>
        <p class="small">Evidence level for this job: <strong>${esc(SIGN_OFF_LABELS[pack.signOff.level])}</strong>. ${esc(pack.signOff.statement)}</p>
        ${evidenceHtml}
        <h3 class="card-title">An assessor will check</h3>
        ${list(pack.signOff.assessorChecks)}
      </article>

      <article class="card">
        <h2 class="card-title">Offline notes</h2>
        ${list(pack.offlineNotes)}
        ${
          next
            ? `<p style="margin-top:12px"><a class="btn" href="#/job?id=${encodeURIComponent(next.id)}">Next job: ${esc(next.title)} →</a></p>`
            : ""
        }
      </article>
    </section>`;

  container.querySelectorAll<HTMLInputElement>("[data-job-tick]").forEach((input) => {
    input.addEventListener("change", () => {
      const kind = input.getAttribute("data-job-tick") as "steps" | "evidence" | null;
      const packId = input.getAttribute("data-pack");
      const itemId = input.getAttribute("data-item");
      if (!kind || !packId || !itemId) return;
      const current = loadProgress();
      const ticked = new Set(current[kind][packId] ?? []);
      if (input.checked) ticked.add(itemId);
      else ticked.delete(itemId);
      current[kind][packId] = [...ticked];
      saveProgress(current);
      const label = container.querySelector("[data-job-progress]");
      if (label) label.textContent = `${packProgressText(pack, current)}. Ticks are saved on this device.`;
    });
  });

  container.querySelector<HTMLButtonElement>("[data-job-reset]")?.addEventListener("click", () => {
    const current = loadProgress();
    delete current.steps[pack.id];
    delete current.evidence[pack.id];
    saveProgress(current);
    renderJobPack(container, pack.id);
  });
}
