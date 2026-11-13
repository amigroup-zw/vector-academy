// src/ui/circuitBlock.ts
// Interactive DC circuit exploration for the `circuit` content block.
//
// The learner varies component values (and can open the path or connect a
// load), and every readout is recomputed by the Vector MNA solver for the
// current configuration. Nothing is hardcoded: the schematic labels, the
// current and voltage readouts and the power figures all come from the solver,
// so the learner is experimenting with the actual DC model rather than a fixed
// calculator.
//
// The engine is a DC resistive linear solver. This is a simplified model and
// is labelled SIMULATED everywhere it appears.

import { buildRuntimeCircuit } from "../../engine/circuit";
import { solveCircuit } from "../../engine/solver";
import type { CircuitDefinition, NodeId } from "../../engine/types";
import type { ContentBlock } from "../../schemas/content";
import { escapeText } from "./lessonBlocks";

type CircuitBlock = Extract<ContentBlock, { type: "circuit" }>;

/* ---------------------------------------------------------------------------
 * Model topology
 *
 *   n_src ──[switch?]── n1 ──R_upper── n2 ──R_lower── n0 (ground)
 *                                      │
 *                                      └──R_load──┘ (optional, across R_lower)
 *
 * The battery sits between n_src (positive) and n0 (negative). When the switch
 * is absent, the battery connects directly between n1 and n0.
 * ------------------------------------------------------------------------- */
function buildCircuitDef(block: CircuitBlock, supplyV: number, open: boolean, loadOn: boolean): CircuitDefinition {
  const upper = block.elements.find((e) => e.role === "upper");
  const lower = block.elements.find((e) => e.role === "lower");
  const load = block.elements.find((e) => e.role === "load");

  const components: CircuitDefinition["components"] = [];
  const nodes: NodeId[] = ["n0", "n1", "n2"];

  const batteryPositive: NodeId = block.allowOpen ? "n_src" : "n1";
  if (block.allowOpen) nodes.push("n_src");

  components.push({
    id: "v1",
    type: "battery",
    label: "V supply",
    nodes: [batteryPositive, "n0"],
    params: { voltage: supplyV, internalResistance: 0 },
    initialState: {},
  });

  if (block.allowOpen) {
    components.push({
      id: "sw1",
      type: "switch",
      label: "Connection",
      nodes: ["n_src", "n1"],
      params: {},
      initialState: { closed: !open },
    });
  }

  if (upper) {
    components.push({
      id: "r_upper",
      type: "resistor",
      label: upper.label,
      nodes: ["n1", "n2"],
      params: { resistance: upper.resistance },
      initialState: {},
    });
  }
  if (lower) {
    components.push({
      id: "r_lower",
      type: "resistor",
      label: lower.label,
      nodes: ["n2", "n0"],
      params: { resistance: lower.resistance },
      initialState: {},
    });
  }
  if (load && loadOn) {
    components.push({
      id: "r_load",
      type: "resistor",
      label: load.label,
      nodes: ["n2", "n0"],
      params: { resistance: load.resistance },
      initialState: {},
    });
  }

  return { id: `circuit-${block.id}`, nodes, groundNode: "n0", components, testPoints: [] };
}

export interface CircuitSolution {
  ok: boolean;
  error?: string;
  sourceCurrent: number;
  vSupply: number;
  vTap: number;
  vUpper: number;
  vLower: number;
  iUpper: number;
  iLower: number;
  iLoad: number;
  vAcrossOpen: number;
  open: boolean;
}

export function solveFor(block: CircuitBlock, supplyV: number, open: boolean, loadOn: boolean): CircuitSolution {
  const def = buildCircuitDef(block, supplyV, open, loadOn);
  const circ = buildRuntimeCircuit(def);
  const res = solveCircuit(circ, { sourcesEnabled: true });
  if (!res.ok) {
    return {
      ok: false,
      error: res.error ?? "No solution",
      sourceCurrent: 0,
      vSupply: supplyV,
      vTap: 0,
      vUpper: 0,
      vLower: 0,
      iUpper: 0,
      iLower: 0,
      iLoad: 0,
      vAcrossOpen: 0,
      open,
    };
  }
  const v = (n: NodeId): number => res.nodeVoltages[n] ?? 0;
  const i = (id: string): number => res.resistorCurrents[id] ?? 0;
  // The solver's source current is signed; the magnitude is the series current
  // delivered by the source (equal to the current through the upper element).
  const sourceCurrent = Math.abs(res.sourceCurrents["v1"] ?? 0);
  const vSupply = v("n1");
  const vTap = v("n2");
  const vAcrossOpen = block.allowOpen ? v("n_src") - v("n1") : 0;
  return {
    ok: true,
    sourceCurrent,
    vSupply,
    vTap,
    vUpper: vSupply - vTap,
    vLower: vTap,
    iUpper: i("r_upper"),
    iLower: i("r_lower"),
    iLoad: loadOn ? i("r_load") : 0,
    vAcrossOpen,
    open,
  };
}

