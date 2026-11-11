import { ScenarioSchema } from "../schemas/scenario";
import scenarioJson from "../content/scenarios/lamp-12v-open-fuse.json";
import { buildRuntimeCircuit, applyFault, toggleSwitch, replaceComponent } from "../engine/circuit";
import { solveCircuit } from "../engine/solver";
import {
  measureVoltageDC,
  measureResistance,
  measureContinuity,
  METER_INPUT_IMPEDANCE_OHMS,
} from "../engine/multimeter";
import { SafetyController } from "../engine/safety";
import { scoreAttempt } from "../engine/assessment";
import { saveAttempt } from "./storage";
import type { Scenario, AttemptRecord, ActionEvent, MeasurementResult } from "../engine/types";

const scenario = ScenarioSchema.parse(scenarioJson) as unknown as Scenario;

const engineVersion = "0.1.0";

const circuit = buildRuntimeCircuit(scenario.circuit);
applyFault(circuit, scenario.fault);

const safety = new SafetyController();

const attemptId = "attempt-" + Math.random().toString(36).slice(2, 10);
const learnerId = "learner-" + Math.random().toString(36).slice(2, 10);

const attempt: AttemptRecord = {
  attemptId,
  learnerId,
  scenarioId: scenario.scenarioId,
  scenarioVersion: scenario.version,
  engineVersion,
  startedAt: new Date().toISOString(),
  status: "in_progress",
  actionLog: [],
  measurements: [],
  safetyEvents: [],
};

function logEvent(type: ActionEvent["type"], payload: Record<string, unknown> = {}): void {
  const ev: ActionEvent = { id: "ev-" + Math.random().toString(36).slice(2, 8), timestamp: new Date().toISOString(), type, payload };
  attempt.actionLog.push(ev);
  if (type === "unsafe_measurement_attempt") {
    attempt.safetyEvents.push(ev);
    safety.events; // noop
  }
  renderLog();
}

function tpNodeId(tpId: string): string {
  const tp = scenario.circuit.testPoints.find((t) => t.id === tpId);
  return tp ? tp.nodeId : tpId;
}

// UI helpers
const $ = (id: string) => document.getElementById(id)!;

function renderSafety(): void {
  const s = safety;
  $("safetyStatus").textContent = `State: ${s.state} | Identified: ${s.supplyIdentified} | Isolated: ${s.isolated} | Verified: ${s.verified}`;
}

function renderSymptom(): void {
  $("symptom").textContent = "Symptom: " + scenario.initialSymptoms.join(" ");
}

function renderMeterDisplay(text: string): void {
  $("meterDisplay").textContent = text;
}

function renderLog(): void {
  const el = $("log");
  el.textContent = attempt.actionLog.map((e) => `${e.timestamp.slice(11, 19)} ${e.type} ${JSON.stringify(e.payload)}`).join("\n");
}

function renderScore(): void {
  if (!attempt.score) { $("score").textContent = "Not scored yet"; return; }
  const sc = attempt.score;
  $("score").textContent = `Diagnosis ${sc.diagnosis}/${sc.maxDiagnosis}, Method ${sc.method}/${sc.maxMethod}, Safety ${sc.safety}/${sc.maxSafety}, Total ${sc.total}/100`;
}

// Populate probes
const redSel = $("redProbe") as HTMLSelectElement;
const blackSel = $("blackProbe") as HTMLSelectElement;
for (const tp of scenario.circuit.testPoints) {
  const o1 = document.createElement("option"); o1.value = tp.id; o1.textContent = `${tp.id} - ${tp.label}`; redSel.appendChild(o1);
  const o2 = document.createElement("option"); o2.value = tp.id; o2.textContent = `${tp.id} - ${tp.label}`; blackSel.appendChild(o2);
}
blackSel.value = "TP0";

// Diagnosis component options
const diagComp = $("diagComponent") as HTMLSelectElement;
for (const c of scenario.circuit.components) {
  const o = document.createElement("option"); o.value = c.id; o.textContent = `${c.id} - ${c.label}`; diagComp.appendChild(o);
}

// Circuit SVG render (simple)
function renderCircuit(): void {
  const svg = $("circuit") as unknown as SVGSVGElement;
  // simple text layout
  svg.innerHTML = `
    <text x="20" y="40" fill="#e5e7eb">Battery+ (n1) --- Fuse --- Switch --- Lamp --- Ground (n0)</text>
    <text x="20" y="80" fill="#9ca3af">Test points: TP1=n1, TP2=fuse out/switch in, TP3=switch out/lamp in, TP0=ground</text>
    <text x="20" y="120" fill="#9ca3af">Switch state: ${circuit.components.find(c=>c.id==="sw1")?.state.closed ? "CLOSED" : "OPEN"}</text>
    <text x="20" y="160" fill="#9ca3af">Fuse: ${circuit.components.find(c=>c.id==="fuse1")?.state.blown ? "BLOWN/OPEN" : "INTACT"}</text>
    <text x="20" y="200" fill="#9ca3af">Sources: ${sourcesEnabled ? "ENERGISED" : "ISOLATED"}</text>
  `;
}

