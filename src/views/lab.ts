// Free-connect lab (#/simulator?bench=free-lab): learner wires terminals
// themselves — tap-tap or drag — and the circuit behaves from those
// connections (src/simulator/lab.ts nodal solver). Guided benches feed
// presets in; nothing here is dropdown wiring.

import {
  DEFAULT_LAB, LAB_PRESETS, TERMINAL_LABELS, solveLab, labResistance,
  type LabSettings, type LabWire, type TerminalId, type WireColour,
} from "../simulator/lab";
import { PRACTICE_ASSUMPTIONS, RIG, SIMULATOR_CLAIM, meterAmpsAcrossBattery, meterOhms, meterVolts, type MeterMode, type MeterReading } from "../simulator/rig";
import { prototypeWarning } from "./jobs";

function esc(v: string): string {
  return v.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

type Tool = "wire" | "red" | "black" | "remove";
interface LabState {
  gatePassed: boolean; safety: boolean; answers: Record<string, number>; checked: boolean;
  wires: LabWire[]; settings: LabSettings; tool: Tool; colour: WireColour;
  selected: TerminalId | null; red: TerminalId | null; black: TerminalId | null;
  meterMode: MeterMode; reading: MeterReading | null; feedback: string; stop: string | null;
  log: string[]; achievements: Record<string, boolean>; presetTask: string; seq: number;
  pvBeforeBatteryWarned: boolean; zoom: number;
}
const GATE_KEY = "vector-free-lab-gate-v1";
let st: LabState | null = null;
function fresh(): LabState {
  let gate = false;
  try { gate = window.localStorage.getItem(GATE_KEY) === "passed"; } catch { /* offline private mode */ }
  return {
    gatePassed: gate, safety: gate, answers: {}, checked: false,
    wires: [], settings: { ...DEFAULT_LAB }, tool: "wire", colour: "red",
    selected: null, red: null, black: null, meterMode: "volts", reading: null,
    feedback: "Tap a terminal, then tap another terminal to place a wire. Or drag terminal to terminal. You connect it — the lab only tells the truth about what you built.",
    stop: null, log: [], achievements: {}, presetTask: "", seq: 1, pvBeforeBatteryWarned: false, zoom: (typeof window !== "undefined" && window.innerWidth < 500 ? 140 : 100),
  };
}

const GATE = [
  { id: "g1", q: "Before energising anything you wired, you…", options: ["Switch on and see", "Check polarity, fuse rating and every terminal, prove unpowered where you can", "Trust the colours"], correct: 1, why: "Colours help; terminals and meter readings decide. Prove before energise." },
  { id: "g2", q: "A fuse blows. Correct next step?", options: ["Fit a bigger fuse", "Bypass it to finish the job", "Find the fault, then replace with the same rating"], correct: 2, why: "The fuse is protecting cable from battery energy. Bigger or bypassed = unprotected." },
  { id: "g3", q: "Panel Voc 24 V, controller limit 30 V. Two panels in series?", options: ["48 V — stop, exceeds the limit", "Fine, MPPT handles it", "Fine, voltage halves in series"], correct: 0, why: "Series voltage adds. Controller type does not forgive over-voltage." },
];

// Component boxes + terminal positions on a 660x360 bench.
const BOXES: Array<{ x: number; y: number; w: number; h: number; title: string; sub: (r: ReturnType<typeof solveLab>, s: LabSettings) => string; cls?: string }> = [
  { x: 8, y: 8, w: 118, h: 64, title: "P-01 panel", sub: (r, s) => s.panelCovered ? "covered" : `${Math.round(s.sun * 100)}% sun · ${r.panel1Amps} A` },
  { x: 8, y: 104, w: 118, h: 64, title: "P-02 panel", sub: (r) => `${r.panel2Amps} A` },
  { x: 176, y: 8, w: 164, h: 96, title: "C-01 controller", sub: (r, s) => `${s.controller.toUpperCase()} · max ${RIG.controllerMaxPvV}V · ${r.chargeAmps} A` },
  { x: 392, y: 8, w: 118, h: 64, title: "B-01 battery", sub: (r, s) => `${r.volts["b1+"].toFixed(1)} V · ${Math.round(s.soc1)}%` },
  { x: 392, y: 104, w: 118, h: 64, title: "B-02 battery", sub: (r, s) => `${Math.round(s.soc2)}% · ${r.battery2Amps} A` },
  { x: 176, y: 140, w: 76, h: 48, title: "F1 fuse", sub: (_r, s) => s.fuseBlown ? "BLOWN" : s.fuseRatingA ? `${s.fuseRatingA} A fitted` : "no fuse" },
  { x: 288, y: 140, w: 76, h: 48, title: "S1 switch", sub: (_r, s) => s.switchClosed ? "closed" : "open" },
  { x: 392, y: 212, w: 118, h: 64, title: "L1 lamp 6 W", sub: (r) => r.lamp1.lit ? `lit ${r.lamp1.brightnessPct}% · ${r.lamp1.volts}V` : "dark" },
  { x: 392, y: 300, w: 118, h: 52, title: "L2 lamp 6 W", sub: (r) => r.lamp2.lit ? `lit ${r.lamp2.brightnessPct}% · ${r.lamp2.amps} A` : "dark" },
  { x: 176, y: 232, w: 164, h: 84, title: "I-01 inverter", sub: (r, s) => s.inverterLoadW ? `${s.inverterLoadW} W AC · DC ${r.inverterDcAmps} A` : "isolated load · off" },
];
const POS: Record<TerminalId, [number, number]> = {
  "p1+": [38, 72], "p1-": [96, 72], "p2+": [38, 168], "p2-": [96, 168],
  "cpv+": [176, 36], "cpv-": [176, 76], "cb+": [228, 104], "cb-": [288, 104],
  "cl+": [340, 36], "cl-": [340, 76],
  "b1+": [422, 72], "b1-": [480, 72], "b2+": [422, 168], "b2-": [480, 168],
  f1a: [196, 188], f1b: [232, 188], s1a: [308, 188], s1b: [344, 188],
  "l1+": [422, 212], "l1-": [480, 212], "l2+": [422, 300], "l2-": [480, 300],
  "i+": [228, 316], "i-": [288, 316],
};
// Terminal name sits outside its box, never over the value line.
const LABEL_OFF: Partial<Record<TerminalId, [number, number, string]>> = {
  "p1+": [0, 28, "middle"], "p1-": [0, 28, "middle"], "p2+": [0, 28, "middle"], "p2-": [0, 28, "middle"],
  "b1+": [0, 28, "middle"], "b1-": [0, 28, "middle"], "b2+": [0, 28, "middle"], "b2-": [0, 28, "middle"],
  "cpv+": [-16, 5, "end"], "cpv-": [-16, 5, "end"], "cl+": [16, 5, "start"], "cl-": [16, 5, "start"],
  "cb+": [0, 28, "middle"], "cb-": [0, 28, "middle"],
  f1a: [0, 28, "middle"], f1b: [0, 28, "middle"], s1a: [0, 28, "middle"], s1b: [0, 28, "middle"],
  "i+": [0, -18, "middle"], "i-": [0, -18, "middle"],
  "l2+": [0, -17, "middle"], "l2-": [0, -17, "middle"],
};
const WIRE_HEX: Record<WireColour, string> = { red: "#c62828", black: "#212121", blue: "#1565c0", yellow: "#f9a825" };

function benchSvg(): string {
  const s = st!;
  const r = solveLab(s.wires, s.settings);
  const wires = s.wires.map((wire, i) => {
    const [x1, y1] = POS[wire.a]; const [x2, y2] = POS[wire.b];
    // Tidy routing: bow away from the bench centre, stagger parallel
    // runs, white halo so crossings never hide a label.
    const mx = (x1 + x2) / 2; const my = (y1 + y2) / 2;
    const dx = x2 - x1; const dy = y2 - y1; const len = Math.hypot(dx, dy) || 1;
    const bow = Math.min(46, len * 0.22) + (i % 3) * 9;
    const cx = mx + (-dy / len) * bow * (my < 182 ? -1 : 1);
    const cy = my + (dx / len) * bow * (my < 182 ? -1 : 1);
    const d = `M ${x1} ${y1} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2} ${y2}`;
    const amps = Math.abs(r.wireAmps[wire.id] ?? 0);
    return `<path class="lab-wire-halo" d="${d}" fill="none" stroke-linecap="round" />
    <path class="lab-wire" data-wire="${wire.id}" d="${d}" stroke="${WIRE_HEX[wire.colour]}" stroke-width="${amps > 0.05 ? 5.5 : 4}" fill="none" stroke-linecap="round"><title>${esc(TERMINAL_LABELS[wire.a])} to ${esc(TERMINAL_LABELS[wire.b])} · ${amps} A — tap with Remove tool to take it out</title></path>
    <path class="lab-wire-hit" data-wire="${wire.id}" d="${d}" stroke="transparent" stroke-width="24" fill="none" />`;
  }).join("");
  const boxes = BOXES.map((b) => `
    <g class="lab-box ${b.title.startsWith("L1") && r.lamp1.lit ? "is-lit" : ""} ${b.title.startsWith("L2") && r.lamp2.lit ? "is-lit" : ""}">
      <rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="10" />
      <text x="${b.x + b.w / 2}" y="${b.y + 24}" text-anchor="middle" class="lab-box-title">${esc(b.title)}</text>
      <text x="${b.x + b.w / 2}" y="${b.y + 44}" text-anchor="middle" class="lab-box-sub">${esc(b.sub(r, s.settings))}</text>
    </g>`).join("");
  const terminals = (Object.keys(POS) as TerminalId[]).map((t) => {
    const [x, y] = POS[t];
    const plus = t.endsWith("+") || t === "f1a" || t === "s1a";
    const sel = s.selected === t; const isRed = s.red === t; const isBlack = s.black === t;
    return `<g class="lab-terminal ${sel ? "is-selected" : ""}" data-terminal="${t}" role="button" tabindex="0" aria-label="Terminal ${esc(TERMINAL_LABELS[t])}, ${r.volts[t]} volts">
      <circle cx="${x}" cy="${y}" r="26" class="lab-term-hit" />
      <circle cx="${x}" cy="${y}" r="11" class="lab-term ${plus ? "is-plus" : "is-minus"}" />
      <text x="${x}" y="${y + 5}" text-anchor="middle" class="lab-term-sign">${plus ? "+" : "−"}</text>
      <text x="${x + (LABEL_OFF[t]?.[0] ?? 0)}" y="${y + (LABEL_OFF[t]?.[1] ?? -17)}" text-anchor="${LABEL_OFF[t]?.[2] ?? "middle"}" class="lab-term-label">${esc(t.replace("cpv", "PV").replace("cb", "B").replace("cl", "L").toUpperCase())}</text>
      ${isRed ? `<circle cx="${x + 13}" cy="${y - 13}" r="7" class="lab-probe-dot is-red" /><text x="${x + 13}" y="${y - 9}" text-anchor="middle" class="lab-probe-letter">R</text>` : ""}
      ${isBlack ? `<circle cx="${x - 13}" cy="${y - 13}" r="7" class="lab-probe-dot is-black" /><text x="${x - 13}" y="${y - 9}" text-anchor="middle" class="lab-probe-letter">B</text>` : ""}
    </g>`;
  }).join("");
  return `<svg class="lab-svg" viewBox="0 0 528 364" style="width:${s.zoom}%" role="application" aria-label="Free-connect practice bench. Tap two terminals to place a wire.">${wires}${boxes}${terminals}</svg>`;
}

function achievementsHtml(): string {
  const s = st!;
  const items: Array<[string, string]> = [
    ["lit", "Wire a lamp circuit that lights (fuse in + lead)"],
    ["charge", "Wire panel → controller → battery and prove charging"],
    ["volts", "Place meter probes and measure volts"],
    ["amps", "Measure current in a wire (series)"],
    ["fault", "Survive a fault: read the stop, fix the cause"],
  ];
  return `<ol class="sim-tasks">${items.map(([id, label]) => `<li class="${s.achievements[id] ? "is-done" : ""}"><span aria-hidden="true">${s.achievements[id] ? "✓" : "○"}</span> ${esc(label)}</li>`).join("")}</ol>`;
}

export function renderFreeLab(container: HTMLElement): void {
  if (!st) st = fresh();
  const s = st;
  if (!s.gatePassed) {
    container.innerHTML = `
    <section class="page page-simulator">
      <div class="page-header"><span class="eyebrow"><span class="eyebrow-part">Free-connect lab</span><span class="eyebrow-part">Theory before touch</span></span>
      <h1>Connect it yourself</h1><p class="page-sub">Full bench: panels, controller, batteries, fuse, switch, lamps, inverter. You place every wire. First, the gate.</p></div>
      ${prototypeWarning(true)}
      <section class="sim-gate"><h2>Understand first</h2>
      ${GATE.map((q, qi) => `<fieldset class="sim-question"><legend>${qi + 1}. ${esc(q.q)}</legend>
        ${q.options.map((o, oi) => `<label class="sim-option${s.checked && oi === q.correct ? " is-correct" : ""}${s.checked && s.answers[q.id] === oi && oi !== q.correct ? " is-wrong" : ""}"><input type="radio" name="${q.id}" value="${oi}" data-gate="${q.id}" ${s.answers[q.id] === oi ? "checked" : ""} /><span>${esc(o)}</span></label>`).join("")}
        ${s.checked ? `<p class="sim-why">${esc(q.why)}</p>` : ""}</fieldset>`).join("")}
      <label class="sim-option sim-safety"><input type="checkbox" data-gate-safety ${s.safety ? "checked" : ""} /><span><strong>Safety gate:</strong> I will check polarity and fuse rating before energising, cover panels while wiring PV, and stop on any unexpected reading.</span></label>
      <button type="button" class="btn btn-block" data-lab="unlock">Check answers and open the lab</button>
      ${s.feedback ? `<p class="sim-feedback" role="status">${esc(s.feedback)}</p>` : ""}
      </section>
      <p><a href="#/simulator">← Guided benches</a></p>
    </section>`;
    wireGate(container);
    return;
  }

  const r = solveLab(s.wires, s.settings);
  // Fuse consequence is state, not just a message.
  const events = [...r.events];
  const stopEvent = events.find((e) => e.kind === "stop");
  container.innerHTML = `
  <section class="page page-simulator">
    <div class="page-header"><span class="eyebrow"><span class="eyebrow-part">Free-connect lab</span><span class="eyebrow-part">You wire it</span></span>
    <h1>Connect it yourself</h1><p class="page-sub">Tap terminal → terminal (or drag) to place wires. Wrong connections have real consequences here, so they don't on real kit.</p></div>
    ${prototypeWarning(true)}
    <p class="sim-rotate-hint">Tip: turn your phone sideways — instructions and bench side by side.</p>
    <div class="sim-layout sim-layout-lab">
      <aside class="sim-instructions" aria-label="Lab instructions">
        <p class="sim-bench-nav"><a href="#/simulator">← Guided benches</a> · <a href="#/jobs">Jobs 1–9</a></p>
        <h2>Your bench, your wiring</h2>
        ${achievementsHtml()}
        <p class="sim-note lab-status" role="status">${esc(s.selected ? `${TERMINAL_LABELS[s.selected]} selected — tap the other terminal to place the ${s.colour} wire.` : s.feedback)}</p>
        ${s.presetTask ? `<p class="sim-feedback">${esc(s.presetTask)}</p>` : ""}
        <h3>Start from a job</h3>
        <div class="lab-presets">${LAB_PRESETS.map((p) => `<button type="button" class="sim-chip-btn" data-lab="preset" data-preset="${p.id}">${esc(p.title)}</button>`).join("")}
        <button type="button" class="sim-chip-btn" data-lab="fault">Seed a random fault</button>
        <button type="button" class="sim-chip-btn" data-lab="clear">Clear all wires</button></div>
        <h3>Evidence log</h3>
        ${s.log.length ? `<ol class="sim-log">${s.log.map((l) => `<li>${esc(l)}</li>`).join("")}</ol>` : `<p class="sim-empty">Readings and events build here.</p>`}
        <p class="sim-claim">${esc(SIMULATOR_CLAIM)}</p>
      </aside>
      <div class="sim-bench lab-bench">
        <div class="sim-bench-scroll">
          ${stopEvent || s.stop ? `<div class="sim-stop" role="alert" data-sim-stop><strong>STOP</strong><p>${esc((s.stop ?? stopEvent!.message).replace(/^STOP — /,""))}</p></div>` : ""}
          ${events.filter((e) => e.kind === "warn").map((e) => `<p class="sim-feedback" role="status">${esc(e.message)}</p>`).join("")}
          <div class="lab-tools" role="group" aria-label="Bench tools">
            ${([["wire", "Wire"], ["red", "Red probe"], ["black", "Black probe"], ["remove", "Remove"]] as Array<[Tool, string]>).map(([tool, label]) => `<button type="button" class="sim-chip-btn${s.tool === tool ? " is-active" : ""}" data-lab="tool" data-tool="${tool}" aria-pressed="${s.tool === tool}">${label}</button>`).join("")}
            <span class="lab-zoom-inline"><button type="button" class="sim-chip-btn" data-lab="zoom-out" aria-label="Zoom bench out">−</button><span>${s.zoom}%</span><button type="button" class="sim-chip-btn" data-lab="zoom-in" aria-label="Zoom bench in for bigger terminals">+</button></span>
            <span class="lab-colours" role="group" aria-label="Wire colour">${(Object.keys(WIRE_HEX) as WireColour[]).map((c) => `<button type="button" class="lab-colour${s.colour === c ? " is-active" : ""}" data-lab="colour" data-colour="${c}" style="background:${WIRE_HEX[c]}" aria-label="${c} wire" aria-pressed="${s.colour === c}"></button>`).join("")}</span>
          </div>
          <div class="lab-zoom-wrap">${benchSvg()}</div>
          <p class="sim-note lab-live">Live: B-01 ${r.volts["b1+"].toFixed(2)} V (${r.battery1Amps} A) · charge ${r.chargeAmps} A · L1 ${r.lamp1.volts} V / ${r.lamp1.amps} A · F1 ${r.fuseAmps} A · inverter DC ${r.inverterDcAmps} A. Practice values — assumptions below.</p>
        </div>
        <section class="sim-meter" aria-label="Virtual multimeter">
          <div class="sim-meter-display" data-meter-display aria-live="polite"><span class="sim-meter-value">${s.reading ? esc(s.reading.display) : "— — —"}</span><span class="sim-meter-mode">${esc(s.meterMode)}</span></div>
          <p class="sim-meter-why">${esc(s.reading ? s.reading.explanation : "Place red and black probes on terminals (probe tools above), choose a mode, measure. Amps: tap a wire to measure current in series.")}</p>
          <div class="sim-meter-modes">${(["volts", "amps", "ohms", "continuity", "off"] as MeterMode[]).map((m) => `<button type="button" class="sim-chip-btn${s.meterMode === m ? " is-active" : ""}" data-lab="meter-mode" data-mode="${m}" aria-pressed="${s.meterMode === m}">${m === "volts" ? "V" : m === "amps" ? "A" : m === "ohms" ? "Ω" : m === "continuity" ? "•)))" : "OFF"}</button>`).join("")}</div>
          <p class="sim-note">Probes: red ${s.red ? esc(TERMINAL_LABELS[s.red]) : "not placed"} · black ${s.black ? esc(TERMINAL_LABELS[s.black]) : "not placed"}</p>
          <button type="button" class="btn btn-block" data-lab="measure">Measure</button>
        </section>
          <div class="lab-controls">
            <label class="sim-range">Sun <strong>${Math.round(s.settings.sun * 100)}%</strong><input type="range" min="0" max="100" value="${Math.round(s.settings.sun * 100)}" data-lab-sun /></label>
            <button type="button" class="sim-chip-btn${s.settings.panelCovered ? " is-active" : ""}" data-lab="cover" aria-pressed="${s.settings.panelCovered}">${s.settings.panelCovered ? "Covered ✓" : "Cover panels"}</button>
            <button type="button" class="sim-chip-btn" data-lab="controller">C-01 ${s.settings.controller.toUpperCase()} ⇄</button>
            <label class="sim-select-label">F1 fuse<select data-lab-fuse>
              ${[0, 1, 3, 10, 30, 100].map((a) => `<option value="${a}" ${s.settings.fuseRatingA === a ? "selected" : ""}>${a === 0 ? "No fuse fitted" : `${a} A`}</option>`).join("")}
            </select></label>
            ${s.settings.fuseBlown ? `<button type="button" class="btn btn-secondary" data-lab="replace-fuse">Replace blown F1 (same rating)</button>` : ""}
            <button type="button" class="sim-chip-btn${s.settings.switchClosed ? " is-active" : ""}" data-lab="switch" aria-pressed="${s.settings.switchClosed}">S1: ${s.settings.switchClosed ? "closed" : "open"}</button>
            <label class="sim-select-label">I-01 load<select data-lab-inverter>
              ${[0, 100, 500, 800].map((w) => `<option value="${w}" ${s.settings.inverterLoadW === w ? "selected" : ""}>${w} W</option>`).join("")}
            </select></label>
            <button type="button" class="btn btn-secondary" data-lab="advance">Advance 30m</button>
          </div>
      </div>
    </div>
    <details class="sim-assumptions"><summary>Practice values and assumptions</summary><ul>${PRACTICE_ASSUMPTIONS.map((a) => `<li>${esc(a)}</li>`).join("")}<li>Free-lab wires are short practice leads; long cable runs drop more volts (Job 2). Inverter efficiency 85% practice value; isolated load only, never grid or house wiring.</li></ul></details>
  </section>`;
  wireLab(container);
}

function rerender(container: HTMLElement): void {
  // Achievement + fuse-blow state transitions from the solved circuit.
  const s = st!;
  const r = solveLab(s.wires, s.settings);
  if (r.lamp1.lit || r.lamp2.lit) s.achievements.lit = true;
  if (r.chargeAmps > 0.2) s.achievements.charge = true;
  if (r.events.some((e) => e.kind === "stop")) s.achievements.fault = true;
  if (!s.settings.fuseBlown && s.settings.fuseRatingA > 0 && r.fuseAmps > s.settings.fuseRatingA) {
    s.settings.fuseBlown = true;
    s.log = [...s.log.slice(-11), `F1 blew at about ${r.fuseAmps} A (fuse ${s.settings.fuseRatingA} A)`];
  }
  renderFreeLab(container);
}

function placeWire(container: HTMLElement, a: TerminalId, b: TerminalId): void {
  const s = st!;
  if (a === b) { s.feedback = "Same terminal twice is not a wire. Tap a different terminal."; s.selected = null; return rerender(container); }
  if (s.wires.some((w) => (w.a === a && w.b === b) || (w.a === b && w.b === a))) {
    s.feedback = "That wire already exists. Remove it first if you want to move it."; s.selected = null; return rerender(container);
  }
  s.wires.push({ id: `w${s.seq++}`, a, b, colour: s.colour });
  s.selected = null;
  const pvWired = s.wires.some((w) => ["cpv+", "cpv-"].includes(w.a) || ["cpv+", "cpv-"].includes(w.b));
  const battWired = s.wires.some((w) => ["cb+", "cb-"].includes(w.a) || ["cb+", "cb-"].includes(w.b));
  if (pvWired && !battWired && !s.settings.panelCovered && !s.pvBeforeBatteryWarned) {
    s.pvBeforeBatteryWarned = true;
    s.stop = "STOP — panel reaching C-01 before the battery. On this practice rig C-01 must see B-01 first so it knows the system voltage. Cover the panels, remove PV wires, connect battery first. (Manual decides on real kit.)";
  } else {
    s.stop = null;
    s.feedback = `Wire placed: ${TERMINAL_LABELS[a]} → ${TERMINAL_LABELS[b]}. Read the bench — did it do what you predicted?`;
  }
  rerender(container);
}

function terminalTap(container: HTMLElement, t: TerminalId): void {
  const s = st!;
  if (s.tool === "red") { s.red = t; s.feedback = `Red probe on ${TERMINAL_LABELS[t]}.`; return rerender(container); }
  if (s.tool === "black") { s.black = t; s.feedback = `Black probe on ${TERMINAL_LABELS[t]}.`; return rerender(container); }
  if (s.tool === "remove") { s.feedback = "Remove tool: tap a wire itself to take it out."; return rerender(container); }
  if (!s.selected) { s.selected = t; return rerender(container); }
  placeWire(container, s.selected, t);
}

function wireGate(container: HTMLElement): void {
  const s = st!;
  container.querySelectorAll<HTMLInputElement>("[data-gate]").forEach((input) => input.addEventListener("change", () => { s.answers[input.dataset.gate!] = Number(input.value); }));
  container.querySelector<HTMLInputElement>("[data-gate-safety]")?.addEventListener("change", (e) => { s.safety = (e.target as HTMLInputElement).checked; });
  container.querySelector<HTMLButtonElement>("[data-lab='unlock']")?.addEventListener("click", () => {
    s.checked = true;
    const ok = GATE.every((q) => s.answers[q.id] === q.correct);
    if (ok && s.safety) {
      s.gatePassed = true;
      try { window.localStorage.setItem(GATE_KEY, "passed"); } catch { /* ignore */ }
      s.feedback = "Gate passed. Bench is yours — wire it yourself.";
    } else s.feedback = ok ? "Theory passed. Confirm the safety gate." : "Not yet — read the why under each question.";
    renderFreeLab(container);
  });
}

function wireLab(container: HTMLElement): void {
  const s = st!;
  let dragFrom: TerminalId | null = null;
  container.querySelectorAll<SVGGElement>("[data-terminal]").forEach((el) => {
    const t = el.dataset.terminal as TerminalId;
    el.addEventListener("pointerdown", (e) => { dragFrom = t; e.preventDefault(); });
    el.addEventListener("pointerup", () => {
      if (dragFrom && dragFrom !== t && s.tool === "wire") { const from = dragFrom; dragFrom = null; placeWire(container, from, t); }
      else { dragFrom = null; terminalTap(container, t); }
    });
    el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); terminalTap(container, t); } });
  });
  container.querySelectorAll<SVGPathElement>("[data-wire]").forEach((el) => {
    el.addEventListener("click", () => {
      const wire = s.wires.find((w) => w.id === el.dataset.wire);
      if (!wire) return;
      if (s.tool === "remove") {
        s.wires = s.wires.filter((w) => w.id !== wire.id);
        s.stop = null; s.feedback = `Wire removed: ${TERMINAL_LABELS[wire.a]} → ${TERMINAL_LABELS[wire.b]}.`;
        return rerender(container);
      }
      if (s.meterMode === "amps") {
        const r = solveLab(s.wires, s.settings);
        const amps = r.wireAmps[wire.id] ?? 0;
        s.reading = { display: `${Math.abs(amps).toFixed(2)} A`, value: Math.abs(amps), unit: "A DC", beep: false, stop: null, explanation: `Current in series in the wire ${TERMINAL_LABELS[wire.a]} → ${TERMINAL_LABELS[wire.b]}. Direction ${amps >= 0 ? "as wired" : "opposite to the wire order"}. Current is measured in series — the meter becomes part of the circuit.` };
        s.achievements.amps = true;
        s.log = [...s.log.slice(-11), `${Math.abs(amps).toFixed(2)} A in ${TERMINAL_LABELS[wire.a]} → ${TERMINAL_LABELS[wire.b]}`];
        return rerender(container);
      }
      s.feedback = `Wire ${TERMINAL_LABELS[wire.a]} → ${TERMINAL_LABELS[wire.b]}. Use Remove tool to take it out, or amps mode + tap to measure its current.`;
      rerender(container);
    });
  });
  container.querySelector<HTMLInputElement>("[data-lab-sun]")?.addEventListener("input", (e) => {
    s.settings.sun = Number((e.target as HTMLInputElement).value) / 100;
    rerender(container);
    container.querySelector<HTMLInputElement>("[data-lab-sun]")?.focus({ preventScroll: true });
  });
  const bindSelect = (sel: string, apply: (v: string) => void) => container.querySelector<HTMLSelectElement>(sel)?.addEventListener("change", (e) => { apply((e.target as HTMLSelectElement).value); rerender(container); });
  bindSelect("[data-lab-fuse]", (v) => { s.settings.fuseRatingA = Number(v); s.settings.fuseBlown = false; s.feedback = Number(v) === 0 ? "No fuse fitted. Any short now has nothing to interrupt it." : `F1 fitted: ${v} A.`; });
  bindSelect("[data-lab-inverter]", (v) => { s.settings.inverterLoadW = Number(v); s.feedback = Number(v) ? `Isolated AC load ${v} W. Watch DC amps — and B-01 volts sag.` : "Inverter load off."; });

  container.querySelectorAll<HTMLButtonElement>("[data-lab]").forEach((button) => {
    button.addEventListener("click", () => {
      const action = button.dataset.lab!;
      if (action === "tool") s.tool = button.dataset.tool as Tool;
      if (action === "zoom-in") s.zoom = Math.min(200, s.zoom + 40);
      if (action === "zoom-out") s.zoom = Math.max(100, s.zoom - 40);
      if (action === "zoom-fit") s.zoom = 100;
      if (action === "colour") { s.colour = button.dataset.colour as WireColour; s.tool = "wire"; }
      if (action === "cover") s.settings.panelCovered = !s.settings.panelCovered;
      if (action === "controller") { s.settings.controller = s.settings.controller === "pwm" ? "mppt" : "pwm"; s.feedback = `C-01 swapped to ${s.settings.controller.toUpperCase()}. Same wiring — compare charge amps.`; }
      if (action === "switch") s.settings.switchClosed = !s.settings.switchClosed;
      if (action === "replace-fuse") { s.settings.fuseBlown = false; s.feedback = "F1 replaced, same rating. If the fault is still there it will blow again — that is information, not bad luck."; }
      if (action === "clear") { s.wires = []; s.stop = null; s.presetTask = ""; s.feedback = "Bench cleared. Every wire from here is yours."; }
      if (action === "advance") {
        const r = solveLab(s.wires, s.settings);
        s.settings.soc1 = Math.min(100, Math.max(0, s.settings.soc1 + (r.battery1Amps * 0.5 / 60) * 100));
        s.settings.soc2 = Math.min(100, Math.max(0, s.settings.soc2 + (r.battery2Amps * 0.5 / 60) * 100));
        s.feedback = `30 minutes pass. B-01 ${Math.round(s.settings.soc1)}% (was ${r.battery1Amps} A), B-02 ${Math.round(s.settings.soc2)}%. Energy is watts over time.`;
      }
      if (action === "preset") {
        const p = LAB_PRESETS.find((x) => x.id === button.dataset.preset)!;
        s.settings = { ...DEFAULT_LAB, ...p.settings };
        s.wires = p.wires.map(([a, b, colour]) => ({ id: `w${s.seq++}`, a, b, colour }));
        s.presetTask = p.task; s.stop = null; s.selected = null;
        s.feedback = `${p.title} wired as a starting point. Change anything — remove wires, add P-02/B-02/L2, break it safely and read the consequences.`;
      }
      if (action === "fault") {
        const p = LAB_PRESETS.find((x) => x.id === "job3")!;
        s.settings = { ...DEFAULT_LAB, ...p.settings };
        s.wires = p.wires.map(([a, b, colour]) => ({ id: `w${s.seq++}`, a, b, colour }));
        const faults = ["blown fuse", "corroded terminal", "shaded panel", "open return", "reversed panel"] as const;
        const fault = faults[Math.floor(Math.random() * faults.length)];
        if (fault === "blown fuse") { s.wires.push({ id: `w${s.seq++}`, a: "b1+", b: "f1a", colour: "red" }, { id: `w${s.seq++}`, a: "f1b", b: "l2+", colour: "red" }, { id: `w${s.seq++}`, a: "l2-", b: "b1-", colour: "black" }); s.settings.fuseBlown = true; }
        if (fault === "corroded terminal") { s.wires.push({ id: `w${s.seq++}`, a: "b1+", b: "f1a", colour: "red" }, { id: `w${s.seq++}`, a: "f1b", b: "l2+", colour: "red" }, { id: `w${s.seq++}`, a: "l2-", b: "b1-", colour: "black" }); s.settings.corrodedOhm = 6; }
        if (fault === "shaded panel") s.settings.shaded = true;
        if (fault === "open return") s.wires = s.wires.filter((w) => w.a !== "l1-");
        if (fault === "reversed panel") s.wires = s.wires.map((w) => w.a === "p1+" ? { ...w, b: "cpv-" as TerminalId } : w.a === "p1-" ? { ...w, b: "cpv+" as TerminalId } : w);
        s.presetTask = "Customer report: something is dead, dim, or not charging. Half-split with probes, prove the cause with readings, repair by rewiring/replacing, retest under load.";
        s.feedback = "Fault seeded (not told which). Interview, look, measure — battery first.";
        s.stop = null;
      }
      if (action === "meter-mode") s.meterMode = button.dataset.mode as MeterMode;
      if (action === "measure") {
        if (s.meterMode === "off") { s.feedback = "Meter is OFF. Choose a mode and check lead sockets before probing."; return rerender(container); }
        if (!s.red || !s.black) { s.feedback = "Place both probes first: Red probe tool → tap terminal, Black probe tool → tap terminal."; return rerender(container); }
        const r = solveLab(s.wires, s.settings);
        if (s.meterMode === "volts") {
          s.reading = meterVolts(r.volts[s.red], r.volts[s.black]);
          s.achievements.volts = true;
          s.log = [...s.log.slice(-11), `${s.reading.display} ${TERMINAL_LABELS[s.red]} → ${TERMINAL_LABELS[s.black]}`];
        } else if (s.meterMode === "amps") {
          const acrossBattery = (s.red === "b1+" && s.black === "b1-") || (s.red === "b1-" && s.black === "b1+");
          if (acrossBattery) { s.reading = meterAmpsAcrossBattery(s.settings.soc1); s.stop = s.reading.stop; s.achievements.fault = true; }
          else s.feedback = "Amps is series: tap a wire to measure the current flowing in it. Probing two points with the amps range is not a measurement.";
        } else {
          const liveV = Math.abs(r.volts[s.red] - r.volts[s.black]);
          const ohms = labResistance(s.wires, s.settings, s.red, s.black);
          s.reading = meterOhms(ohms, liveV, s.meterMode);
          if (s.reading.stop) { s.stop = s.reading.stop; s.achievements.fault = true; }
          else s.log = [...s.log.slice(-11), `${s.reading.display} ${TERMINAL_LABELS[s.red]} → ${TERMINAL_LABELS[s.black]}`];
        }
      }
      rerender(container);
    });
  });
}
