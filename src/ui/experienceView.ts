// src/ui/experienceView.ts
// Journey-based learning experience renderer.
// Presents a lesson as a sequence of purposeful experiences/modes with clear
// progression, tasks and feedback, while reusing existing block rendering and
// interaction/competence handlers.

import type { LessonContentDocument, LearningExperience } from "../../schemas/content";
import { renderBlocks, activateLessonBlocks, escapeText } from "./lessonBlocks";

export interface ExperienceHandlers {
  onObjectivesDemonstrated(objectiveIds: string[], evidence: string): void;
  onExperimentRecorded(blockId: string, payload: Record<string, unknown>): void;
  onOpenResponseSaved(blockId: string, text: string): void;
  onExperienceVisited?(experienceId: string, index: number): void;
  onComplete?(): void;
}

const MODE_LABELS: Record<string, string> = {
  "concept": "Concept exploration",
  "derivation": "Mathematical derivation",
  "worked-problem": "Guided worked problem",
  "interactive-laboratory": "Interactive laboratory",
  "simulation": "Simulation investigation",
  "laboratory": "Interactive laboratory",
  "case-study": "Engineering case study",
  "design-challenge": "Design challenge",
  "fault-finding": "Fault-finding investigation",
  "assessment": "Knowledge assessment",
  "competency": "Practical competency assessment",
};

const MODE_GLYPHS: Record<string, string> = {
  "concept": "◈",
  "derivation": "∑",
  "worked-problem": "ƒ",
  "simulation": "⚡",
  "laboratory": "⚗",
  "case-study": "⌬",
  "design-challenge": "⟡",
  "fault-finding": "◎",
  "assessment": "✓",
  "competency": "★",
};

function buildExperiences(doc: LessonContentDocument): LearningExperience[] {
  if (doc.experiences && doc.experiences.length) return doc.experiences;
  // Backward-compatible fallback: one experience per block.
  return doc.blocks.map((b, i) => ({
    id: `auto-${b.id}`,
    mode: "concept-exploration" as any,
    title: (b as any).heading || `Step ${i + 1}`,
    blockIds: [b.id],
    exitCriteria: [],
  }));
}

