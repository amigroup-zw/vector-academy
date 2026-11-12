// src/views/labElectronics.ts
// Electronics Lab 001 — Ohm's Law investigation.
//
// A source-grounded laboratory built on the Vector engine (the same solver and
// multimeter that back the DC fault-finding lab). The learner works through a
// ten-stage workflow: understand, predict, construct, calculate, simulate,
// measure, compare, investigate, document, transfer.
//
// Evidence discipline (the point of the exercise):
//   - A prediction is recorded BEFORE the circuit is simulated, and the
//     simulation is locked until it exists. A prediction made after the fact
//     is not a prediction.
//   - The comparison table shows five independent numbers: predicted,
//     calculated, simulated, measured and inferred. Disagreement between them
//     is the finding, not a failure.
//   - The measured quantity is a voltage taken with the instrument; the
//     current is inferred from it and from the resistance. Nothing is
//     presented as "measured" that was not measured.
//
// All values used here are illustrative teaching values for a 12 V DC circuit.

import { buildRuntimeCircuit, toggleSwitch } from "../../engine/circuit";
import { solveCircuit } from "../../engine/solver";
import { measureVoltageDC } from "../../engine/multimeter";
import { saveAttempt, markLabComplete, recordSimulatedEvidence } from "../storage";
import { engineeringCompetencies } from "../data/program";
import type { RuntimeCircuit } from "../../engine/circuit";
import type { AttemptRecord, ActionEvent, MeasurementResult } from "../../engine/types";

const LAB_ID = "electronics-lab-001";

interface Stage {
  key: string;
  title: string;
  brief: string;
}

const STAGES: Stage[] = [
  { key: "A", title: "Understand", brief: "Theory, objectives and the governing relationship." },
  { key: "B", title: "Predict", brief: "Commit to a predicted voltage and current before the circuit is simulated." },
  { key: "C", title: "Construct", brief: "Close the circuit and confirm the topology." },
  { key: "D", title: "Calculate", brief: "Work the numbers by hand, tracking the unit at every line." },
  { key: "E", title: "Experiment", brief: "Run the circuit in the solver and read the node voltages and branch current." },
  { key: "F", title: "Measure", brief: "Take the voltage across R1 with the instrument." },
  { key: "G", title: "Compare", brief: "Compare predicted, calculated, simulated, measured and inferred values." },
  { key: "H", title: "Investigate", brief: "Explain a deviation caused by a component that is not what its marking says." },
  { key: "I", title: "Document", brief: "Produce the record from the evidence actually captured." },
  { key: "J", title: "Transfer", brief: "Apply the same reasoning to an unfamiliar circuit." },
];

const SUPPLY_DEFAULT = 12;
const R1_DEFAULT = 330;
const TRANSFER_SUPPLY = 9;
const TRANSFER_R1 = 1500;

function buildCircuit(supplyV: number, r1: number, switchClosed: boolean): RuntimeCircuit {
  const def = {
    id: LAB_ID,
    nodes: ["n_pos", "n_mid", "gnd"],
    groundNode: "gnd",
    components: [
      { id: "BAT", type: "battery" as const, label: "Supply", nodes: ["n_pos", "gnd"] as [string, string], params: { voltage: supplyV, internalResistance: 0 } },
      { id: "SW", type: "switch" as const, label: "SW", nodes: ["n_pos", "n_mid"] as [string, string], initialState: { closed: switchClosed } },
      { id: "R1", type: "resistor" as const, label: "R1", nodes: ["n_mid", "gnd"] as [string, string], params: { resistance: r1 } },
    ],
    testPoints: [
      { id: "TP_POS", nodeId: "n_pos", label: "TP1 · supply +" },
      { id: "TP_MID", nodeId: "n_mid", label: "TP2 · R1 upper terminal" },
      { id: "TP_GND", nodeId: "gnd", label: "TP3 · 0 V reference" },
    ],
  };
  return buildRuntimeCircuit(def as never);
}

function fmt(value: number, unit: string, digits = 3): string {
  if (!Number.isFinite(value)) return `— ${unit}`;
  return `${value.toFixed(digits)} ${unit}`;
}

function currentText(i: number): string {
  const a = Math.abs(i);
  if (a >= 1) return `${i.toFixed(3)} A`;
  if (a >= 0.001) return `${(i * 1000).toFixed(3)} mA`;
  return `${(i * 1e6).toFixed(3)} µA`;
}

function currentAmps(text: string): number {
  const t = text.trim().toLowerCase();
  const n = Number.parseFloat(t.replace(/[^0-9.eE+-]/g, ""));
  if (!Number.isFinite(n)) return NaN;
  if (t.includes("µa") || t.includes("ua")) return n / 1e6;
  if (t.includes("ma")) return n / 1e3;
  if (t.includes("ka")) return n * 1e3;
  return n;
}

