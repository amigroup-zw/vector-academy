// Guided, step-based learning experience for a lesson document.
//
// Instead of rendering the lesson as one long document, this module presents
// one concept (one block) per screen with a progress indicator and
// previous/next navigation. Interactive blocks are wired through the same
// handlers as the document view, so calculations, questions and labs keep
// working.

import { renderBlock, activateLessonBlocks } from "./lessonBlocks";
import type { LessonContentDocument } from "../../schemas/content";

interface LessonBlockHandlers {
  onObjectivesDemonstrated(objectiveIds: string[], evidence: string): void;
  onExperimentRecorded(blockId: string, payload: Record<string, unknown>): void;
  onOpenResponseSaved(blockId: string, text: string): void;
}

export function renderGuidedExperience(
  container: HTMLElement,
  doc: LessonContentDocument,
  handlers: LessonBlockHandlers,
): void {
  const steps = doc.blocks;
  let index = 0;

  const root = document.createElement("section");
  root.className = "guided-experience";
  container.appendChild(root);

  function render(): void {
    const block = steps[index];
    const pct = Math.round(((index + 1) / steps.length) * 100);
    root.innerHTML = `
      <header class="guided-header">
        <div class="guided-title">
          <span class="eyebrow">${escape(doc.title)}</span>
          <h1 class="guided-step-title">${escape(block.heading ?? stepLabel(block.type))}</h1>
        </div>
        <div class="guided-progress">
          <div class="guided-progress-bar"><div class="guided-progress-fill" style="width:${pct}%"></div></div>
          <span class="guided-progress-text">Step ${index + 1} of ${steps.length}</span>
        </div>
      </header>
      <article class="guided-body card">
        ${renderBlock(block)}
      </article>
      <footer class="guided-footer">
        <button class="btn btn-secondary" type="button" data-ge-prev ${index === 0 ? "disabled" : ""}>Previous</button>
        <div class="guided-footer-right">
          ${index < steps.length - 1
            ? `<button class="btn" type="button" data-ge-next>Next</button>`
            : `<button class="btn" type="button" data-ge-done>Finish</button>`}
        </div>
      </footer>
    `;

    const body = root.querySelector(".guided-body") as HTMLElement;
    activateLessonBlocks(body, doc, handlers);

    const prev = root.querySelector("[data-ge-prev]") as HTMLButtonElement | null;
    const next = root.querySelector("[data-ge-next]") as HTMLButtonElement | null;
    const done = root.querySelector("[data-ge-done]") as HTMLButtonElement | null;
    prev?.addEventListener("click", () => { if (index > 0) { index--; render(); window.scrollTo(0, 0); } });
    next?.addEventListener("click", () => { if (index < steps.length - 1) { index++; render(); window.scrollTo(0, 0); } });
    done?.addEventListener("click", () => {
      root.innerHTML = `
        <header class="guided-header">
          <h1 class="guided-step-title">Lesson complete</h1>
        </header>
        <article class="guided-body card">
          <p>You have worked through all ${steps.length} steps of <strong>${escape(doc.title)}</strong>.</p>
          <p class="small muted">Review the summary and references in the document view, or revisit any step using the navigation.</p>
          <div class="row"><button class="btn" type="button" data-ge-restart>Restart</button></div>
        </article>`;
      root.querySelector("[data-ge-restart]")?.addEventListener("click", () => { index = 0; render(); });
    });
  }

  render();
}

function stepLabel(type: string): string {
  const labels: Record<string, string> = {
    explanation: "Concept",
    terminology: "Terminology",
    equation: "Mathematics",
    workedExample: "Worked example",
    guidedCalculation: "Guided calculation",
    questionSet: "Knowledge check",
    codePlayground: "Code playground",
    openResponse: "Applied problem",
    practical: "Practical activity",
    misconceptions: "Misconceptions",
    references: "References",
    summary: "Summary",
    table: "Data",
    scenario: "Scenario",
  };
  return labels[type] ?? "Step";
}

function escape(value: unknown): string {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}