export function renderExperienceView(
  container: HTMLElement,
  doc: LessonContentDocument,
  handlers: ExperienceHandlers,
  opts?: { isComplete?: boolean; demonstratedCount?: number; totalObjectives?: number }
): void {
  const experiences = buildExperiences(doc);
  const byId = new Map(doc.blocks.map((b) => [b.id, b] as const));
  let index = 0;

  const root = document.createElement("div");
  root.className = "journey-experience";
  container.appendChild(root);

  function render(): void {
    const exp = experiences[index];
    const blocks = exp.blockIds.map((id) => byId.get(id)).filter(Boolean) as any[];
    const pct = Math.round(((index + 1) / experiences.length) * 100);
    const modeLabel = MODE_LABELS[exp.mode] || exp.mode;
    const glyph = MODE_GLYPHS[exp.mode] || "◆";
    const demo = opts?.demonstratedCount ?? 0;
    const totalObj = opts?.totalObjectives ?? doc.objectives.length;
    const compPct = totalObj > 0 ? Math.round((demo / totalObj) * 100) : 0;
    const r = 18;
    const circ = 2 * Math.PI * r;
    const dash = (compPct / 100) * circ;

    root.setAttribute("data-mode", exp.mode);
    root.innerHTML = `
      <div class="journey-layout" data-active-mode="${escapeText(exp.mode)}">
        <header class="journey-header" data-mode="${escapeText(exp.mode)}">
          <div class="journey-header-main">
            <div class="journey-mode-row">
              <span class="journey-glyph" aria-hidden="true">${glyph}</span>
              <span class="eyebrow journey-mode" data-mode="${escapeText(exp.mode)}">${escapeText(modeLabel)}</span>
            </div>
            <h1 class="journey-title">${escapeText(exp.title)}</h1>
            ${exp.purpose ? `<p class="journey-purpose">${escapeText(exp.purpose)}</p>` : ""}
          </div>
          <div class="journey-status">
            <div class="journey-gauges">
              <div class="journey-gauge" aria-label="Competence demonstrated ${compPct} percent">
                <svg viewBox="0 0 44 44" class="journey-gauge-ring" role="img">
                  <circle cx="22" cy="22" r="${r}" class="g-bg"></circle>
                  <circle cx="22" cy="22" r="${r}" class="g-fg" style="stroke-dasharray:${dash.toFixed(2)} ${circ.toFixed(2)}"></circle>
                </svg>
                <div class="journey-gauge-text"><strong>${compPct}%</strong><span>competence</span></div>
              </div>
              <div class="journey-progress" aria-label="Journey progress">
                <div class="journey-progress-track" role="presentation">
                  ${experiences
                    .map((e, i) => {
                      const state = i < index ? "done" : i === index ? "active" : "todo";
                      const g = MODE_GLYPHS[e.mode] || "◆";
                      return `<span class="journey-seg ${state}" data-mode="${escapeText(e.mode)}" title="${escapeText(MODE_LABELS[e.mode] || e.mode)}"><span class="seg-glyph">${g}</span></span>`;
                    })
                    .join("")}
                </div>
                <span class="journey-progress-text">Experience ${index + 1} of ${experiences.length} · ${pct}% complete</span>
              </div>
            </div>
            <div class="journey-indicators">
              <span class="badge ${opts?.isComplete ? "badge-success" : "badge-neutral"}">${opts?.isComplete ? "Journey complete" : "In progress"}</span>
              <span class="badge badge-info">Objectives ${demo}/${totalObj}</span>
            </div>
          </div>
        </header>

        <div class="journey-main">
          <aside class="journey-rail" aria-label="Learning journey steps">
            <ol class="journey-steps">
              ${experiences
                .map((e, i) => {
                  const state = i < index ? "done" : i === index ? "active" : "todo";
                  const g = MODE_GLYPHS[e.mode] || "◆";
                  return `<li class="journey-step ${state}" data-mode="${escapeText(e.mode)}"><button type="button" data-journey-go="${i}" ${i > index ? "disabled" : ""}>
                    <span class="journey-step-num">${state === "done" ? "✓" : g}</span>
                    <span class="journey-step-body"><span class="journey-step-mode">${escapeText(MODE_LABELS[e.mode] || e.mode)}</span><span class="journey-step-title">${escapeText(e.title)}</span></span>
                  </button></li>`;
                })
                .join("")}
            </ol>
          </aside>

          <div class="journey-stage-wrap" data-mode="${escapeText(exp.mode)}">
            <div class="journey-stage-motif" aria-hidden="true"></div>
            <article class="journey-stage card" data-mode="${escapeText(exp.mode)}">
              ${exp.framing ? `<div class="journey-framing"><p>${escapeText(exp.framing)}</p></div>` : ""}
              ${exp.learnerTask ? `<div class="journey-task"><strong>Your task</strong><p style="margin:4px 0 0">${escapeText(exp.learnerTask)}</p></div>` : ""}
              <div class="journey-blocks">
                ${renderBlocks(blocks)}
              </div>
              ${exp.exitCriteria && exp.exitCriteria.length ? `<div class="journey-exit"><p class="small" style="margin:0 0 6px"><strong>Ready to continue when</strong></p><ul class="small" style="margin:0;padding-left:18px">${exp.exitCriteria.map((c) => `<li>${escapeText(c)}</li>`).join("")}</ul></div>` : ""}
            </article>
          </div>
        </div>

        <footer class="journey-footer">
          <button class="btn btn-secondary" type="button" data-journey-prev ${index === 0 ? "disabled" : ""}>Previous</button>
          <div class="journey-footer-right">
            ${index < experiences.length - 1
              ? `<button class="btn" type="button" data-journey-next>Continue to next step</button>`
              : `<button class="btn" type="button" data-journey-finish>Complete journey</button>`}
          </div>
        </footer>
      </div>
    `;

    handlers.onExperienceVisited?.(exp.id, index);

    // Activate interactions only for blocks present in this stage, but pass full doc for lookups.
    const stage = root.querySelector(".journey-blocks") as HTMLElement | null;
    if (stage) {
      activateLessonBlocks(stage, doc, {
        onObjectivesDemonstrated: handlers.onObjectivesDemonstrated,
        onExperimentRecorded: handlers.onExperimentRecorded,
        onOpenResponseSaved: handlers.onOpenResponseSaved,
      });
    }

    root.querySelectorAll<HTMLButtonElement>("[data-journey-go]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.getAttribute("data-journey-go"));
        if (Number.isFinite(i) && i <= index && i >= 0) { index = i; render(); window.scrollTo(0, 0); }
      });
    });
    root.querySelector<HTMLButtonElement>("[data-journey-prev]")?.addEventListener("click", () => {
      if (index > 0) { index--; render(); window.scrollTo(0, 0); }
    });
    root.querySelector<HTMLButtonElement>("[data-journey-next]")?.addEventListener("click", () => {
      if (index < experiences.length - 1) { index++; render(); window.scrollTo(0, 0); }
    });
    root.querySelector<HTMLButtonElement>("[data-journey-finish]")?.addEventListener("click", () => {
      handlers.onComplete?.();
      root.innerHTML = `
        <div class="journey-complete card">
          <span class="eyebrow">Journey complete</span>
          <h1>${escapeText(doc.title)}</h1>
          <p>You have completed all ${experiences.length} learning experiences. Review your demonstrated objectives, recorded investigations and responses as evidence of competence.</p>
          <div class="journey-progress-track journey-progress-track-complete" role="presentation" style="margin:14px 0;">
            ${experiences.map((e)=>`<span class="journey-seg done" data-mode="${escapeText(e.mode)}"></span>`).join("")}
          </div>
          <div class="journey-indicators" style="margin:12px 0;">
            <span class="badge badge-info">Competence: ${demo}/${totalObj} objectives demonstrated</span>
          </div>
          <div class="row"><button class="btn" type="button" data-journey-restart>Review from start</button></div>
        </div>`;
      root.querySelector("[data-journey-restart]")?.addEventListener("click", () => { index = 0; render(); window.scrollTo(0, 0); });
    });
  }

  render();
}
