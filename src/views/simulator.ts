// No-kit simulator view (#/simulator).
//
// For the learner with a phone and no equipment: the same Jobs 1-3 and
// fault-find core, on a virtual practice rig, offline. Landscape-first:
// instructions stay beside the rig while doing it, so nobody toggles
// away to read. Portrait stacks and still works; a rotate hint is
// offered, never a hard block.
//
// Honesty: simulator completion = ready for supervised practice. It is
// recorded apart from job-pack progress and never unlocks or claims an
// assessor rig pass.

import {
  BENCHES,
  FAULTS,
  PRACTICE_ASSUMPTIONS,
  RIG,
  SIMULATOR_CLAIM,
  benchById,
  benchProgress,
  chargeResult,
  faultById,
  faultRigNodes,
  lampCircuit,
  loadSimulatorProgress,
  meterAmpsAcrossBattery,
  meterAmpsInSeries,
  meterOhms,
  meterVolts,
  panelState,
  restedVoltage,
  round2,
  saveSimulatorProgress,
  simulatorSummary,
  socAfter,
  socBand,
  type Bench,
  type BenchId,
  type ControllerType,
  type FaultId,
  type MeterMode,
  type MeterReading,
  type SimulatorProgress,
} from "../simulator/rig";
import { prototypeWarning } from "./jobs";
import { renderFreeLab } from "./lab";

