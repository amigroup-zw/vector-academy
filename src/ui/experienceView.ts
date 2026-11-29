// src/ui/experienceView.ts
// Journey-based learning experience renderer.
// Presents a lesson as a sequence of purposeful experiences/modes with clear
// progression, tasks and feedback, while reusing existing block rendering and
// interaction/competence handlers.

import type { LessonContentDocument, LearningExperience, ExperienceMode, ContentBlock } from "../../schemas/content";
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

/**
 * The instructional mode that best teaches a given content block. This is the
 * bridge between the content schema (what the block *is*) and the learner
 * experience (how it is *taught*). It lets the platform derive a coherent
 * journey from any lesson, while authors can still override it with an
 * explicit `experiences` array.
 */
function modeForBlock(block: ContentBlock): ExperienceMode {
  switch (block.type) {
    case "explanation":
    case "terminology":
    case "diagram":
    case "schematic":
    case "table":
    case "datasheet":
      return "concept";
    case "equation":
      return block.kind === "derivation" ? "derivation" : "concept";
    case "workedExample":
    case "guidedCalculation":
      return "worked-problem";
    case "simulation":
    case "circuit":
    case "experiment":
      return "simulation";
    case "practical":
    case "codePlayground":
      return "laboratory";
    case "scenario":
      return "case-study";
    case "questionSet":
    case "openResponse":
    case "rubric":
    case "misconceptions":
      return "assessment";
    case "references":
    case "summary":
    case "competencyEvidence":
    case "provenanceReport":
      return "competency";
    default:
      return "concept";
  }
}

const DEFAULT_TITLES: Record<ExperienceMode, string> = {
  "concept": "Understand the idea",
  "derivation": "Derive the mathematics",
  "worked-problem": "Work through a problem",
  "simulation": "Experiment and observe",
  "laboratory": "Investigate practically",
  "case-study": "Apply to a scenario",
  "design-challenge": "Make a design decision",
  "fault-finding": "Trace a fault",
  "assessment": "Check your understanding",
  "competency": "Consolidate and evidence",
};

const DEFAULT_PURPOSES: Record<ExperienceMode, string> = {
  "concept": "Build the physical or engineering idea before any formula is introduced.",
  "derivation": "Develop the relationship step by step from principles you already hold.",
  "worked-problem": "Follow a worked example, then apply the same reasoning yourself.",
  "simulation": "Change the values and observe what the model does, then explain it.",
  "laboratory": "Predict, then measure, then account for the difference.",
  "case-study": "Reason through a realistic situation with the tools you have learned.",
  "design-challenge": "Make and justify a real engineering selection.",
  "fault-finding": "Use evidence to locate and explain what has gone wrong.",
  "assessment": "Demonstrate that you can apply what you have learned independently.",
  "competency": "Review what the lesson has evidenced and where it leads next.",
};

/**
 * Derives a learning journey from a lesson's blocks when the author has not
 * declared one explicitly.
 *
 * Consecutive blocks that share the same instructional mode are grouped into a
 * single experience, so a document's thirteen sections become a handful of
 * coherent steps rather than thirteen disjoint screens. Every block appears
 * exactly once, in order; nothing is dropped or reordered.
 */
export function deriveExperiences(doc: LessonContentDocument): LearningExperience[] {
  const groups: Array<{ mode: ExperienceMode; blocks: ContentBlock[] }> = [];
  for (const block of doc.blocks) {
    const mode = modeForBlock(block);
    const last = groups[groups.length - 1];
    if (last && last.mode === mode) {
      last.blocks.push(block);
    } else {
      groups.push({ mode, blocks: [block] });
    }
  }
  return groups.map((group, index) => {
    const rawHeading = (group.blocks[0] as { heading?: string }).heading ?? "";
    // Strip a legacy section number ("1.", "13.") so a derived journey does not
    // show the old document structure's numbering to the learner.
    const heading = rawHeading.replace(/^\d+\.\s+/, "").trim();
    const title = heading || DEFAULT_TITLES[group.mode];
    return {
      id: `derived-${index + 1}`,
      mode: group.mode,
      title,
      purpose: DEFAULT_PURPOSES[group.mode],
      blockIds: group.blocks.map((b) => b.id),
      exitCriteria: [],
    };
  });
}

function buildExperiences(doc: LessonContentDocument): LearningExperience[] {
  if (doc.experiences && doc.experiences.length) return doc.experiences;
  return deriveExperiences(doc);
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
                <div class="journey-gauge-text"><strong>${compPct}%</strong></div>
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