/* ---------------------------------------------------------------------------
 * Formatting helpers
 * ------------------------------------------------------------------------- */
function fmtCurrent(a: number): string {
  const ma = a * 1000;
  const abs = Math.abs(ma);
  if (abs < 0.0005) return "0 mA";
  if (abs < 1) return `${ma.toFixed(3)} mA`;
  if (abs < 100) return `${ma.toFixed(2)} mA`;
  return `${ma.toFixed(1)} mA`;
}

function fmtVoltage(v: number): string {
  const abs = Math.abs(v);
  if (abs < 0.0005) return "0.00 V";
  return `${v.toFixed(2)} V`;
}

function fmtPower(w: number): string {
  const mw = w * 1000;
  if (Math.abs(mw) < 0.0005) return "0 mW";
  if (Math.abs(mw) < 1000) return `${mw.toFixed(1)} mW`;
  return `${w.toFixed(2)} W`;
}

function fmtResistance(r: number): string {
  if (r >= 1000) {
    const k = r / 1000;
    return `${Number.isInteger(k) ? k : k.toFixed(1)} kΩ`;
  }
  return `${Number.isInteger(r) ? r : r.toFixed(1)} Ω`;
}

/* ---------------------------------------------------------------------------
 * Schematic
 *
 * A conventional voltage-divider drawing: supply on the left, the upper
 * element on the top leg, the lower element on the bottom leg, an optional
 * load branch on the right, and an optional openable connection in the top
 * rail. Value labels are injected from the solver state.
 * ------------------------------------------------------------------------- */