function esc(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

interface ReadingLogEntry {
  label: string;
  display: string;
  explanation: string;
}

interface BenchState {
  benchId: BenchId;
  theoryAnswers: Record<string, number>;
  theoryChecked: boolean;
  stop: string | null;
  meterMode: MeterMode;
  redProbe: string;
  blackProbe: string;
  lastReading: MeterReading | null;
  log: ReadingLogEntry[];
  tasks: Record<string, boolean>;
  // bench 1
  loadOn: boolean;
  fuseIsolated: boolean;
  bandChoice: string;
  // bench 2
  batteryConnected: boolean;
  fuseRating: string;
  switchFitted: boolean;
  lampPolarityOk: boolean;
  returnConnected: boolean;
  switchOn: boolean;
  provedUnpowered: boolean;
  // bench 3
  controller: ControllerType;
  sun: number;
  soc: number;
  connected: string[];
  panelPolarityOk: boolean;
  batteryPolarityOk: boolean;
  matchChoice: string;
  minutesCharged: number;
  // bench 4
  faultId: FaultId;
  probedPoints: string[];
  diagnosis: string;
  repair: string;
  repaired: boolean;
  feedback: string;
}

function freshState(benchId: BenchId, progress: SimulatorProgress): BenchState {
  const solved = progress.faultsSolved;
  const nextFault = FAULTS.find((f) => !solved.includes(f.id)) ?? FAULTS[0];
  return {
    benchId,
    theoryAnswers: {},
    theoryChecked: false,
    stop: null,
    meterMode: "volts",
    redProbe: "battery-plus",
    blackProbe: "battery-minus",
    lastReading: null,
    log: [],
    tasks: {},
    loadOn: false,
    fuseIsolated: false,
    bandChoice: "",
    batteryConnected: false,
    fuseRating: "none",
    switchFitted: false,
    lampPolarityOk: true,
    returnConnected: false,
    switchOn: false,
    provedUnpowered: false,
    controller: "pwm",
    sun: 0.8,
    soc: benchId === "meter-battery" ? 70 : 60,
    connected: [],
    panelPolarityOk: true,
    batteryPolarityOk: true,
    matchChoice: "",
    minutesCharged: 0,
    faultId: nextFault.id,
    probedPoints: [],
    diagnosis: "",
    repair: "",
    repaired: false,
    feedback: "",
  };
}

let state: BenchState | null = null;

const PROBE_LABELS: Record<string, string> = {
  "battery-plus": "B-01 +",
  "battery-minus": "B-01 −",
  "fuse-a": "F1 battery side",
  "fuse-b": "F1 load side",
  "lamp-a": "L1 + terminal",
  "lamp-b": "L1 − terminal",
  battery: "B-01 terminals",
  "fuse-load-side": "F1 load side to B-01 −",
  lamp: "L1 terminals",
  panel: "P-01 at C-01 PV terminals",
  "controller-battery": "C-01 battery terminals",
};

function lanesHtml(progress: SimulatorProgress): string {
  const summary = simulatorSummary(progress);
  return `
  <section class="sim-lanes" aria-labelledby="sim-lanes-title">
    <h2 id="sim-lanes-title">No equipment? Start here.</h2>
    <p>Most learners do not own a practice rig. VECTOR has three lanes — the simulator gets you ready, real kit proves you.</p>
    <div class="sim-lane-grid">
      <article class="sim-lane is-current">
        <h3>1 · No kit — simulator</h3>
        <p>Phone only, works offline. Wire, probe and fault-find on a virtual rig. Finish = <strong>ready for supervised practice</strong>.</p>
        <p class="sim-lane-state">${summary.completedBenches} of ${summary.totalBenches} benches complete</p>
      </article>
      <article class="sim-lane">
        <h3>2 · Shared kit — sign-off</h3>
        <p>One rig at a centre, school or solar shop. Group practicals and assessor sign-off happen here, on real equipment.</p>
        <p class="sim-lane-state">All course job checklists and evidence</p>
      </article>
      <article class="sim-lane">
        <h3>3 · Own kit</h3>
        <p>Same jobs, self-paced, with your own evidence recorded for an assessor.</p>
        <p class="sim-lane-state">Never unsupervised home work from a prototype</p>
      </article>
    </div>
    <p class="sim-claim" data-sim-claim>${esc(SIMULATOR_CLAIM)}</p>
  </section>`;
}

function benchPickerHtml(progress: SimulatorProgress, activeId: BenchId | null): string {
  return `
  <nav class="sim-picker" aria-label="Simulator benches">
    <a class="sim-picker-item sim-picker-free" href="#/simulator?bench=free-lab">
      <span class="sim-picker-job">Full lab · connect on your own</span>
      <strong>Free-connect bench</strong>
      <span class="sim-picker-state">Place every wire yourself — solar, pump + tank, house practice board, motor starter. Wrong wiring has real consequences.</span>
    </a>
    ${BENCHES.map((bench) => {
      const p = benchProgress(progress, bench.id);
      return `<a class="sim-picker-item${bench.id === activeId ? " is-active" : ""}" href="#/simulator?bench=${bench.id}">
        <span class="sim-picker-job">${esc(bench.jobLabel)}</span>
        <strong>${esc(bench.title)}</strong>
        <span class="sim-picker-state">${p.completed ? "✓ Complete — ready for supervised practice" : p.theoryPassed ? "In progress" : "Theory first, then rig"}</span>
      </a>`;
    }).join("")}
  </nav>`;
}

function theoryHtml(bench: Bench, progress: SimulatorProgress): string {
  const p = benchProgress(progress, bench.id);
  if (p.theoryPassed && p.safetyConfirmed) return "";
  const s = state!;
  const questions = bench.theory
    .map((q, qi) => {
      const chosen = s.theoryAnswers[q.id];
      const showWhy = s.theoryChecked && chosen !== undefined;
      return `
      <fieldset class="sim-question">
        <legend>${qi + 1}. ${esc(q.question)}</legend>
        ${q.options
          .map(
            (option, oi) => `
          <label class="sim-option${showWhy && oi === q.correctIndex ? " is-correct" : ""}${showWhy && chosen === oi && oi !== q.correctIndex ? " is-wrong" : ""}">
            <input type="radio" name="${q.id}" value="${oi}" data-theory="${q.id}" ${chosen === oi ? "checked" : ""} />
            <span>${esc(option)}</span>
          </label>`,
          )
          .join("")}
        ${showWhy ? `<p class="sim-why">${esc(q.why)}</p>` : ""}
      </fieldset>`;
    })
    .join("");
  return `
  <section class="sim-gate" aria-labelledby="sim-gate-title">
    <h2 id="sim-gate-title">Understand first — theory before touch</h2>
    <p>Answer from the job, not from memory of a course. The rig unlocks when every answer is right and the safety gate is confirmed.</p>
    ${questions}
    <label class="sim-option sim-safety">
      <input type="checkbox" data-safety ${p.safetyConfirmed ? "checked" : ""} />
      <span><strong>Safety gate:</strong> ${esc(bench.safetyGate)}</span>
    </label>
    <button type="button" class="btn btn-block" data-action="check-theory">Check answers and unlock the rig</button>
    ${s.feedback ? `<p class="sim-feedback" role="status">${esc(s.feedback)}</p>` : ""}
  </section>`;
}

function meterHtml(points: string[]): string {
  const s = state!;
  const modes: Array<[MeterMode, string]> = [
    ["volts", "V ⎓ volts"],
    ["amps", "A ⎓ amps"],
    ["ohms", "Ω ohms"],
    ["continuity", "•))) continuity"],
    ["off", "OFF"],
  ];
  const reading = s.lastReading;
  return `
  <section class="sim-meter" aria-label="Virtual multimeter">
    <div class="sim-meter-display" data-meter-display aria-live="polite">
      <span class="sim-meter-value">${reading ? esc(reading.display) : "— — —"}</span>
      <span class="sim-meter-mode">${esc(s.meterMode === "off" ? "OFF" : s.meterMode)}</span>
    </div>
    ${reading ? `<p class="sim-meter-why">${esc(reading.explanation)}</p>` : `<p class="sim-meter-why">Choose a mode, place both probes, then measure. Check the mode before you probe — every time.</p>`}
    <div class="sim-meter-modes" role="group" aria-label="Meter mode">
      ${modes
        .map(
          ([mode, label]) =>
            `<button type="button" class="sim-chip-btn${s.meterMode === mode ? " is-active" : ""}" data-action="meter-mode" data-mode="${mode}" aria-pressed="${s.meterMode === mode}">${label}</button>`,
        )
        .join("")}
    </div>
    <div class="sim-probes">
      <label>Red probe
        <select data-probe="red">${points.map((p) => `<option value="${p}" ${s.redProbe === p ? "selected" : ""}>${esc(PROBE_LABELS[p] ?? p)}</option>`).join("")}</select>
      </label>
      <label>Black probe
        <select data-probe="black">${points.map((p) => `<option value="${p}" ${s.blackProbe === p ? "selected" : ""}>${esc(PROBE_LABELS[p] ?? p)}</option>`).join("")}</select>
      </label>
    </div>
    <button type="button" class="btn btn-block" data-action="measure">Measure</button>
  </section>`;
}

function logHtml(): string {
  const s = state!;
  if (!s.log.length) return `<p class="sim-empty">No readings yet. Your evidence log builds here.</p>`;
  return `<ol class="sim-log">${s.log
    .map((entry) => `<li><strong>${esc(entry.display)}</strong> <span>${esc(entry.label)}</span></li>`)
    .join("")}</ol>`;
}

function tasksHtml(tasks: Array<[string, string]>): string {
  const s = state!;
  return `<ol class="sim-tasks">${tasks
    .map(([id, label]) => `<li class="${s.tasks[id] ? "is-done" : ""}"><span aria-hidden="true">${s.tasks[id] ? "✓" : "○"}</span> ${esc(label)}</li>`)
    .join("")}</ol>`;
}

function stopHtml(): string {
  const s = state!;
  if (!s.stop) return "";
  return `
  <div class="sim-stop" role="alert" data-sim-stop>
    <strong>STOP</strong>
    <p>${esc(s.stop)}</p>
    <button type="button" class="btn btn-danger" data-action="reset-bench">Make safe and reset this bench</button>
  </div>`;
}

function rigDiagramHtml(kind: BenchId): string {
  const s = state!;
  if (kind === "meter-battery") {
    return `
    <div class="sim-rig" aria-label="Practice rig diagram">
      <div class="sim-box sim-battery"><strong>B-01</strong><span>12 V sealed lead-acid</span><span class="sim-terminals"><i class="is-plus">+</i><i class="is-minus">−</i></span></div>
      <div class="sim-wire"></div>
      <div class="sim-box"><strong>F1</strong><span>${s.fuseIsolated ? "removed / isolated" : "fitted in + lead"}</span></div>
      <div class="sim-wire"></div>
      <div class="sim-box"><strong>L1</strong><span>6 W lamp ${s.loadOn ? "· test load ON" : ""}</span></div>
      <p class="sim-rig-note">Practice state of charge is hidden — your meter must tell you. Rested first, then under load.</p>
    </div>`;
  }
  if (kind === "dc-lighting") {
    const lit = s.batteryConnected && s.switchOn && s.switchFitted && s.returnConnected && s.lampPolarityOk && s.fuseRating === "3";
    const circuit = lampCircuit(75);
    return `
    <div class="sim-rig" aria-label="Practice board diagram">
      <div class="sim-box sim-battery"><strong>B-01</strong><span>${s.batteryConnected ? "connected" : "disconnected"}</span></div>
      <div class="sim-wire ${s.fuseRating === "none" ? "is-open" : ""}"></div>
      <div class="sim-box"><strong>F1</strong><span>${s.fuseRating === "none" ? "not fitted" : `${s.fuseRating} A fuse`}</span></div>
      <div class="sim-wire ${s.switchFitted ? "" : "is-open"}"></div>
      <div class="sim-box"><strong>S1</strong><span>${s.switchFitted ? (s.switchOn ? "ON" : "OFF") : "not fitted"}</span></div>
      <div class="sim-wire"></div>
      <div class="sim-box ${lit ? "is-lit" : ""}"><strong>L1</strong><span>${lit ? `lit · ${circuit.lampV} V · ${circuit.currentA} A` : s.lampPolarityOk ? "dark" : "dark — polarity reversed (LED)"}</span></div>
      <div class="sim-wire ${s.returnConnected ? "" : "is-open"}"></div>
      <div class="sim-box"><strong>Return</strong><span>${s.returnConnected ? "− lead connected" : "− lead open"}</span></div>
      <p class="sim-rig-note">8 m one-way route, 1.5 mm² cable. Volts lost on the way are real — measure at B-01 and at L1.</p>
    </div>`;
  }
  if (kind === "panel-controller") {
    const panel = panelState(s.sun);
    const charge = chargeResult(s.controller, s.sun, s.soc);
    const live = s.connected.includes("battery") && s.connected.includes("panel") && s.panelPolarityOk && s.batteryPolarityOk;
    return `
    <div class="sim-rig" aria-label="Rig R-01 diagram">
      <div class="sim-box sim-panel"><strong>P-01</strong><span>Voc ${panel.vocV.toFixed(1)} V · Isc ${panel.iscA.toFixed(1)} A</span><span>${s.connected.includes("panel") ? (s.panelPolarityOk ? "connected +" : "REVERSED") : "covered, not connected"}</span></div>
      <div class="sim-wire ${s.connected.includes("panel") ? "" : "is-open"}"></div>
      <div class="sim-box"><strong>C-01</strong><span>${s.controller.toUpperCase()} · max PV ${RIG.controllerMaxPvV} V</span><span>${live ? `${charge.stage} · ${charge.chargeA} A charge` : "not charging"}</span></div>
      <div class="sim-wire ${s.connected.includes("battery") ? "" : "is-open"}"></div>
      <div class="sim-box sim-battery"><strong>B-01</strong><span>${live ? `${charge.batteryTerminalV.toFixed(2)} V charging` : `${restedVoltage(s.soc).toFixed(2)} V rested`}</span><span>state of charge ${Math.round(s.soc)}%</span></div>
      <div class="sim-wire ${s.connected.includes("load") ? "" : "is-open"}"></div>
      <div class="sim-box"><strong>L1 load</strong><span>${s.connected.includes("load") ? "connected" : "not connected"}</span></div>
      <p class="sim-rig-note">Sun is a practice light level. Watch current collapse in weak light while Voc stays up.</p>
    </div>`;
  }
  const fault = faultById(s.faultId)!;
  const nodes = faultRigNodes(fault);
  const lit = s.repaired ? true : nodes.lampLit;
  return `
  <div class="sim-rig" aria-label="Fault-find rig diagram">
    <div class="sim-box sim-panel"><strong>P-01</strong><span>at C-01 PV terminals</span></div>
    <div class="sim-wire"></div>
    <div class="sim-box"><strong>C-01</strong><span>controller</span></div>
    <div class="sim-wire"></div>
    <div class="sim-box sim-battery"><strong>B-01</strong><span>battery</span></div>
    <div class="sim-wire"></div>
    <div class="sim-box"><strong>F1</strong><span>3 A lamp fuse</span></div>
    <div class="sim-wire"></div>
    <div class="sim-box ${lit ? "is-lit" : ""}"><strong>L1</strong><span>${lit ? "lit" : "dead / dim"}</span></div>
    <p class="sim-rig-note"><strong>Customer report:</strong> ${esc(fault.symptom)} Half-split: battery → fuse load side → lamp. Panel side if charging is the complaint.</p>
  </div>`;
}

function benchControlsHtml(bench: Bench): string {
  const s = state!;
  if (bench.id === "meter-battery") {
    return `
    <div class="sim-controls">
      <h3>Rig controls</h3>
      <button type="button" class="sim-chip-btn${s.loadOn ? " is-active" : ""}" data-action="toggle-load" aria-pressed="${s.loadOn}">Test load ${s.loadOn ? "ON" : "OFF"}</button>
      <button type="button" class="sim-chip-btn${s.fuseIsolated ? " is-active" : ""}" data-action="toggle-isolate" aria-pressed="${s.fuseIsolated}">F1 ${s.fuseIsolated ? "isolated" : "fitted"}</button>
      <label class="sim-select-label">Rested reading means B-01 is…
        <select data-band>
          <option value="">Choose after measuring</option>
          <option value="charged" ${s.bandChoice === "charged" ? "selected" : ""}>Charged (about 12.6 V+)</option>
          <option value="part-charged" ${s.bandChoice === "part-charged" ? "selected" : ""}>Part-charged (about 12.2–12.5 V)</option>
          <option value="low" ${s.bandChoice === "low" ? "selected" : ""}>Low (about 11.9–12.1 V)</option>
          <option value="flat-stop" ${s.bandChoice === "flat-stop" ? "selected" : ""}>Flat — stop and charge</option>
        </select>
      </label>
      <button type="button" class="btn btn-secondary" data-action="check-band">Check interpretation</button>
    </div>`;
  }
  if (bench.id === "dc-lighting") {
    return `
    <div class="sim-controls">
      <h3>Wire the practice board (battery disconnected first)</h3>
      <label class="sim-select-label">Fuse F1 in positive lead, close to B-01
        <select data-fuse>
          <option value="none" ${s.fuseRating === "none" ? "selected" : ""}>No fuse fitted</option>
          <option value="1" ${s.fuseRating === "1" ? "selected" : ""}>1 A</option>
          <option value="3" ${s.fuseRating === "3" ? "selected" : ""}>3 A (pack spec)</option>
          <option value="30" ${s.fuseRating === "30" ? "selected" : ""}>30 A</option>
        </select>
      </label>
      <button type="button" class="sim-chip-btn${s.switchFitted ? " is-active" : ""}" data-action="toggle-switch-fit" aria-pressed="${s.switchFitted}">Switch S1 ${s.switchFitted ? "fitted" : "not fitted"}</button>
      <button type="button" class="sim-chip-btn${s.returnConnected ? " is-active" : ""}" data-action="toggle-return" aria-pressed="${s.returnConnected}">Negative return ${s.returnConnected ? "connected" : "open"}</button>
      <button type="button" class="sim-chip-btn${s.lampPolarityOk ? " is-active" : ""}" data-action="toggle-lamp-polarity" aria-pressed="${s.lampPolarityOk}">L1 polarity ${s.lampPolarityOk ? "correct +/−" : "reversed"}</button>
      <button type="button" class="btn btn-secondary" data-action="prove-unpowered">Prove unpowered (continuity, battery disconnected)</button>
      <button type="button" class="sim-chip-btn${s.batteryConnected ? " is-active" : ""}" data-action="toggle-battery" aria-pressed="${s.batteryConnected}">B-01 ${s.batteryConnected ? "connected" : "disconnected"}</button>
      <button type="button" class="sim-chip-btn${s.switchOn ? " is-active" : ""}" data-action="toggle-switch-on" aria-pressed="${s.switchOn}">S1 ${s.switchOn ? "ON" : "OFF"}</button>
    </div>`;
  }
  if (bench.id === "panel-controller") {
    return `
    <div class="sim-controls">
      <h3>Match, then connect in order</h3>
      <label class="sim-select-label">Controller C-01
        <select data-controller>
          <option value="pwm" ${s.controller === "pwm" ? "selected" : ""}>PWM 20 A · max PV 30 V</option>
          <option value="mppt" ${s.controller === "mppt" ? "selected" : ""}>MPPT 20 A · max PV 30 V</option>
        </select>
      </label>
      <label class="sim-select-label">Matching call: two P-01 panels in series (Voc about 48 V) into this C-01?
        <select data-match>
          <option value="">Choose</option>
          <option value="pwm-ok" ${s.matchChoice === "pwm-ok" ? "selected" : ""}>Fine on PWM</option>
          <option value="mppt-ok" ${s.matchChoice === "mppt-ok" ? "selected" : ""}>Fine on MPPT — MPPT handles any voltage</option>
          <option value="stop" ${s.matchChoice === "stop" ? "selected" : ""}>STOP — 48 V exceeds the 30 V limit on both</option>
        </select>
      </label>
      <button type="button" class="btn btn-secondary" data-action="check-match">Check matching call</button>
      <div class="sim-order" role="group" aria-label="Connection order">
        ${["battery", "panel", "load"]
          .map(
            (part) =>
              `<button type="button" class="sim-chip-btn${s.connected.includes(part) ? " is-active" : ""}" data-action="connect" data-part="${part}" ${s.connected.includes(part) ? "disabled" : ""}>${s.connected.includes(part) ? "✓ " : ""}Connect ${part === "battery" ? "B-01 to C-01" : part === "panel" ? "P-01 to C-01" : "L1 load"}</button>`,
          )
          .join("")}
      </div>
      <button type="button" class="sim-chip-btn${s.panelPolarityOk ? " is-active" : ""}" data-action="toggle-panel-polarity" aria-pressed="${s.panelPolarityOk}">P-01 polarity ${s.panelPolarityOk ? "correct" : "reversed"}</button>
      <button type="button" class="sim-chip-btn${s.batteryPolarityOk ? " is-active" : ""}" data-action="toggle-battery-polarity" aria-pressed="${s.batteryPolarityOk}">B-01 polarity at C-01 ${s.batteryPolarityOk ? "correct" : "reversed"}</button>
      <label class="sim-range">Sun (practice light level) <strong>${Math.round(s.sun * 100)}%</strong>
        <input type="range" min="0" max="100" value="${Math.round(s.sun * 100)}" data-sun />
      </label>
      <button type="button" class="btn btn-secondary" data-action="advance-time">Advance 30 minutes</button>
      <p class="sim-note">Simulated charging time: ${s.minutesCharged} min · B-01 ${Math.round(s.soc)}%</p>
    </div>`;
  }
  const fault = faultById(s.faultId)!;
  return `
  <div class="sim-controls">
    <h3>Diagnose from readings, not guesses</h3>
    <p class="sim-note">Probe with DC volts first. Record at least two points, including the point that separates your cause from the others.</p>
    <label class="sim-select-label">Cause (only after probing)
      <select data-diagnosis>
        <option value="">Choose cause</option>
        ${FAULTS.map((f) => `<option value="${f.id}" ${s.diagnosis === f.id ? "selected" : ""}>${esc(f.cause)}</option>`).join("")}
      </select>
    </label>
    <label class="sim-select-label">Repair
      <select data-repair>
        <option value="">Choose repair</option>
        ${FAULTS.map((f) => `<option value="${f.id}" ${s.repair === f.id ? "selected" : ""}>${esc(f.repair)}</option>`).join("")}
      </select>
    </label>
    <button type="button" class="btn" data-action="submit-diagnosis">Submit diagnosis and repair</button>
    <button type="button" class="btn btn-secondary" data-action="new-fault">New seeded fault</button>
    <p class="sim-note">Faults solved: ${loadSimulatorProgress().faultsSolved.length} of ${FAULTS.length}. Solve two different faults to complete this bench. Current symptom: ${esc(fault.symptom)}</p>
  </div>`;
}

function benchTasks(bench: Bench): Array<[string, string]> {
  switch (bench.id) {
    case "meter-battery":
      return [
        ["rested", "Measure B-01 rested voltage (DC volts, red +, black −)"],
        ["band", "Interpret the rested reading correctly"],
        ["loaded", "Switch the test load on and measure loaded voltage"],
        ["continuity", "Isolate F1, then continuity-test it"],
        ["resistance", "Resistance-test L1 isolated (about 24 Ω)"],
      ];
    case "dc-lighting":
      return [
        ["wired", "Wire F1 (3 A), S1, L1 with correct polarity and return"],
        ["unpowered", "Prove the circuit unpowered before connecting B-01"],
        ["lit", "Connect B-01, switch on, L1 lit"],
        ["measured", "Measure volts at L1 and compare with B-01 (cable drop)"],
      ];
    case "panel-controller":
      return [
        ["match", "Make the matching call (series Voc vs C-01 limit)"],
        ["order", "Connect battery → panel → load in safe order"],
        ["charging", "Prove charging in good sun (charge current recorded)"],
        ["weak-sun", "Drop the sun and record what collapses: current, not Voc"],
        ["time", "Advance time and watch state of charge rise"],
      ];
    case "fault-find":
      return [
        ["probed", "Record at least two discriminating readings"],
        ["diagnosed", "Name the cause the readings prove"],
        ["repaired", "Repair correctly and retest under load"],
        ["second", "Solve a second, different seeded fault"],
      ];
  }
}

function probePoints(bench: Bench): string[] {
  if (bench.id === "meter-battery") return ["battery-plus", "battery-minus", "fuse-a", "fuse-b", "lamp-a", "lamp-b"];
  if (bench.id === "dc-lighting") return ["battery-plus", "battery-minus", "fuse-b", "lamp-a", "lamp-b"];
  if (bench.id === "panel-controller") return ["battery-plus", "battery-minus", "panel", "controller-battery"];
  return ["battery", "fuse-load-side", "lamp", "panel", "controller-battery"];
}

export function renderSimulator(container: HTMLElement, benchIdRaw = ""): void {
  if (benchIdRaw === "free-lab") return renderFreeLab(container);
  const progress = loadSimulatorProgress();
  const bench = benchById(benchIdRaw);
  if (!bench) {
    state = null;
    container.innerHTML = `
    <section class="page page-simulator">
      <div class="page-header">
        <span class="eyebrow"><span class="eyebrow-part">Solar installer</span><span class="eyebrow-part">No-kit simulator</span></span>
        <h1>Try the job before you touch kit</h1>
        <p class="page-sub">Full free-connect lab: solar, pump, house-board and motor benches on a virtual practice rig. Phone only, offline, landscape works best — instructions stay beside the rig.</p>
      </div>
      ${prototypeWarning(true)}
      ${lanesHtml(progress)}
      ${benchPickerHtml(progress, null)}
      <details class="sim-assumptions">
        <summary>Practice values and assumptions — read before trusting a number</summary>
        <ul>${PRACTICE_ASSUMPTIONS.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>
      </details>
    </section>`;
    return;
  }

  if (!state || state.benchId !== bench.id) state = freshState(bench.id, progress);
  const s = state;
  const p = benchProgress(progress, bench.id);
  const unlocked = p.theoryPassed && p.safetyConfirmed;
  const summary = simulatorSummary(progress);

  container.innerHTML = `
  <section class="page page-simulator">
    <div class="page-header">
      <span class="eyebrow"><span class="eyebrow-part">${esc(bench.jobLabel)}</span><span class="eyebrow-part">Simulator — not real kit</span></span>
      <h1>${esc(bench.title)}</h1>
      <p class="page-sub">${esc(bench.outcome)}</p>
    </div>
    ${prototypeWarning(true)}
    <p class="sim-rotate-hint">Tip: turn your phone sideways — instructions and rig sit side by side, like a lab bench.</p>
    ${benchPickerHtml(progress, bench.id)}
    ${theoryHtml(bench, progress)}
    ${
      unlocked
        ? `
    <div class="sim-layout">
      <aside class="sim-instructions" aria-label="Instructions">
        <p class="sim-bench-nav"><a href="#/simulator">← All benches</a> · <a href="#/jobs">Jobs</a></p>
        <h2>Do it in order</h2>
        ${tasksHtml(benchTasks(bench))}
        ${s.feedback ? `<p class="sim-feedback" role="status">${esc(s.feedback)}</p>` : ""}
        <h3>Evidence log</h3>
        ${logHtml()}
        <p class="sim-claim">${esc(SIMULATOR_CLAIM)}</p>
      </aside>
      <div class="sim-bench">
        <div class="sim-bench-scroll">
          ${stopHtml()}
          ${rigDiagramHtml(bench.id)}
          ${benchControlsHtml(bench)}
        </div>
        ${meterHtml(probePoints(bench))}
      </div>
    </div>
    ${
      p.completed
        ? `<article class="sim-complete" role="status"><h2>✓ Bench complete</h2><p>Recorded in simulator progress only. This does not sign off ${esc(bench.jobLabel.split(" ·")[0])} on real kit — that needs a shared/own rig and an assessor. ${summary.readyForSupervisedPractice ? "<strong>All benches complete: ready for supervised practice.</strong>" : ""}</p><p><a class="btn" href="#/simulator">Back to benches</a> <a class="btn btn-secondary" href="#/jobs">See Jobs</a></p></article>`
        : ""
    }`
        : `<p class="sim-locked">Rig locked until theory and safety gate pass. That order is the point: understand first, then touch — even virtual kit.</p>`
    }
    <details class="sim-assumptions">
      <summary>Practice values and assumptions</summary>
      <ul>${PRACTICE_ASSUMPTIONS.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>
    </details>
  </section>`;

  wire(container, bench);
}

function updateProgress(mutator: (progress: SimulatorProgress) => void): SimulatorProgress {
  const progress = loadSimulatorProgress();
  mutator(progress);
  saveSimulatorProgress(progress);
  return progress;
}

function markTask(container: HTMLElement, bench: Bench, taskId: string): void {
  const s = state!;
  s.tasks[taskId] = true;
  const all = benchTasks(bench).every(([id]) => s.tasks[id]);
  if (all) {
    updateProgress((progress) => {
      const entry = benchProgress(progress, bench.id);
      progress.benches[bench.id] = {
        ...entry,
        completed: true,
        completedAt: entry.completedAt ?? new Date().toISOString(),
      };
    });
    s.feedback = "Bench complete — ready for supervised practice on this job. Not a rig sign-off.";
  }
  renderSimulator(container, bench.id);
}

function recordStop(container: HTMLElement, bench: Bench, message: string): void {
  const s = state!;
  s.stop = message;
  updateProgress((progress) => {
    const entry = benchProgress(progress, bench.id);
    progress.benches[bench.id] = { ...entry, stops: entry.stops + 1 };
  });
  renderSimulator(container, bench.id);
}

function addReading(label: string, reading: MeterReading): void {
  const s = state!;
  s.lastReading = reading;
  if (!reading.stop) s.log = [...s.log.slice(-11), { label, display: reading.display, explanation: reading.explanation }];
}

function measure(container: HTMLElement, bench: Bench): void {
  const s = state!;
  if (s.stop) return;
  if (s.meterMode === "off") {
    s.feedback = "Meter is OFF. Choose a mode and check the lead sockets before probing.";
    renderSimulator(container, bench.id);
    return;
  }
  const label = `${PROBE_LABELS[s.redProbe] ?? s.redProbe} → ${PROBE_LABELS[s.blackProbe] ?? s.blackProbe} (${s.meterMode})`;

  if (bench.id === "meter-battery") {
    const rested = restedVoltage(s.soc);
    // Test load: 55 W practice load bank, R = 144/55 = 2.62 ohm.
    const loadOhm = 144 / 55;
    const loadA = rested / (loadOhm + RIG.batteryInternalOhm);
    const terminalV = s.loadOn ? rested - loadA * RIG.batteryInternalOhm : rested;
    const potential: Record<string, number> = {
      "battery-plus": terminalV,
      "battery-minus": 0,
      "fuse-a": s.fuseIsolated ? 0 : terminalV,
      "fuse-b": s.fuseIsolated ? 0 : terminalV,
      "lamp-a": s.fuseIsolated ? 0 : terminalV,
      "lamp-b": 0,
    };
    if (s.meterMode === "amps") {
      const acrossBattery =
        (s.redProbe === "battery-plus" && s.blackProbe === "battery-minus") ||
        (s.redProbe === "battery-minus" && s.blackProbe === "battery-plus");
      if (acrossBattery) return recordStop(container, bench, meterAmpsAcrossBattery(s.soc).stop!);
      s.feedback = "Current is measured in series with a load. Break the circuit and insert the meter — probing two points with the amps range is not a measurement.";
      renderSimulator(container, bench.id);
      return;
    }
    if (s.meterMode === "ohms" || s.meterMode === "continuity") {
      const pair = [s.redProbe, s.blackProbe].sort().join("|");
      const live = Math.abs((potential[s.redProbe] ?? 0) - (potential[s.blackProbe] ?? 0));
      let ohms: number | null = null;
      if (pair === "fuse-a|fuse-b") ohms = s.fuseIsolated ? 0.1 : null;
      if (pair === "lamp-a|lamp-b") ohms = s.fuseIsolated ? 24 : null;
      const reading = meterOhms(ohms, s.fuseIsolated ? 0 : live, s.meterMode);
      if (reading.stop) return recordStop(container, bench, reading.stop);
      addReading(label, reading);
      if (pair === "fuse-a|fuse-b" && reading.beep) s.tasks.continuity = true;
      if (pair === "lamp-a|lamp-b" && reading.value === 24) s.tasks.resistance = true;
      return finishMeasure(container, bench);
    }
    const reading = meterVolts(potential[s.redProbe] ?? 0, potential[s.blackProbe] ?? 0);
    addReading(label, reading);
    if (s.redProbe === "battery-plus" && s.blackProbe === "battery-minus") {
      if (!s.loadOn) s.tasks.rested = true;
      else if (s.tasks.rested) s.tasks.loaded = true;
    }
    return finishMeasure(container, bench);
  }

  if (bench.id === "dc-lighting") {
    const circuit = lampCircuit(75);
    const live = s.batteryConnected && s.switchOn && s.switchFitted && s.returnConnected && s.fuseRating !== "none";
    const potential: Record<string, number> = {
      "battery-plus": s.batteryConnected ? circuit.batteryTerminalV : 0,
      "battery-minus": 0,
      "fuse-b": live || (s.batteryConnected && s.fuseRating !== "none") ? circuit.batteryTerminalV : 0,
      "lamp-a": live ? circuit.lampV : 0,
      "lamp-b": 0,
    };
    if (s.meterMode === "amps") {
      if (s.redProbe === "battery-plus" && s.blackProbe === "battery-minus" && s.batteryConnected) {
        return recordStop(container, bench, meterAmpsAcrossBattery(75).stop!);
      }
      if (live) {
        addReading(label, meterAmpsInSeries(circuit.currentA));
        return finishMeasure(container, bench);
      }
      s.feedback = "No load current to measure yet. Wire it, prove it unpowered, connect B-01, switch on — then measure current in series.";
      renderSimulator(container, bench.id);
      return;
    }
    if (s.meterMode === "ohms" || s.meterMode === "continuity") {
      const liveV = s.batteryConnected ? Math.abs((potential[s.redProbe] ?? 0) - (potential[s.blackProbe] ?? 0)) : 0;
      const reading = meterOhms(null, liveV, s.meterMode);
      if (reading.stop) return recordStop(container, bench, reading.stop);
      s.feedback = "Use “Prove unpowered” for the whole-loop continuity test with B-01 disconnected.";
      renderSimulator(container, bench.id);
      return;
    }
    const reading = meterVolts(potential[s.redProbe] ?? 0, potential[s.blackProbe] ?? 0);
    addReading(label, reading);
    if (live && s.redProbe === "lamp-a" && s.blackProbe === "lamp-b") {
      s.tasks.measured = true;
      s.feedback = `L1 sees ${circuit.lampV} V of B-01's ${circuit.batteryTerminalV} V. About ${circuit.cableDropV} V is dropped in the 8 m cable loop at ${circuit.currentA} A. That is normal here — and exactly what you check when a lamp is dim.`;
    }
    return finishMeasure(container, bench);
  }

  if (bench.id === "panel-controller") {
    const panel = panelState(s.sun);
    const charge = chargeResult(s.controller, s.sun, s.soc);
    const charging = s.connected.includes("battery") && s.connected.includes("panel") && s.panelPolarityOk && s.batteryPolarityOk;
    if (s.meterMode === "amps") {
      if (charging) {
        addReading(label, meterAmpsInSeries(charge.chargeA));
        s.tasks.charging = s.sun >= 0.5 ? true : s.tasks.charging;
        if (s.sun < 0.3) s.tasks["weak-sun"] = true;
        return finishMeasure(container, bench);
      }
      s.feedback = "No charge current yet. Connect in safe order first, then measure.";
      renderSimulator(container, bench.id);
      return;
    }
    if (s.meterMode === "ohms" || s.meterMode === "continuity") {
      const reading = meterOhms(null, restedVoltage(s.soc), s.meterMode);
      return recordStop(container, bench, reading.stop!);
    }
    let reading: MeterReading;
    if (s.redProbe === "panel") {
      reading = meterVolts(s.panelPolarityOk ? panel.vocV : -panel.vocV, 0);
      if (s.sun < 0.3 && panel.vocV > 15) {
        s.tasks["weak-sun"] = true;
        s.feedback = `Voc is still ${panel.vocV.toFixed(1)} V in weak light, but panel current is only about ${panel.impA.toFixed(2)} A. Voltage looks healthy; power has collapsed.`;
      }
    } else if (s.redProbe === "controller-battery" || s.redProbe === "battery-plus") {
      reading = meterVolts(charging ? charge.batteryTerminalV : restedVoltage(s.soc), 0);
      if (charging && s.sun >= 0.5) s.tasks.charging = true;
    } else {
      reading = meterVolts(0, 0);
    }
    addReading(label, reading);
    return finishMeasure(container, bench);
  }

  // fault-find
  const fault = faultById(s.faultId)!;
  const nodes = faultRigNodes(fault);
  if (s.meterMode === "ohms" || s.meterMode === "continuity") {
    const reading = meterOhms(null, nodes.batteryV, s.meterMode);
    return recordStop(container, bench, reading.stop!);
  }
  if (s.meterMode === "amps") {
    addReading(label, meterAmpsInSeries(nodes.lampCurrentA));
    return finishMeasure(container, bench);
  }
  const point = s.redProbe;
  let reading: MeterReading;
  if (point === "battery") reading = meterVolts(nodes.batteryV, 0);
  else if (point === "fuse-load-side") reading = meterVolts(nodes.fuseLoadSideV, 0);
  else if (point === "lamp") reading = meterVolts(nodes.lampV, 0);
  else if (point === "panel") reading = meterVolts(nodes.panelPolarityOk ? nodes.panelVocV : -nodes.panelVocV, 0);
  else reading = meterVolts(nodes.controllerBatteryV, 0);
  addReading(`${PROBE_LABELS[point] ?? point} (volts)`, reading);
  if (!s.probedPoints.includes(point)) s.probedPoints.push(point);
  if (s.probedPoints.length >= 2) s.tasks.probed = true;
  if (point === "panel" && !nodes.panelPolarityOk) {
    s.feedback = "Negative panel voltage at C-01: polarity is reversed. That reading is evidence — record it before touching wires.";
  }
  return finishMeasure(container, bench);
}

function finishMeasure(container: HTMLElement, bench: Bench): void {
  const s = state!;
  const all = benchTasks(bench).every(([id]) => s.tasks[id]);
  if (all) return markTask(container, bench, benchTasks(bench)[0][0]);
  renderSimulator(container, bench.id);
}

function wire(container: HTMLElement, bench: Bench): void {
  const s = state!;
  container.querySelectorAll<HTMLInputElement>("[data-theory]").forEach((input) => {
    input.addEventListener("change", () => {
      s.theoryAnswers[input.dataset.theory!] = Number(input.value);
    });
  });
  container.querySelector<HTMLInputElement>("[data-safety]")?.addEventListener("change", (event) => {
    const checked = (event.target as HTMLInputElement).checked;
    updateProgress((progress) => {
      const entry = benchProgress(progress, bench.id);
      progress.benches[bench.id] = { ...entry, safetyConfirmed: checked };
    });
  });
  container.querySelectorAll<HTMLSelectElement>("[data-probe]").forEach((select) => {
    select.addEventListener("change", () => {
      if (select.dataset.probe === "red") s.redProbe = select.value;
      else s.blackProbe = select.value;
    });
  });
  const bindSelect = (selector: string, apply: (value: string) => void) => {
    container.querySelector<HTMLSelectElement>(selector)?.addEventListener("change", (event) => {
      apply((event.target as HTMLSelectElement).value);
      renderSimulator(container, bench.id);
    });
  };
  bindSelect("[data-band]", (v) => (s.bandChoice = v));
  bindSelect("[data-fuse]", (v) => (s.fuseRating = v));
  bindSelect("[data-controller]", (v) => (s.controller = v as ControllerType));
  bindSelect("[data-match]", (v) => (s.matchChoice = v));
  bindSelect("[data-diagnosis]", (v) => (s.diagnosis = v));
  bindSelect("[data-repair]", (v) => (s.repair = v));
  container.querySelector<HTMLInputElement>("[data-sun]")?.addEventListener("input", (event) => {
    s.sun = Number((event.target as HTMLInputElement).value) / 100;
    renderSimulator(container, bench.id);
    container.querySelector<HTMLInputElement>("[data-sun]")?.focus({ preventScroll: true });
  });

  container.querySelectorAll<HTMLButtonElement>("[data-action]").forEach((button) => {
    button.addEventListener("click", () => {
      const action = button.dataset.action!;
      if (action === "check-theory") {
        s.theoryChecked = true;
        const progress = loadSimulatorProgress();
        const entry = benchProgress(progress, bench.id);
        const allCorrect = bench.theory.every((q) => s.theoryAnswers[q.id] === q.correctIndex);
        if (!allCorrect) {
          s.feedback = "Not yet. Read the why under each question and try again — guessing through the gate teaches nothing.";
        } else if (!entry.safetyConfirmed) {
          s.feedback = "Theory passed. Confirm the safety gate to unlock the rig.";
          updateProgress((p) => {
            p.benches[bench.id] = { ...benchProgress(p, bench.id), theoryPassed: true };
          });
        } else {
          s.feedback = "Theory and safety gate passed. Rig unlocked — instructions stay beside it.";
          updateProgress((p) => {
            p.benches[bench.id] = { ...benchProgress(p, bench.id), theoryPassed: true };
          });
        }
        renderSimulator(container, bench.id);
        requestAnimationFrame(() => window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior }));
        return;
      }
      if (action === "reset-bench") {
        const keepTheory = true;
        void keepTheory;
        state = freshState(bench.id, loadSimulatorProgress());
        state.feedback = "Bench made safe and reset. Name what stopped you before trying again.";
        renderSimulator(container, bench.id);
        return;
      }
      if (action === "meter-mode") {
        s.meterMode = button.dataset.mode as MeterMode;
        renderSimulator(container, bench.id);
        return;
      }
      if (action === "measure") return measure(container, bench);
      if (action === "toggle-load") {
        s.loadOn = !s.loadOn;
        s.feedback = s.loadOn
          ? "Test load on. Measure B-01 again — loaded voltage sags below rested. That sag is information."
          : "Test load off. Let B-01 rest before trusting a rested reading.";
        renderSimulator(container, bench.id);
        return;
      }
      if (action === "toggle-isolate") {
        s.fuseIsolated = !s.fuseIsolated;
        s.feedback = s.fuseIsolated
          ? "F1 isolated and L1 disconnected from B-01. Now resistance/continuity tests are valid."
          : "F1 refitted. Resistance tests are no longer valid on this live circuit.";
        renderSimulator(container, bench.id);
        return;
      }
      if (action === "check-band") {
        const expected = socBand(restedVoltage(70));
        if (!s.tasks.rested) s.feedback = "Measure rested voltage first, then interpret it.";
        else if (s.bandChoice === expected) {
          s.feedback = "Correct: about 70% charged on the practice table. Capacity and health are still unproven — that needs a load test and time.";
          return markTask(container, bench, "band");
        } else s.feedback = "Check the practice bands: 12.6 V+ charged, 12.2–12.5 part-charged, 11.9–12.1 low, below that flat. Your reading was about 12.37 V.";
        renderSimulator(container, bench.id);
        return;
      }
      // DC lighting
      if (action === "toggle-switch-fit") s.switchFitted = !s.switchFitted;
      if (action === "toggle-return") s.returnConnected = !s.returnConnected;
      if (action === "toggle-lamp-polarity") s.lampPolarityOk = !s.lampPolarityOk;
      if (action === "prove-unpowered") {
        if (s.batteryConnected) {
          return recordStop(container, bench, "STOP — continuity test with B-01 connected. Disconnect the battery and prove dead with DC volts first.");
        }
        if (s.fuseRating === "none" || !s.switchFitted || !s.returnConnected) {
          s.feedback = "Continuity: OL — open circuit. The loop is incomplete: check fuse, switch and return before blaming the lamp.";
          addReading("Whole-loop continuity", meterOhms(null, 0, "continuity"));
        } else if (!s.lampPolarityOk) {
          s.feedback = "Loop is complete but L1 polarity is reversed. An LED lamp will not light reversed — fix polarity while it is still unpowered.";
          addReading("Whole-loop continuity", meterOhms(24.2, 0, "continuity"));
        } else {
          s.provedUnpowered = true;
          s.tasks.unpowered = true;
          if (s.fuseRating === "3") s.tasks.wired = true;
          s.feedback = "Continuity beep through the whole loop, battery disconnected. Circuit proved unpowered and complete. Now connect B-01.";
          addReading("Whole-loop continuity", meterOhms(24.2, 0, "continuity"));
        }
        renderSimulator(container, bench.id);
        return;
      }
      if (action === "toggle-battery") {
        if (!s.batteryConnected) {
          if (s.fuseRating === "none") {
            return recordStop(container, bench, "STOP — energising an unfused circuit. A short here draws well over 100 A from B-01 with nothing to interrupt it. Fit F1 in the positive lead close to B-01 first.");
          }
          if (s.fuseRating === "30") {
            return recordStop(container, bench, "STOP — 30 A fuse on a 3 A lamp branch. The cable would burn before that fuse opened. Never upsize a fuse to make a problem disappear; fit the 3 A pack spec.");
          }
          if (!s.provedUnpowered) {
            s.feedback = "Prove it unpowered first. Connecting first and hoping is the copy-the-steps pattern VECTOR exists to break.";
            renderSimulator(container, bench.id);
            return;
          }
        }
        s.batteryConnected = !s.batteryConnected;
        renderSimulator(container, bench.id);
        return;
      }
      if (action === "toggle-switch-on") {
        s.switchOn = !s.switchOn;
        if (s.switchOn && s.batteryConnected && s.switchFitted && s.returnConnected && s.lampPolarityOk && s.fuseRating === "3") {
          s.tasks.lit = true;
          const circuit = lampCircuit(75);
          s.feedback = `L1 lit at ${circuit.lampV} V drawing ${circuit.currentA} A. Now measure at L1 and compare with B-01 to see the cable drop.`;
          return markTask(container, bench, "lit");
        }
        if (s.switchOn && s.batteryConnected && !s.lampPolarityOk) {
          s.feedback = "Switch on, lamp dark. Battery and fuse are fine — what did polarity do to an LED lamp? Isolate, fix, retest.";
        }
        renderSimulator(container, bench.id);
        return;
      }
      // Panel-controller
      if (action === "check-match") {
        if (s.matchChoice === "stop") {
          s.feedback = "Correct. Two in series is about 48 V open-circuit, above C-01's 30 V practice limit on PWM and MPPT alike. MPPT converts power; it does not forgive over-voltage.";
          return markTask(container, bench, "match");
        }
        s.feedback = "Recheck: series Voc adds. 24 + 24 = about 48 V against a 30 V limit. Controller type does not change that limit.";
        renderSimulator(container, bench.id);
        return;
      }
      if (action === "connect") {
        const part = button.dataset.part!;
        if (part === "panel" && !s.connected.includes("battery")) {
          return recordStop(container, bench, "STOP — panel connected before battery. On this practice rig C-01 must see B-01 first so it knows the system voltage. Cover P-01, disconnect, and start with the battery. (Manual decides on real kit.)");
        }
        if (part === "battery" && !s.batteryPolarityOk) {
          return recordStop(container, bench, "STOP — B-01 reversed at C-01. Reverse polarity can destroy the controller and blow protection instantly. Identify + and − with the meter before connecting.");
        }
        if (part === "load" && !s.connected.includes("panel")) {
          s.feedback = "Load last. Battery, then panel, then load — prove charging before adding loads.";
          renderSimulator(container, bench.id);
          return;
        }
        s.connected.push(part);
        if (s.connected.join(",") === "battery,panel,load") s.tasks.order = true;
        if (part === "panel" && !s.panelPolarityOk) {
          s.feedback = "Panel connected reversed: no charging, and C-01 may be stressed. Cover P-01, isolate, correct polarity, then prove charge current.";
        } else if (part === "panel") {
          const charge = chargeResult(s.controller, s.sun, s.soc);
          s.feedback = `Charging: ${charge.chargeA} A (${charge.stage}) at ${Math.round(s.sun * 100)}% sun on ${s.controller.toUpperCase()}. Measure it — do not trust the display alone.`;
        }
        renderSimulator(container, bench.id);
        return;
      }
      if (action === "toggle-panel-polarity") s.panelPolarityOk = !s.panelPolarityOk;
      if (action === "toggle-battery-polarity") s.batteryPolarityOk = !s.batteryPolarityOk;
      if (action === "advance-time") {
        const charging = s.connected.includes("battery") && s.connected.includes("panel") && s.panelPolarityOk;
        if (!charging) {
          s.feedback = "Time passes but nothing charges — the rig is not connected correctly yet.";
        } else {
          const charge = chargeResult(s.controller, s.sun, s.soc);
          s.soc = socAfter(s.soc, charge.chargeA, 30);
          s.minutesCharged += 30;
          s.tasks.time = true;
          s.feedback = `30 minutes at about ${charge.chargeA} A: B-01 now about ${Math.round(s.soc)}%. Energy is watts over time — small panels charge slowly, and that is arithmetic, not a fault.`;
          return markTask(container, bench, "time");
        }
        renderSimulator(container, bench.id);
        return;
      }
      // Fault-find
      if (action === "new-fault") {
        const progress = loadSimulatorProgress();
        const unsolved = FAULTS.filter((f) => !progress.faultsSolved.includes(f.id) && f.id !== s.faultId);
        const next = unsolved[0] ?? FAULTS[(FAULTS.findIndex((f) => f.id === s.faultId) + 1) % FAULTS.length];
        const solvedCount = progress.faultsSolved.length;
        state = freshState(bench.id, progress);
        state.faultId = next.id;
        state.tasks.second = solvedCount >= 2;
        state.feedback = "New seeded fault. Interview, look, measure — battery first.";
        renderSimulator(container, bench.id);
        return;
      }
      if (action === "submit-diagnosis") {
        const fault = faultById(s.faultId)!;
        const evidenceOk = fault.evidencePoints.every((point) => s.probedPoints.includes(point));
        if (s.probedPoints.length < 2 || !evidenceOk) {
          s.feedback = "Not enough evidence. Your readings do not yet separate this cause from the others — half-split further and record the discriminating point before naming a cause.";
          renderSimulator(container, bench.id);
          return;
        }
        if (s.diagnosis !== fault.id) {
          s.feedback = "Your readings do not prove that cause. Compare battery, fuse load side and lamp volts: where do the volts disappear?";
          renderSimulator(container, bench.id);
          return;
        }
        if (s.repair !== fault.id) {
          s.feedback = "Cause is right; repair is not. The repair must remove the cause without removing protection.";
          renderSimulator(container, bench.id);
          return;
        }
        s.tasks.diagnosed = true;
        s.tasks.repaired = true;
        s.repaired = true;
        const progress = updateProgress((p) => {
          if (!p.faultsSolved.includes(fault.id)) p.faultsSolved.push(fault.id);
          const entry = benchProgress(p, bench.id);
          p.benches[bench.id] = { ...entry, attempts: entry.attempts + 1 };
        });
        if (progress.faultsSolved.length >= 2) s.tasks.second = true;
        s.feedback = `Repair proved under load. Cause: ${fault.cause}. ${progress.faultsSolved.length >= 2 ? "Two different faults solved — bench complete." : "Solve one more, different fault to complete the bench."}`;
        return markTask(container, bench, "repaired");
      }
      renderSimulator(container, bench.id);
    });
  });
}

export { round2 };