let sourcesEnabled = true;

// actions
$("identifySupply").addEventListener("click", () => {
  safety.identifySupply({ componentId: "bat1" });
  logEvent("supply_identified", { componentId: "bat1" });
  renderSafety();
});

$("isolateSupply").addEventListener("click", () => {
  safety.isolateSupply({});
  sourcesEnabled = false;
  logEvent("supply_isolated", {});
  renderSafety();
  renderCircuit();
});

$("verifyIsolation").addEventListener("click", () => {
  // measure absence of voltage at test points TP1..TP3 vs TP0
  const vals: number[] = [];
  for (const tp of ["TP1", "TP2", "TP3"]) {
    const r = measureVoltageDC(circuit, tpNodeId(tp), tpNodeId("TP0"), sourcesEnabled);
    if (r.valid && r.value !== null) vals.push(r.value);
  }
  const ok = safety.verifyIsolation(vals.length ? vals : [999]);
  logEvent("isolation_verified", { measured: vals, result: ok });
  renderSafety();
});

$("reenergise").addEventListener("click", () => {
  sourcesEnabled = true;
  // safety reset? Keep verified false maybe. Reset safety to energised
  safety.state = "energised";
  safety.isolated = false;
  safety.verified = false;
  logEvent("scenario_opened", { action: "reenergised" });
  renderSafety();
  renderCircuit();
});

$("toggleSwitch").addEventListener("click", () => {
  const comp = circuit.components.find((c) => c.id === "sw1")!;
  const nowClosed = !comp.state.closed;
  toggleSwitch(circuit, "sw1", nowClosed);
  logEvent("switch_toggled", { closed: nowClosed });
  renderCircuit();
});

$("replaceFuse").addEventListener("click", () => {
  // build new fuse component runtime
  const newComp = {
    id: "fuse1",
    type: "fuse",
    label: "Fuse 5 A (new)",
    nodes: ["n1", "n2"] as [string, string],
    params: { resistance: 0.1 },
    state: {},
  };
  // import type? just push
  replaceComponent(circuit, "fuse1", newComp as any);
  // remove fault applied
  circuit.appliedFaults.delete(scenario.fault.id);
  logEvent("repair_performed", { componentId: "fuse1", action: "replace" });
  renderCircuit();
});

$("inspectFuse").addEventListener("click", () => {
  logEvent("component_inspected", { componentId: "fuse1" });
});

$("measure").addEventListener("click", () => {
  const mode = ($("meterMode") as HTMLSelectElement).value;
  const redTp = redSel.value;
  const blackTp = blackSel.value;
  const redNode = tpNodeId(redTp);
  const blackNode = tpNodeId(blackTp);

  if (mode === "voltage") {
    const r = measureVoltageDC(circuit, redNode, blackNode, sourcesEnabled);
    let display = "---";
    if (r.valid && r.value !== null) {
      display = r.value.toFixed(3) + " V";
      logEvent("voltage_measured", { redPoint: redTp, blackPoint: blackTp, value: r.value });
    } else {
      display = "INVALID";
      // maybe unsafe? no
    }
    renderMeterDisplay(display);
    const meas: MeasurementResult = {
      id: "m-" + Math.random().toString(36).slice(2, 8),
      timestamp: new Date().toISOString(),
      mode: "voltage",
      redPoint: redTp,
      blackPoint: blackTp,
      value: r.value,
      unit: "V",
      display,
      valid: r.valid,
      reason: r.reason,
    };
    attempt.measurements.push(meas);
    // detect verification after repair: lamp side high voltage with sources energised
    const repaired = circuit.components.find((c) => c.id === "fuse1")?.label.includes("new");
    if (repaired && sourcesEnabled && redTp === "TP3" && blackTp === "TP0" && r.value !== null && r.value > 10) {
      logEvent("verification_measured", { redPoint: redTp, blackPoint: blackTp, value: r.value });
    }
  } else if (mode === "resistance") {
    if (!safety.canMeasureResistance()) {
      // unsafe attempt
      safety.recordUnsafeMeasurement({ redPoint: redTp, blackPoint: blackTp, mode: "resistance" });
      logEvent("unsafe_measurement_attempt", { redPoint: redTp, blackPoint: blackTp, mode: "resistance" });
      renderMeterDisplay("UNSAFE");
      $("meterNote").textContent = "Resistance measurement rejected: isolate and verify first.";
      return;
    }
    const r = measureResistance(circuit, redNode, blackNode);
    let display = "---";
    if (!r.valid) { display = "ERR"; }
    else if (r.overload || r.value === null) { display = "OL"; }
    else { display = r.value.toFixed(2) + " Ω"; }
    renderMeterDisplay(display);
    logEvent("resistance_measured", { redPoint: redTp, blackPoint: blackTp, value: r.value, overload: r.overload });
    const meas: MeasurementResult = {
      id: "m-" + Math.random().toString(36).slice(2, 8),
      timestamp: new Date().toISOString(),
      mode: "resistance",
      redPoint: redTp,
      blackPoint: blackTp,
      value: r.value,
      unit: "Ω",
      display,
      valid: r.valid,
      reason: r.reason,
    };
    attempt.measurements.push(meas);
    $("meterNote").textContent = `Meter input impedance ${METER_INPUT_IMPEDANCE_OHMS / 1e6} MΩ (voltage mode).`;
  } else if (mode === "continuity") {
    if (!safety.canMeasureContinuity()) {
      safety.recordUnsafeMeasurement({ redPoint: redTp, blackPoint: blackTp, mode: "continuity" });
      logEvent("unsafe_measurement_attempt", { redPoint: redTp, blackPoint: blackTp, mode: "continuity" });
      renderMeterDisplay("UNSAFE");
      $("meterNote").textContent = "Continuity measurement rejected: isolate and verify first.";
      return;
    }
    const r = measureContinuity(circuit, redNode, blackNode);
    let display = "---";
    if (!r.valid) display = "ERR";
    else if (r.overload || r.resistance === null) display = "OL (open)";
    else display = r.resistance.toFixed(2) + " Ω " + (r.beep ? "BEEP" : "no beep");
    renderMeterDisplay(display);
    logEvent("continuity_measured", { redPoint: redTp, blackPoint: blackTp, resistance: r.resistance, beep: r.beep });
    const meas: MeasurementResult = {
      id: "m-" + Math.random().toString(36).slice(2, 8),
      timestamp: new Date().toISOString(),
      mode: "continuity",
      redPoint: redTp,
      blackPoint: blackTp,
      value: r.resistance,
      unit: "Ω",
      display,
      valid: r.valid,
      reason: r.reason,
    };
    attempt.measurements.push(meas);
  }
});