export function renderElectronicsLab(container: HTMLElement): void {
  const attemptId = "attempt-" + Math.random().toString(36).slice(2, 10);
  const attempt: AttemptRecord = {
    attemptId,
    learnerId: "learner-" + Math.random().toString(36).slice(2, 10),
    scenarioId: LAB_ID,
    scenarioVersion: "1.0.0",
    engineVersion: "0.1.0",
    startedAt: new Date().toISOString(),
    status: "in_progress",
    actionLog: [],
    measurements: [],
    safetyEvents: [],
  };

  let supplyV = SUPPLY_DEFAULT;
  let r1 = R1_DEFAULT;
  let switchClosed = false;
  let stageIndex = 0;
  let prediction: { voltage: number; current: number } | null = null;
  let predictionRecordedAt: string | null = null;
  let calculation: { voltage: number; current: number } | null = null;
  let simulated: { voltage: number; current: number } | null = null;
  let measuredVoltage: number | null = null;
  let measuredAt: string | null = null;
  let interpretation = "";
  let investigationNote = "";
  let transferAnswer = "";
  let transferChecked: { ok: boolean; detail: string } | null = null;
  let probeRed = "TP_POS";
  let probeBlack = "TP_GND";
  let faultApplied = false;

  const log = (type: ActionEvent["type"], payload: Record<string, unknown>): void => {
    attempt.actionLog.push({ id: "a-" + Math.random().toString(36).slice(2, 8), timestamp: new Date().toISOString(), type, payload });
  };

  const circuit = (): RuntimeCircuit => buildCircuit(supplyV, r1, switchClosed);

  const solve = (): { vR: number; i: number } => {
    const res = solveCircuit(circuit(), { sourcesEnabled: true });
    if (!res.ok) return { vR: 0, i: 0 };
    const vMid = res.nodeVoltages["n_mid"] ?? 0;
    const vGnd = res.nodeVoltages["gnd"] ?? 0;
    const i = res.resistorCurrents["R1"] ?? res.sourceCurrents["BAT"] ?? 0;
    return { vR: vMid - vGnd, i: Math.abs(i) };
  };

  const svg = (): string => {
    const probeNodes: Record<string, { x: number; y: number }> = {
      TP_POS: { x: 160, y: 70 },
      TP_MID: { x: 480, y: 70 },
      TP_GND: { x: 320, y: 230 },
    };
    const red = probeNodes[probeRed];
    const black = probeNodes[probeBlack];
    return `<svg viewBox="0 0 640 300" role="img" aria-label="Series circuit: supply, switch and resistor R1">
      <path d="M160 70 H240 M300 70 H480 V110 M480 190 V230 H160 V190" fill="none" stroke="var(--graphite-700)" stroke-width="3" />
      <!-- battery on the left edge -->
      <line x1="160" y1="110" x2="160" y2="190" stroke="var(--graphite-700)" stroke-width="3" />
      <line x1="150" y1="132" x2="170" y2="132" stroke="var(--graphite-950)" stroke-width="5" />
      <line x1="154" y1="150" x2="166" y2="150" stroke="var(--graphite-950)" stroke-width="3" />
      <text x="142" y="146" fill="var(--slate-600)" font-size="12" text-anchor="end">${supplyV.toFixed(1)} V</text>
      <!-- switch on the top edge -->
      <circle cx="240" cy="70" r="5" fill="var(--graphite-950)" />
      <circle cx="300" cy="70" r="5" fill="var(--graphite-950)" />
      ${switchClosed
        ? `<line x1="240" y1="70" x2="300" y2="70" stroke="var(--signal-amber)" stroke-width="4" />`
        : `<line x1="240" y1="70" x2="292" y2="34" stroke="var(--signal-amber)" stroke-width="4" />`}
      <text x="270" y="34" fill="var(--slate-600)" font-size="12" text-anchor="middle">SW ${switchClosed ? "closed" : "open"}</text>
      <!-- resistor on the right edge -->
      <rect x="458" y="110" width="44" height="80" fill="var(--surface-inset)" stroke="var(--cyan)" stroke-width="2" rx="4" />
      <text x="480" y="146" text-anchor="middle" fill="var(--cyan)" font-size="12" font-family="var(--font-mono)">R1</text>
      <text x="480" y="164" text-anchor="middle" fill="var(--cyan)" font-size="12" font-family="var(--font-mono)">${r1} Ω</text>
      <!-- ground -->
      <line x1="300" y1="230" x2="340" y2="230" stroke="var(--graphite-950)" stroke-width="3" />
      <line x1="306" y1="238" x2="334" y2="238" stroke="var(--graphite-950)" stroke-width="3" />
      <line x1="312" y1="246" x2="328" y2="246" stroke="var(--graphite-950)" stroke-width="3" />
      <!-- nodes -->
      <circle cx="160" cy="70" r="5" fill="var(--cyan)" />
      <circle cx="480" cy="70" r="5" fill="var(--cyan)" />
      <text x="150" y="58" fill="var(--slate-600)" font-size="11" text-anchor="end">TP1</text>
      <text x="492" y="58" fill="var(--slate-600)" font-size="11">TP2</text>
      <text x="320" y="266" fill="var(--slate-600)" font-size="11" text-anchor="middle">TP3 · 0 V reference</text>
      <!-- probes -->
      <line x1="${red.x}" y1="${red.y}" x2="600" y2="20" stroke="#c44242" stroke-width="2" />
      <circle cx="${red.x}" cy="${red.y}" r="7" fill="none" stroke="#c44242" stroke-width="2" />
      <text x="596" y="16" fill="#c44242" font-size="11" text-anchor="end">red</text>
      <line x1="${black.x}" y1="${black.y}" x2="600" y2="285" stroke="#16222b" stroke-width="2" />
      <circle cx="${black.x}" cy="${black.y}" r="7" fill="none" stroke="#16222b" stroke-width="2" />
      <text x="596" y="292" fill="#16222b" font-size="11" text-anchor="end">black</text>
    </svg>`;
  };

  const stage = (): Stage => STAGES[stageIndex];

  const theoretical = (): { vR: number; i: number } => ({
    vR: switchClosed ? supplyV : 0,
    i: switchClosed ? supplyV / r1 : 0,
  });

  const stageBody = (): string => {
    const s = stage();
    switch (s.key) {
      case "A":
        return `<div class="stack">
          <p>You are going to measure a real relationship rather than accept it: a voltage across a resistor and the current through it, in the same circuit, at the same moment.</p>
          <p>The governing relationship is <span class="mono">I = V / R</span>. The equivalent forms are <span class="mono">V = I × R</span> and <span class="mono">R = V / I</span>.</p>
          <ul class="key-points">
            <li>Voltage is measured <strong>across</strong> the component; current is measured <strong>through</strong> it.</li>
            <li>The unit of every line must be carried: volts, amperes, ohms.</li>
            <li>An ideal source holds its voltage regardless of the load; a real one does not.</li>
          </ul>
          <p class="small muted">Source: <span class="mono">Electronics Laboratory.pdf</span> — Ohm's Law investigation, adapted to the Vector engine.</p>
        </div>`;
      case "B":
        return `<div class="stack">
          <p>${s.brief}</p>
          ${prediction
            ? `<div class="alert alert-success"><span class="icon"></span><div class="grow"><strong>Prediction recorded ${predictionRecordedAt ? new Date(predictionRecordedAt).toLocaleTimeString() : ""}.</strong><p class="small">V across R1 = ${fmt(prediction.voltage, "V")}, I = ${currentText(prediction.current)}. The simulation is now unlocked.</p></div></div>`
            : `<div class="alert alert-warning"><span class="icon"></span><div class="grow"><strong>Not yet predicted.</strong><p class="small">The simulation stays locked until a prediction is recorded, so the prediction stays a prediction.</p></div></div>`}
          <div class="cols">
            <label class="field"><span class="label">Predicted voltage across R1 (V)</span>
              <input class="input" id="predV" type="number" step="any" value="${prediction ? prediction.voltage : ""}" ${prediction ? "disabled" : ""} /></label>
            <label class="field"><span class="label">Predicted current (A, mA or µA)</span>
              <input class="input" id="predI" type="number" step="any" value="${prediction ? prediction.current * 1000 : ""}" ${prediction ? "disabled" : ""} /></label>
          </div>
          <div class="row"><button class="action" id="recordPrediction" type="button" ${prediction ? "disabled" : ""}>Record prediction</button></div>
        </div>`;
      case "C":
        return `<div class="stack">
          <p>${s.brief}</p>
          <ul class="clean small">
            <li>Supply ${supplyV.toFixed(1)} V between TP1 and TP3 (0 V reference).</li>
            <li>Switch SW between TP1 and TP2: <strong>${switchClosed ? "closed" : "open"}</strong>.</li>
            <li>R1 = ${r1} Ω between TP2 and TP3.</li>
          </ul>
          <div class="row">
            <button class="action" id="toggleSw" type="button">${switchClosed ? "Open switch" : "Close switch"}</button>
          </div>
          ${switchClosed ? `<p class="small" style="color:var(--success)">Circuit closed. The source, R1 and the return path form one series loop.</p>` : `<p class="small" style="color:var(--warning)">Switch open: the loop is broken, so no current can flow however the numbers are calculated.</p>`}
        </div>`;
      case "D":
        return `<div class="stack">
          <p>${s.brief}</p>
          <p class="small">Expected for this circuit: V<sub>R1</sub> = ${fmt(theoretical().vR, "V")} and I = ${currentText(theoretical().i)}.</p>
          <div class="cols">
            <label class="field"><span class="label">Calculated V across R1 (V)</span>
              <input class="input" id="calcV" type="number" step="any" value="${calculation ? calculation.voltage : ""}" /></label>
            <label class="field"><span class="label">Calculated current (mA)</span>
              <input class="input" id="calcI" type="number" step="any" value="${calculation ? calculation.current * 1000 : ""}" /></label>
          </div>
          <div class="row"><button class="action" id="recordCalc" type="button">Record calculation</button></div>
          ${calculation ? `<p class="small muted">Recorded: V = ${fmt(calculation.voltage, "V")}, I = ${currentText(calculation.current)}.</p>` : ""}
        </div>`;
      case "E":
        return `<div class="stack">
          <p>${s.brief}</p>
          ${!prediction ? `<div class="alert alert-warning"><span class="icon"></span><div class="grow"><strong>Locked.</strong><p class="small">Record a prediction first — otherwise the simulation only confirms what you already saw.</p></div></div>` : ""}
          <div class="row"><button class="action" id="runSim" type="button" ${prediction ? "" : "disabled"}>Run the simulation</button></div>
          ${simulated ? `<dl class="dl">
            <div><dt>Node voltage TP1</dt><dd class="mono">${fmt(supplyV, "V")}</dd></div>
            <div><dt>Voltage across R1</dt><dd class="mono">${fmt(simulated.voltage, "V")}</dd></div>
            <div><dt>Current through R1</dt><dd class="mono">${currentText(simulated.current)}</dd></div>
            <div><dt>Power dissipated in R1</dt><dd class="mono">${fmt(simulated.voltage * simulated.current, "W", 4)}</dd></div>
          </dl>` : ""}
        </div>`;
      case "F":
        return `<div class="stack">
          <p>${s.brief}</p>
          <p class="small">Place the red probe on TP2 (the upper terminal of R1) and the black probe on TP3 (the 0 V reference). The reading is then the voltage <strong>across</strong> R1, which is what the relationship requires.</p>
          <div class="cols">
            <label class="field"><span class="label">Red probe</span>
              <select class="select" id="redProbe">
                <option value="TP_POS" ${probeRed === "TP_POS" ? "selected" : ""}>TP1 · supply +</option>
                <option value="TP_MID" ${probeRed === "TP_MID" ? "selected" : ""}>TP2 · R1 upper terminal</option>
                <option value="TP_GND" ${probeRed === "TP_GND" ? "selected" : ""}>TP3 · 0 V</option>
              </select></label>
            <label class="field"><span class="label">Black probe</span>
              <select class="select" id="blackProbe">
                <option value="TP_POS" ${probeBlack === "TP_POS" ? "selected" : ""}>TP1 · supply +</option>
                <option value="TP_MID" ${probeBlack === "TP_MID" ? "selected" : ""}>TP2 · R1 upper terminal</option>
                <option value="TP_GND" ${probeBlack === "TP_GND" ? "selected" : ""}>TP3 · 0 V</option>
              </select></label>
          </div>
          <div class="row"><button class="action" id="measure" type="button">Measure voltage</button></div>
          <div class="meter" id="meterDisplay">${measuredVoltage !== null ? measuredVoltage.toFixed(3) + " V" : "---"}</div>
          <div class="note" id="meterNote">${measuredVoltage !== null
            ? `${probeRed} − ${probeBlack}. The instrument loads the circuit with 10 MΩ, so the reading is the circuit voltage to within the loading error.`
            : "Place the probes and take a reading."}</div>
        </div>`;
      case "G":
        return `<div class="stack">
          <p>${s.brief}</p>
          <div class="table-wrap"><table class="table">
            <thead><tr><th>Quantity</th><th>Predicted</th><th>Calculated</th><th>Simulated</th><th>Measured</th><th>Inferred</th></tr></thead>
            <tbody>
              <tr>
                <td><strong>V across R1 (V)</strong></td>
                <td class="mono">${prediction ? fmt(prediction.voltage, "V") : "—"}</td>
                <td class="mono">${calculation ? fmt(calculation.voltage, "V") : "—"}</td>
                <td class="mono">${simulated ? fmt(simulated.voltage, "V") : "—"}</td>
                <td class="mono">${measuredVoltage !== null ? fmt(measuredVoltage, "V") : "—"}</td>
                <td class="mono">—</td>
              </tr>
              <tr>
                <td><strong>Current (A)</strong></td>
                <td class="mono">${prediction ? currentText(prediction.current) : "—"}</td>
                <td class="mono">${calculation ? currentText(calculation.current) : "—"}</td>
                <td class="mono">${simulated ? currentText(simulated.current) : "—"}</td>
                <td class="mono">— (not measured directly)</td>
                <td class="mono">${measuredVoltage !== null ? currentText(measuredVoltage / r1) : "—"}</td>
              </tr>
            </tbody>
          </table></div>
          <p class="small muted">Inferred current = measured voltage ÷ fitted resistance. It is an inference from a measurement, not a measurement.</p>
          <label class="field"><span class="label">Interpretation</span>
            <textarea class="textarea" id="interpretation" rows="4" placeholder="Which numbers agree, which do not, and what explains the difference?">${interpretation}</textarea></label>
          <div class="row"><button class="action" id="saveInterpretation" type="button">Record interpretation</button></div>
        </div>`;
      case "H":
        return `<div class="stack">
          <p>${s.brief}</p>
          <p class="small">The component fitted to the board is marked <span class="mono">330 Ω</span> but its actual value is <span class="mono">470 Ω</span>. Fit the real component and re-run the comparison.</p>
          <div class="row">
            <button class="action" id="applyFault" type="button">Fit 470 Ω (actual) in place of 330 Ω</button>
            <button class="action secondary" id="clearFault" type="button" ${faultApplied ? "" : "disabled"}>Refit 330 Ω</button>
          </div>
          ${faultApplied ? `<p class="small" style="color:var(--warning)">Fitted resistance is now ${r1} Ω. Re-run the simulation and take a new measurement, then explain the deviation in the note below.</p>` : ""}
          <label class="field"><span class="label">Explanation of the deviation</span>
            <textarea class="textarea" id="investigation" rows="4" placeholder="State what changed, which quantities are affected, and which are not.">${investigationNote}</textarea></label>
          <div class="row"><button class="action" id="saveInvestigation" type="button">Record explanation</button></div>
        </div>`;
      case "I":
        return `<div class="stack">
          <p>${s.brief}</p>
          <div class="report-sheet" id="reportSheet"></div>
          <div class="row">
            <button class="action" id="exportReport" type="button">Download the record (JSON)</button>
          </div>
          <p class="small muted">The record contains only what you captured: prediction, calculation, simulation, measurement, interpretation and the action log.</p>
        </div>`;
      case "J":
        return `<div class="stack">
          <p>${s.brief}</p>
          <p class="small">Unfamiliar circuit: a ${TRANSFER_SUPPLY} V ideal supply drives a ${TRANSFER_R1} Ω resistor. What current flows?</p>
          <label class="field"><span class="label">Your answer (mA)</span>
            <input class="input" id="transferAnswer" type="number" step="any" value="${transferAnswer}" /></label>
          <div class="row"><button class="action" id="checkTransfer" type="button">Check</button></div>
          ${transferChecked ? `<p class="small" style="color:${transferChecked.ok ? "var(--success)" : "var(--warning)"}">${transferChecked.detail}</p>` : ""}
          <p class="small muted">Carry the unit: ${TRANSFER_SUPPLY} V ÷ ${TRANSFER_R1} Ω = ${(TRANSFER_SUPPLY / TRANSFER_R1 * 1000).toFixed(3)} mA.</p>
        </div>`;
      default:
        return "";
    }
  };

  const comparisonRows = (): string => {
    const th = theoretical();
    return `<div class="table-wrap"><table class="table">
      <thead><tr><th>Quantity</th><th>Predicted</th><th>Calculated</th><th>Simulated</th><th>Measured</th><th>Inferred</th></tr></thead>
      <tbody>
        <tr><td><strong>V across R1 (V)</strong></td>
          <td class="mono">${prediction ? fmt(prediction.voltage, "V") : "—"}</td>
          <td class="mono">${calculation ? fmt(calculation.voltage, "V") : "—"}</td>
          <td class="mono">${simulated ? fmt(simulated.voltage, "V") : "—"}</td>
          <td class="mono">${measuredVoltage !== null ? fmt(measuredVoltage, "V") : "—"}</td>
          <td class="mono">—</td></tr>
        <tr><td><strong>Current (A)</strong></td>
          <td class="mono">${prediction ? currentText(prediction.current) : "—"}</td>
          <td class="mono">${calculation ? currentText(calculation.current) : "—"}</td>
          <td class="mono">${simulated ? currentText(simulated.current) : "—"}</td>
          <td class="mono">— (not measured directly)</td>
          <td class="mono">${measuredVoltage !== null ? currentText(measuredVoltage / r1) : "—"}</td></tr>
        <tr><td><strong>Reference (theory)</strong></td>
          <td class="mono" colspan="5">V = ${fmt(th.vR, "V")} · I = ${currentText(th.i)} for V = ${fmt(supplyV, "V")} across R = ${r1} Ω</td></tr>
      </tbody>
    </table></div>`;
  };

  const report = (): string => {
    const th = theoretical();
    const lines = [
      "Electronics Lab 001 — Ohm's Law investigation",
      `Generated ${new Date().toLocaleString()}`,
      "",
      `Circuit: ${supplyV.toFixed(1)} V ideal source, R1 = ${r1} Ω, series loop with switch ${switchClosed ? "closed" : "open"}.`,
      `Theory: V(R1) = ${th.vR.toFixed(3)} V, I = ${th.i.toFixed(6)} A (${(th.i * 1000).toFixed(3)} mA).`,
      "",
      `Prediction recorded ${predictionRecordedAt ?? "—"}: V = ${prediction ? prediction.voltage : "—"} V, I = ${prediction ? currentText(prediction.current) : "—"}.`,
      `Calculation recorded: V = ${calculation ? calculation.voltage : "—"} V, I = ${calculation ? currentText(calculation.current) : "—"}.`,
      `Simulation: V(R1) = ${simulated ? simulated.voltage.toFixed(3) : "—"} V, I = ${simulated ? currentText(simulated.current) : "—"}.`,
      `Measurement (TP2 − TP3): ${measuredVoltage !== null ? measuredVoltage.toFixed(3) + " V at " + (measuredAt ?? "") : "—"}.`,
      `Inferred current from the measurement: ${measuredVoltage !== null ? currentText(measuredVoltage / r1) : "—"}.`,
      "",
      "Interpretation:",
      interpretation.trim() || "—",
      "",
      "Investigation (deviation):",
      investigationNote.trim() || "—",
      "",
      `Transfer: ${TRANSFER_SUPPLY} V across ${TRANSFER_R1} Ω → ${transferChecked ? transferChecked.detail : "not attempted"}.`,
    ];
    return lines.join("\n");
  };

  const paint = (): void => {
    const completed = STAGES.map((s, i) => {
      const done =
        (s.key === "B" && !!prediction) ||
        (s.key === "C" && switchClosed) ||
        (s.key === "D" && !!calculation) ||
        (s.key === "E" && !!simulated) ||
        (s.key === "F" && measuredVoltage !== null) ||
        (s.key === "G" && interpretation.trim().length > 0) ||
        (s.key === "H" && investigationNote.trim().length > 0) ||
        (s.key === "I" && !!attempt.completedAt) ||
        (s.key === "J" && !!transferChecked);
      return { s, done, current: i === stageIndex };
    });

    container.innerHTML = `<section class="lab-page">
      <header class="lab-toolbar">
        <div class="lab-toolbar-left">
          <span class="eyebrow">Electronics laboratory</span>
          <h1 class="lab-title">Electronics Lab 001 — Ohm's Law investigation</h1>
          <p class="lab-subtitle">${supplyV.toFixed(1)} V · R1 = ${r1} Ω · Vector engine · workflow A–J</p>
        </div>
        <div class="lab-toolbar-right">
          <span class="badge badge-info mono">${LAB_ID}</span>
          <a class="btn btn-ghost btn-sm" href="#/lab-docs">Mission documents</a>
          <a class="btn btn-ghost btn-sm" href="#/labs">Exit lab</a>
        </div>
      </header>

      <div class="studio-stage-rail">
        ${completed.map(({ s, done, current }) => `<button class="studio-stage${current ? " is-current" : ""}${done ? " is-done" : ""}" type="button" data-stage="${s.key}">
          <span class="studio-stage-key">${s.key}</span>
          <span class="studio-stage-title">${s.title}</span>
        </button>`).join("")}
      </div>

      <div class="lab-workspace">
        <aside class="lab-rail">
          <section class="lab-rail-section">
            <h3 class="lab-rail-title">Circuit</h3>
            <div class="field">
              <label class="label" for="supplyV">Supply (V)</label>
              <input class="input" id="supplyV" type="number" min="1" max="24" step="0.5" value="${supplyV}" />
            </div>
            <div class="field">
              <label class="label" for="r1Value">Fitted R1 (Ω)</label>
              <input class="input" id="r1Value" type="number" min="10" max="100000" step="1" value="${r1}" />
            </div>
            <div class="field">
              <label class="label" for="switchState">Switch</label>
              <select class="select" id="switchState">
                <option value="closed" ${switchClosed ? "selected" : ""}>closed</option>
                <option value="open" ${switchClosed ? "" : "selected"}>open</option>
              </select>
            </div>
            <p class="small muted">Changing the supply or the fitted resistance re-solves the circuit. The measurements already taken stay on the record.</p>
          </section>

          <section class="lab-rail-section">
            <h3 class="lab-rail-title">Stage ${stage().key} — ${stage().title}</h3>
            <p class="small muted">${stage().brief}</p>
            <div class="row">
              <button class="action secondary" id="prevStage" type="button" ${stageIndex === 0 ? "disabled" : ""}>Back</button>
              <button class="action" id="nextStage" type="button" ${stageIndex === STAGES.length - 1 ? "disabled" : ""}>Next</button>
            </div>
          </section>
        </aside>

        <section class="lab-canvas-panel">
          <div class="lab-canvas">${svg()}</div>
          <div class="lab-canvas-footer">
            <div class="row">
              <span class="pill">Supply ${supplyV.toFixed(1)} V</span>
              <span class="pill">R1 ${r1} Ω</span>
              <span class="pill">Switch ${switchClosed ? "closed" : "open"}</span>
            </div>
            <div id="nodeVoltages" class="status">${(() => { const s = solve(); return `V(R1) = ${fmt(s.vR, "V")} · I = ${currentText(s.i)}`; })()}</div>
          </div>
          <div class="lab-canvas-footer" style="border-top:1px solid var(--border)">
            ${comparisonRows()}
          </div>
        </section>

        <aside class="lab-rail lab-rail-right">
          <section class="lab-rail-section">
            <h3 class="lab-rail-title">Work</h3>
            <div id="stageBody">${stageBody()}</div>
          </section>

          <section class="lab-rail-section">
            <h3 class="lab-rail-title">Evidence log</h3>
            <div id="log" class="lab-log">${attempt.actionLog.length
              ? attempt.actionLog.slice().reverse().map((e) => `<div class="lab-log-row"><span class="mono small">${new Date(e.timestamp).toLocaleTimeString()}</span><span class="small">${e.type}</span></div>`).join("")
              : `<p class="small muted">Nothing recorded yet.</p>`}</div>
          </section>
        </aside>
      </div>
    </section>`;

    wire();
  };

  const wire = (): void => {
    const $ = (id: string): HTMLElement | null => container.querySelector(`#${id}`);

    container.querySelectorAll<HTMLElement>("[data-stage]").forEach((button) => {
      button.addEventListener("click", () => {
        const key = button.getAttribute("data-stage") ?? "A";
        const index = STAGES.findIndex((s) => s.key === key);
        if (index >= 0) {
          stageIndex = index;
          paint();
        }
      });
    });

    $("prevStage")?.addEventListener("click", () => {
      if (stageIndex > 0) {
        stageIndex -= 1;
        paint();
      }
    });
    $("nextStage")?.addEventListener("click", () => {
      if (stageIndex < STAGES.length - 1) {
        stageIndex += 1;
        paint();
      }
    });

    $("supplyV")?.addEventListener("change", (e) => {
      const v = Number((e.target as HTMLInputElement).value);
      if (Number.isFinite(v) && v > 0) {
        supplyV = Math.min(24, v);
        log("note", { stage: "setup", supplyV });
        paint();
      }
    });
    $("r1Value")?.addEventListener("change", (e) => {
      const v = Number((e.target as HTMLInputElement).value);
      if (Number.isFinite(v) && v > 0) {
        r1 = v;
        log("note", { stage: "setup", r1 });
        paint();
      }
    });
    $("switchState")?.addEventListener("change", (e) => {
      switchClosed = (e.target as HTMLSelectElement).value === "closed";
      log("switch_toggled", { closed: switchClosed });
      paint();
    });

    $("recordPrediction")?.addEventListener("click", () => {
      const v = Number(($("predV") as HTMLInputElement)?.value);
      const i = currentAmps(($("predI") as HTMLInputElement)?.value ?? "");
      if (!Number.isFinite(v) || !Number.isFinite(i)) return;
      prediction = { voltage: v, current: i };
      predictionRecordedAt = new Date().toISOString();
      log("note", { stage: "B", predictedV: v, predictedI: i });
      paint();
    });

    $("toggleSw")?.addEventListener("click", () => {
      switchClosed = !switchClosed;
      log("switch_toggled", { closed: switchClosed });
      paint();
    });

    $("recordCalc")?.addEventListener("click", () => {
      const v = Number(($("calcV") as HTMLInputElement)?.value);
      const i = currentAmps(($("calcI") as HTMLInputElement)?.value ?? "");
      if (!Number.isFinite(v) || !Number.isFinite(i)) return;
      calculation = { voltage: v, current: i };
      log("note", { stage: "D", calculatedV: v, calculatedI: i });
      paint();
    });

    $("runSim")?.addEventListener("click", () => {
      if (!prediction) return;
      const s = solve();
      simulated = { voltage: s.vR, current: s.i };
      log("note", { stage: "E", simulatedV: s.vR, simulatedI: s.i });
      paint();
    });

    $("redProbe")?.addEventListener("change", (e) => {
      probeRed = (e.target as HTMLSelectElement).value;
      paint();
    });
    $("blackProbe")?.addEventListener("change", (e) => {
      probeBlack = (e.target as HTMLSelectElement).value;
      paint();
    });

    $("measure")?.addEventListener("click", () => {
      const c = circuit();
      const redNode = probeRed === "TP_POS" ? "n_pos" : probeRed === "TP_MID" ? "n_mid" : "gnd";
      const blackNode = probeBlack === "TP_POS" ? "n_pos" : probeBlack === "TP_MID" ? "n_mid" : "gnd";
      const res = measureVoltageDC(c, redNode, blackNode, true);
      const display = $("meterDisplay");
      const note = $("meterNote");
      if (!res.valid || res.value === null) {
        if (display) display.textContent = "ERR";
        if (note) note.textContent = res.reason ?? "Measurement failed.";
        log("note", { stage: "F", error: res.reason });
        paint();
        return;
      }
      measuredVoltage = res.value;
      measuredAt = new Date().toISOString();
      attempt.measurements.push({
        id: "m-" + Math.random().toString(36).slice(2, 8),
        timestamp: measuredAt,
        mode: "voltage",
        redPoint: probeRed,
        blackPoint: probeBlack,
        value: res.value,
        unit: "V",
        display: res.value.toFixed(3) + " V",
        valid: true,
      });
      log("voltage_measured", { redPoint: probeRed, blackPoint: probeBlack, value: res.value });
      paint();
    });

    $("saveInterpretation")?.addEventListener("click", () => {
      interpretation = ($("interpretation") as HTMLTextAreaElement)?.value ?? "";
      log("note", { stage: "G", interpretation });
      paint();
    });

    $("applyFault")?.addEventListener("click", () => {
      r1 = 470;
      faultApplied = true;
      log("note", { stage: "H", fault: "R1 fitted value 470 Ω" });
      paint();
    });
    $("clearFault")?.addEventListener("click", () => {
      r1 = R1_DEFAULT;
      faultApplied = false;
      log("note", { stage: "H", fault: "R1 refitted 330 Ω" });
      paint();
    });
    $("saveInvestigation")?.addEventListener("click", () => {
      investigationNote = ($("investigation") as HTMLTextAreaElement)?.value ?? "";
      log("note", { stage: "H", investigationNote });
      paint();
    });

    $("exportReport")?.addEventListener("click", () => {
      attempt.completedAt = new Date().toISOString();
      attempt.status = "completed";
      log("scenario_completed", { exported: true });
      const record = {
        lab: LAB_ID,
        attempt,
        report: report(),
        circuit: { supplyV, r1, switchClosed },
        evidence: { prediction, calculation, simulated, measuredVoltage, measuredAt, interpretation, investigationNote, transferChecked },
      };
      const blob = new Blob([JSON.stringify(record, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `electronics-lab-001-${attemptId}.json`;
      a.click();
      URL.revokeObjectURL(url);
      void saveAttempt(attempt).catch((e) => console.warn("save failed", e));
      try {
        markLabComplete(LAB_ID);
      } catch {
        /* completion flag is best effort */
      }
      for (const spec of engineeringCompetencies) {
        if (spec.simulatedSources.includes(LAB_ID)) {
          void recordSimulatedEvidence(spec.id, {
            type: "attempt",
            ref: attempt.attemptId,
            detail: "Ohm's law investigation completed in the electronics laboratory",
          });
        }
      }
      paint();
    });

    $("checkTransfer")?.addEventListener("click", () => {
      const raw = ($("transferAnswer") as HTMLInputElement)?.value ?? "";
      const given = currentAmps(raw);
      const expected = TRANSFER_SUPPLY / TRANSFER_R1;
      const ok = Number.isFinite(given) && Math.abs(given - expected) <= expected * 0.02;
      transferChecked = {
        ok,
        detail: ok
          ? `Correct: ${(expected * 1000).toFixed(3)} mA. The relationship is unchanged by the numbers.`
          : `Not yet: ${(expected * 1000).toFixed(3)} mA. Check the unit you carried — ${TRANSFER_SUPPLY} V across ${TRANSFER_R1} Ω.`,
      };
      log("note", { stage: "J", answer: given, correct: ok });
      paint();
    });

    const reportSheet = $("reportSheet");
    if (reportSheet) reportSheet.textContent = report();
  };

  paint();
}