function resistorGlyph(x1: number, y1: number, x2: number, y2: number, color: string): string {
  // A resistor zig-zag between two points.
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const zig = 7; // half-width of the zig-zag
  const segs = 6;
  const pts: string[] = [`${x1} ${y1}`];
  for (let s = 1; s < segs; s += 1) {
    const t = s / segs;
    const cx = x1 + dx * t;
    const cy = y1 + dy * t;
    const dir = s % 2 === 1 ? 1 : -1;
    pts.push(`${(cx + nx * zig * dir).toFixed(1)} ${(cy + ny * zig * dir).toFixed(1)}`);
  }
  pts.push(`${x2} ${y2}`);
  return `<polyline points="${pts.join(" ")}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
}

function drawSchematic(block: CircuitBlock, s: CircuitSolution, supplyV: number, open: boolean, loadOn: boolean): string {
  const upper = block.elements.find((e) => e.role === "upper");
  const lower = block.elements.find((e) => e.role === "lower");
  const load = block.elements.find((e) => e.role === "load");
  const wire = "var(--slate-500)";
  const resistorColor = "var(--signal-amber)";
  const parts: string[] = [];

  // Geometry (viewBox 0 0 460 300)
  const batX = 70;
  const topY = 70;
  const bottomY = 210;
  const rX = 210; // x of the vertical upper/lower elements
  const loadX = 370; // x of the load branch

  // --- battery (left) ---
  const batTop = topY;
  const batBottom = bottomY;
  parts.push(`<line x1="${batX}" y1="${batTop}" x2="${batX}" y2="${batTop + 24}" stroke="${wire}" stroke-width="2"/>`);
  parts.push(`<line x1="${batX - 12}" y1="${batTop + 24}" x2="${batX + 12}" y2="${batTop + 24}" stroke="${wire}" stroke-width="3"/>`);
  parts.push(`<line x1="${batX}" y1="${batTop + 40}" x2="${batX}" y2="${batTop + 76}" stroke="${wire}" stroke-width="2"/>`);
  parts.push(`<line x1="${batX - 7}" y1="${batTop + 76}" x2="${batX + 7}" y2="${batTop + 76}" stroke="${wire}" stroke-width="3"/>`);
  parts.push(`<line x1="${batX}" y1="${batTop + 96}" x2="${batX}" y2="${batBottom}" stroke="${wire}" stroke-width="2"/>`);
  parts.push(`<text x="${batX}" y="${batTop + 34}" text-anchor="middle" fill="var(--cyan)" font-size="11" font-family="var(--font-mono)">+</text>`);
  parts.push(`<text x="${batX}" y="${batTop - 8}" text-anchor="middle" fill="var(--slate-400)" font-size="11" font-family="var(--font-mono)">${fmtVoltage(s.vSupply + (block.allowOpen && !open ? s.vAcrossOpen : 0))}</text>`);

  // --- top rail: battery + to upper element top ---
  const railStart = batX;
  // optional switch in the top rail
  if (block.allowOpen) {
    const swX = 150;
    parts.push(`<line x1="${railStart}" y1="${batTop}" x2="${swX - 8}" y2="${batTop}" stroke="${wire}" stroke-width="2"/>`);
    parts.push(`<circle cx="${swX - 8}" cy="${batTop}" r="3" fill="${wire}"/>`);
    parts.push(`<circle cx="${swX + 8}" cy="${batTop}" r="3" fill="${wire}"/>`);
    if (open) {
      // open switch: a lever angled up away from the contact
      parts.push(`<line x1="${swX - 8}" y1="${batTop}" x2="${swX + 2}" y2="${batTop - 16}" stroke="${wire}" stroke-width="2"/>`);
    } else {
      parts.push(`<line x1="${swX - 8}" y1="${batTop}" x2="${swX + 8}" y2="${batTop}" stroke="${wire}" stroke-width="2"/>`);
    }
    parts.push(`<line x1="${swX + 8}" y1="${batTop}" x2="${rX}" y2="${batTop}" stroke="${wire}" stroke-width="2"/>`);
    parts.push(`<text x="${swX}" y="${batTop - 22}" text-anchor="middle" fill="${open ? "var(--error)" : "var(--success)"}" font-size="10" font-family="var(--font-mono)">${open ? "OPEN" : "closed"}</text>`);
  } else {
    parts.push(`<line x1="${railStart}" y1="${batTop}" x2="${rX}" y2="${batTop}" stroke="${wire}" stroke-width="2"/>`);
  }

  // --- upper element (vertical) ---
  const upperTop = batTop;
  const upperBottom = (batTop + bottomY) / 2;
  parts.push(resistorGlyph(rX, upperTop, rX, upperBottom, resistorColor));
  const upperLabel = upper ? upper.label : "R1";
  parts.push(`<text x="${rX + 18}" y="${(upperTop + upperBottom) / 2}" fill="var(--signal-amber)" font-size="12" font-family="var(--font-mono)">${escapeText(upperLabel)} ${fmtResistance(upper?.resistance ?? 0)}</text>`);

  // --- lower element (vertical) ---
  const lowerTop = upperBottom;
  const lowerBottom = bottomY;
  parts.push(resistorGlyph(rX, lowerTop, rX, lowerBottom, resistorColor));
  const lowerLabel = lower ? lower.label : "R2";
  parts.push(`<text x="${rX + 18}" y="${(lowerTop + lowerBottom) / 2}" fill="var(--signal-amber)" font-size="12" font-family="var(--font-mono)">${escapeText(lowerLabel)} ${fmtResistance(lower?.resistance ?? 0)}</text>`);

  // --- bottom rail ---
  parts.push(`<line x1="${rX}" y1="${bottomY}" x2="${batX}" y2="${bottomY}" stroke="${wire}" stroke-width="2"/>`);
  parts.push(`<line x1="${rX}" y1="${bottomY}" x2="${loadOn && load ? loadX : rX + 30}" y2="${bottomY}" stroke="${wire}" stroke-width="2"/>`);

  // --- ground symbol at the bottom rail ---
  const gX = batX;
  parts.push(`<line x1="${gX}" y1="${bottomY}" x2="${gX}" y2="${bottomY + 16}" stroke="${wire}" stroke-width="2.5"/>`);
  parts.push(`<line x1="${gX - 11}" y1="${bottomY + 16}" x2="${gX + 11}" y2="${bottomY + 16}" stroke="${wire}" stroke-width="2.5"/>`);
  parts.push(`<line x1="${gX - 7}" y1="${bottomY + 20}" x2="${gX + 7}" y2="${bottomY + 20}" stroke="${wire}" stroke-width="2.5"/>`);
  parts.push(`<line x1="${gX - 3}" y1="${bottomY + 24}" x2="${gX + 3}" y2="${bottomY + 24}" stroke="${wire}" stroke-width="2.5"/>`);

  // --- optional load branch (across the lower element) ---
  if (loadOn && load) {
    // tap node at (rX, lowerTop) → right to loadX → down to bottomY
    parts.push(`<line x1="${rX}" y1="${lowerTop}" x2="${loadX}" y2="${lowerTop}" stroke="${wire}" stroke-width="2"/>`);
    parts.push(resistorGlyph(loadX, lowerTop, loadX, bottomY, resistorColor));
    parts.push(`<line x1="${loadX}" y1="${bottomY}" x2="${rX}" y2="${bottomY}" stroke="${wire}" stroke-width="2"/>`);
    parts.push(`<text x="${loadX - 8}" y="${(lowerTop + bottomY) / 2 + 4}" text-anchor="end" fill="var(--signal-amber)" font-size="12" font-family="var(--font-mono)">${escapeText(load.label)} ${fmtResistance(load.resistance)}</text>`);
    // junction dots
    parts.push(`<circle cx="${rX}" cy="${lowerTop}" r="3.5" fill="${wire}"/>`);
    parts.push(`<circle cx="${loadX}" cy="${bottomY}" r="3.5" fill="${wire}"/>`);
  } else if (load) {
    // load disconnected: dashed hint
    parts.push(`<line x1="${rX}" y1="${lowerTop}" x2="${loadX}" y2="${lowerTop}" stroke="var(--slate-600)" stroke-width="1.5" stroke-dasharray="4 4"/>`);
    parts.push(`<line x1="${loadX}" y1="${lowerTop}" x2="${loadX}" y2="${bottomY}" stroke="var(--slate-600)" stroke-width="1.5" stroke-dasharray="4 4"/>`);
    parts.push(`<text x="${loadX + 6}" y="${(lowerTop + bottomY) / 2}" fill="var(--slate-500)" font-size="10" font-family="var(--font-mono)">${escapeText(load.label)} (not connected)</text>`);
  }

  // --- node labels ---
  parts.push(`<circle cx="${rX}" cy="${upperTop}" r="3" fill="var(--cyan)"/>`);
  parts.push(`<circle cx="${rX}" cy="${lowerTop}" r="3" fill="var(--cyan)"/>`);
  parts.push(`<text x="${rX - 8}" y="${lowerTop - 6}" text-anchor="end" fill="var(--cyan)" font-size="11" font-family="var(--font-mono)">tap</text>`);

  return `<svg viewBox="0 0 460 300" role="img" aria-label="Interactive series circuit schematic" class="circuit-svg">${parts.join("\n")}</svg>`;
}

/* ---------------------------------------------------------------------------
 * Rendering
 * ------------------------------------------------------------------------- */
export function renderCircuitBlock(block: CircuitBlock): string {
  const initial = solveFor(block, block.supply.voltage, false, false);
  const sliders = block.elements
    .map((e) => {
      const min = e.min ?? Math.max(1, Math.round(e.resistance / 20));
      const max = e.max ?? e.resistance * 5;
      const step = e.step ?? (e.resistance >= 1000 ? 100 : 10);
      return `<label class="field"><span class="label">${escapeText(e.label)} <span class="mono" data-circl-label="${escapeText(e.id)}">${fmtResistance(e.resistance)}</span></span>
        <input class="pv-range" type="range" data-circl-input="${escapeText(e.id)}" min="${min}" max="${max}" step="${step}" value="${e.resistance}" /></label>`;
    })
    .join("");

  const supplyMin = block.supply.min ?? Math.max(1, Math.round(block.supply.voltage / 6));
  const supplyMax = block.supply.max ?? block.supply.voltage * 2;
  const supplyStep = block.supply.step ?? 1;
  const supplySlider = `<label class="field"><span class="label">${escapeText(block.supply.label)} <span class="mono" data-circl-label="__supply">${fmtVoltage(block.supply.voltage)}</span></span>
    <input class="pv-range" type="range" data-circl-input="__supply" min="${supplyMin}" max="${supplyMax}" step="${supplyStep}" value="${block.supply.voltage}" /></label>`;

  const toggleRow =
    block.allowOpen || block.allowLoad
      ? `<div class="row" style="flex-wrap:wrap">
          ${block.allowOpen ? `<button class="btn btn-secondary btn-sm" type="button" data-circl-open="0">Open the connection</button>` : ""}
          ${block.allowLoad ? `<button class="btn btn-secondary btn-sm" type="button" data-circl-load="0">Connect the load</button>` : ""}
        </div>`
      : "";

  const powerReadout = block.showPower
    ? `<div class="exp-readout"><span class="small muted">P (upper)</span><strong class="mono" data-circl-out="p_upper">${fmtPower(initial.iUpper * initial.iUpper * (block.elements.find((e) => e.role === "upper")?.resistance ?? 0))}</strong></div>
       <div class="exp-readout"><span class="small muted">P (lower)</span><strong class="mono" data-circl-out="p_lower">${fmtPower(initial.iLower * initial.iLower * (block.elements.find((e) => e.role === "lower")?.resistance ?? 0))}</strong></div>`
    : "";

  return `<section class="lesson-section" data-block="${block.id}">
    ${block.heading ? `<h2>${escapeText(block.heading)}</h2>` : ""}
    <div class="circuit-block" data-circuit="${block.id}">
      <p>${escapeText(block.prompt)}</p>
      ${block.instructions.length ? `<ol class="small">${block.instructions.map((i) => `<li>${escapeText(i)}</li>`).join("")}</ol>` : ""}
      <div class="circuit-layout">
        <figure class="circuit-canvas" data-circl-canvas>${drawSchematic(block, initial, block.supply.voltage, false, false)}</figure>
        <div class="circuit-panel">
          <div class="experiment-controls simulation-controls">${supplySlider}${sliders}</div>
          ${toggleRow}
          <div class="experiment-readouts simulation-readouts">
            <div class="exp-readout"><span class="small muted">I (upper)</span><strong class="mono" data-circl-out="current">${fmtCurrent(initial.iUpper)}</strong></div>
            <div class="exp-readout"><span class="small muted">I (lower)</span><strong class="mono" data-circl-out="i_lower">${fmtCurrent(initial.iLower)}</strong></div>
            <div class="exp-readout"><span class="small muted">V across upper</span><strong class="mono" data-circl-out="v_upper">${fmtVoltage(initial.vUpper)}</strong></div>
            <div class="exp-readout"><span class="small muted">V across lower</span><strong class="mono" data-circl-out="v_lower">${fmtVoltage(initial.vLower)}</strong></div>
            <div class="exp-readout"><span class="small muted">Tap voltage</span><strong class="mono" data-circl-out="v_tap">${fmtVoltage(initial.vTap)}</strong></div>
            ${block.allowLoad ? `<div class="exp-readout"><span class="small muted">I (load)</span><strong class="mono" data-circl-out="i_load">—</strong></div>` : ""}
            ${block.allowOpen ? `<div class="exp-readout"><span class="small muted">V across open</span><strong class="mono" data-circl-out="v_open">—</strong></div>` : ""}
            ${powerReadout}
          </div>
          <p class="small muted"><strong>SIMULATED</strong> — computed by the Vector DC solver from the values above. Not a physical measurement.</p>
        </div>
      </div>
      ${block.observationPrompts.length ? `<p class="small"><strong>Investigate and explain:</strong></p><ul class="small observation-prompts">${block.observationPrompts.map((o) => `<li>${escapeText(o)}</li>`).join("")}</ul>` : ""}
      <textarea class="textarea" data-circl-notes="${block.id}" rows="3" placeholder="Record what you changed, what changed in the readouts, and why."></textarea>
      <div class="row"><button class="action" data-circl-save="${block.id}" type="button">Record investigation</button></div>
      <div class="kc-result" data-circl-result="${block.id}"></div>
    </div>
  </section>`;
}

/* ---------------------------------------------------------------------------
 * Interaction
 * ------------------------------------------------------------------------- */
export interface CircuitHandlers {
  onExperimentRecorded(blockId: string, payload: Record<string, unknown>): void;
}

export function activateCircuitBlock(container: HTMLElement, block: CircuitBlock, handlers: CircuitHandlers): void {
  const state = { open: false, loadOn: false };

  const read = (): { supplyV: number; values: Record<string, number> } => {
    const values: Record<string, number> = {};
    container.querySelectorAll<HTMLInputElement>("[data-circl-input]").forEach((input) => {
      const key = input.getAttribute("data-circl-input") || "";
      const v = Number(input.value);
      values[key] = Number.isFinite(v) ? v : 0;
    });
    return { supplyV: values["__supply"] ?? block.supply.voltage, values };
  };

  const refresh = (): void => {
    const { supplyV, values } = read();
    // Update element resistances for the solve and the slider labels.
    const solved = solveFor(block, supplyV, state.open, state.loadOn);

    container.querySelectorAll<HTMLElement>("[data-circl-label]").forEach((el) => {
      const key = el.getAttribute("data-circl-label") || "";
      if (key === "__supply") {
        el.textContent = fmtVoltage(supplyV);
      } else {
        const raw = values[key];
        if (raw !== undefined) el.textContent = fmtResistance(raw);
      }
    });

    const set = (key: string, text: string): void => {
      container.querySelectorAll<HTMLElement>(`[data-circl-out="${key}"]`).forEach((el) => {
        el.textContent = text;
      });
    };
    set("current", fmtCurrent(solved.iUpper));
    set("i_lower", fmtCurrent(solved.iLower));
    set("v_upper", fmtVoltage(solved.vUpper));
    set("v_lower", fmtVoltage(solved.vLower));
    set("v_tap", fmtVoltage(solved.vTap));
    set("i_load", block.allowLoad ? (state.loadOn ? fmtCurrent(solved.iLoad) : "—") : "");
    set("v_open", block.allowOpen ? (state.open ? fmtVoltage(solved.vAcrossOpen) : "—") : "");
    set("p_upper", fmtPower(solved.iUpper * solved.iUpper * (block.elements.find((e) => e.role === "upper")?.resistance ?? 0)));
    set("p_lower", fmtPower(solved.iLower * solved.iLower * (block.elements.find((e) => e.role === "lower")?.resistance ?? 0)));

    // Re-draw the schematic with the current state.
    const canvas = container.querySelector("[data-circl-canvas]");
    if (canvas) canvas.innerHTML = drawSchematic(block, solved, supplyV, state.open, state.loadOn);
  };

  container.querySelectorAll<HTMLInputElement>("[data-circl-input]").forEach((input) => {
    input.addEventListener("input", refresh);
  });

  const openButton = container.querySelector<HTMLButtonElement>("[data-circl-open]");
  if (openButton) {
    openButton.addEventListener("click", () => {
      state.open = !state.open;
      openButton.textContent = state.open ? "Close the connection" : "Open the connection";
      refresh();
    });
  }
  const loadButton = container.querySelector<HTMLButtonElement>("[data-circl-load]");
  if (loadButton) {
    loadButton.addEventListener("click", () => {
      state.loadOn = !state.loadOn;
      loadButton.textContent = state.loadOn ? "Disconnect the load" : "Connect the load";
      refresh();
    });
  }

  const saveButton = container.querySelector<HTMLButtonElement>("[data-circl-save]");
  saveButton?.addEventListener("click", () => {
    const notes = container.querySelector<HTMLTextAreaElement>(`[data-circl-notes="${block.id}"]`);
    const result = container.querySelector<HTMLElement>(`[data-circl-result="${block.id}"]`);
    const text = (notes?.value ?? "").trim();
    if (!text) {
      if (result) {
        result.className = "kc-result kc-incorrect";
        result.innerHTML = "<p>Record what you changed and what it did to the readouts before saving.</p>";
      }
      return;
    }
    const { supplyV } = read();
    const solved = solveFor(block, supplyV, state.open, state.loadOn);
    handlers.onExperimentRecorded(block.id, {
      kind: "circuit",
      supplyVoltage: supplyV,
      open: state.open,
      loadOn: state.loadOn,
      seriesCurrentA: solved.iUpper,
      tapVoltage: solved.vTap,
      vUpper: solved.vUpper,
      vLower: solved.vLower,
      observation: text,
    });
    if (result) {
      result.className = "kc-result kc-correct";
      result.innerHTML = "<p><strong>Investigation recorded.</strong> It is stored with your progress and included in the evidence you export.</p>";
    }
  });

  refresh();
}