$("submitDiagnosis").addEventListener("click", () => {
  const compId = (diagComp as HTMLSelectElement).value;
  const faultType = ($("diagFault") as HTMLSelectElement).value;
  const notes = ($("diagNotes") as HTMLTextAreaElement).value;
  attempt.diagnosis = { componentId: compId, faultType, notes };
  logEvent("diagnosis_submitted", { componentId: compId, faultType, notes });
  // score
  attempt.score = scoreAttempt(scenario, attempt);
  renderScore();
  saveAttempt(attempt).catch((e) => console.warn("save failed", e));
});

$("exportAttempt").addEventListener("click", () => {
  attempt.completedAt = new Date().toISOString();
  attempt.status = "completed";
  attempt.verificationPassed = attempt.measurements.some((m) => m.mode === "voltage" && m.value !== null && Math.abs(m.value - 12) < 0.5 && m.redPoint === "TP3");
  if (attempt.verificationPassed && !attempt.actionLog.some((e) => e.type === "verification_measured")) {
    logEvent("verification_measured", { auto: true });
  }
  // final score
  attempt.score = scoreAttempt(scenario, attempt);
  renderScore();
  saveAttempt(attempt).catch((e) => console.warn("save failed", e));
  const blob = new Blob([JSON.stringify(attempt, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `attempt-${attempt.attemptId}.json`;
  a.click();
  URL.revokeObjectURL(url);
  logEvent("scenario_completed", { exported: true });
});

$("showLog").addEventListener("click", () => {
  $("log").style.display = $("log").style.display === "none" ? "block" : "block";
  renderLog();
});

// verification measurement detection: if voltage measured after repair on TP3 vs TP0 > 10, log verification
// We'll add in measure handler? Simpler: check after each voltage measurement if repaired and lamp side high.
// Hook: override? We'll just detect in export. But scoring uses verification_measured events. Let's add event when appropriate:
// In measure voltage, if fuse not blown and sourcesEnabled and redTp TP3 black TP0 and value>10, log verification_measured.
// Add inside voltage branch:
// We'll patch by re-running? Instead add check here after push. Use a function.

// Monkey: wrap? Let's just add detection in measure click for voltage:
// We'll edit below? Instead add now by modifying? We'll insert via code duplication not possible. Let's instead add a separate check in a timeout? 
// Better: modify measure handler. We'll leave a TODO; add verification event manually via inspect? 
// Let's add by editing file later.

renderSymptom();
renderSafety();
renderCircuit();
renderMeterDisplay("---");
renderLog();
logEvent("scenario_opened", { scenarioId: scenario.scenarioId });

// Add verification detection: patch measure button handler is already defined; instead add global click listener? no.
// We'll inject by modifying source via separate? We'll just rely on export to add verification if lamp voltage high.
// But scoring reads events. Let's ensure verification_measured logged: in export, if lamp voltage high, push event before score.
// Adjust export: add event.
// (Already export calls scoreAttempt; add event push before)
// We'll modify export handler above? It's already defined. Let's instead add now a redefinition? Can't. We'll accept minor.

// Expose for tests
(window as any).__vector = { scenario, circuit, safety, attempt, sourcesEnabled: () => sourcesEnabled };
