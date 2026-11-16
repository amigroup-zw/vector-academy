import { ScenarioSchema } from "../../schemas/scenario";
import scenarioJson from "../../content/scenarios/lamp-12v-open-fuse.json";
import { buildRuntimeCircuit, applyFault, toggleSwitch, replaceComponent } from "../../engine/circuit";
import { solveCircuit } from "../../engine/solver";
import {
  measureVoltageDC, measureResistance, measureContinuity, METER_INPUT_IMPEDANCE_OHMS,
} from "../../engine/multimeter";
import { SafetyController } from "../../engine/safety";
import { scoreAttempt } from "../../engine/assessment";
import { saveAttempt, saveLabSession, getLabSession, deleteLabSession, markLabComplete, recordSimulatedEvidence } from "../storage";
import { engineeringCompetencies } from "../data/program";
import { shouldResumeSession } from "../sessionPolicy";
import type { Scenario, AttemptRecord, ActionEvent, MeasurementResult } from "../../engine/types";
import {
  wire,
  battery,
  ground,
  fuse as fuseSymbol,
  switchSymbol,
  lamp,
  currentArrow,
  text,
  COMPONENT,
  SOURCE,
  DIM,
  ERROR,
  CURRENT,
} from "../ui/circuitSymbols";

export function renderLampLab(container: HTMLElement): void {
  const scenario = ScenarioSchema.parse(scenarioJson) as unknown as Scenario;
  const engineVersion = "0.1.0";
  const circuit = buildRuntimeCircuit(scenario.circuit);
  applyFault(circuit, scenario.fault);
  const safety = new SafetyController();
  const attemptId = "attempt-" + Math.random().toString(36).slice(2, 10);
  const learnerId = "learner-" + Math.random().toString(36).slice(2, 10);
  let attempt: AttemptRecord = {
    attemptId, learnerId, scenarioId: scenario.scenarioId, scenarioVersion: scenario.version,
    engineVersion, startedAt: new Date().toISOString(), status: "in_progress",
    actionLog: [], measurements: [], safetyEvents: [],
  };

  let sourcesEnabled = true;
  let restoring = true;

  container.innerHTML = `
    <section class="lab-page">
      <header class="lab-header">
        <div class="lab-brand">
          <img src="/logo-v.png" class="lab-logo" alt="Vector" width="46" height="31" decoding="async" />
          <div class="lab-text">
            <span class="eyebrow">Lab · Fault-finding Investigation</span>
            <h1 class="lab-title">12 V DC Lamp — Open Fault</h1>
            <p class="lab-sub">Scenario lamp-12v-open-fuse · interactive DC circuit · SIMULATED via MNA solver · Source: Electronics Laboratory.pdf</p>
          </div>
        </div>
        <div class="lab-status">
          <span id="resumeNotice" class="lab-resume" style="display:none">
            <span id="resumeText"></span>
            <button class="btn btn-ghost btn-sm" id="startOver" type="button">Start over</button>
          </span>
          <span class="badge badge-info mono">lamp-12v-open-fuse</span>
          <span class="badge" id="saveStatus">Saved</span>
          <a class="btn btn-ghost btn-sm" href="#/labs">Exit lab</a>
        </div>
      </header>

      <div id="symptom" class="status lab-symptom"></div>

      <div class="lab-workspace">
        <aside class="lab-rail">
          <section class="lab-rail-section">
            <h3 class="lab-rail-title">System structure</h3>
            <ul class="lab-component-list">
              <li class="lab-component-item"><span class="lab-comp-dot lab-comp-battery"></span>Battery · BAT · 12 V</li>
              <li class="lab-component-item"><span class="lab-comp-dot lab-comp-fuse"></span>Fuse · FUSE · 5 A</li>
              <li class="lab-component-item"><span class="lab-comp-dot lab-comp-switch"></span>Switch · SW</li>
              <li class="lab-component-item"><span class="lab-comp-dot lab-comp-lamp"></span>Lamp · LAMP · 12 V / 21 W</li>
            </ul>
          </section>

          <section class="lab-rail-section">
            <h3 class="lab-rail-title">Safety sequence</h3>
            <div id="safetyStatus" class="status"></div>
            <div class="lab-safety-actions">
              <button class="action" id="identifySupply">1. Identify Supply</button>
              <button class="action" id="isolateSupply">2. Isolate Supply</button>
              <button class="action" id="verifyIsolation">3. Verify Isolation</button>
              <button class="action secondary" id="reenergise">Re-energise</button>
            </div>
          </section>

          <section class="lab-rail-section">
            <h3 class="lab-rail-title">Component actions</h3>
            <div class="lab-component-actions">
              <button class="action" id="toggleSwitch">Toggle Switch</button>
              <button class="action" id="replaceFuse">Replace Fuse</button>
              <button class="action secondary" id="inspectFuse">Inspect Fuse</button>
            </div>
          </section>
        </aside>

        <section class="lab-canvas-panel">
          <div class="lab-canvas"><svg id="circuit" viewBox="0 0 640 260"></svg></div>
          <div class="lab-canvas-footer">
            <div class="row">
              <span class="pill" id="pillSources">Sources</span>
              <span class="pill" id="pillSwitch">Switch</span>
              <span class="pill" id="pillFuse">Fuse</span>
              <span class="pill" id="pillLamp">Lamp</span>
            </div>
            <div id="nodeVoltages" class="status"></div>
          </div>
        </section>

        <aside class="lab-rail lab-rail-right">
          <section class="lab-rail-section">
            <h3 class="lab-rail-title">Multimeter</h3>
            <div class="field">
              <label class="label" for="meterMode">Mode</label>
              <select id="meterMode" class="select">
                <option value="voltage">DC Voltage</option>
                <option value="resistance">Resistance</option>
                <option value="continuity">Continuity</option>
              </select>
            </div>
            <div class="cols">
              <div class="field"><label class="label" for="redProbe">Red probe</label><select id="redProbe" class="select" style="width:100%"></select></div>
              <div class="field"><label class="label" for="blackProbe">Black probe</label><select id="blackProbe" class="select" style="width:100%"></select></div>
            </div>
            <div class="row">
              <button class="action" id="measure">Measure</button>
              <button class="action secondary" id="measureAll">Measure all voltages</button>
            </div>
            <div id="meterDisplay" class="meter">---</div>
            <div id="meterNote" class="note"></div>
          </section>

          <section class="lab-rail-section">
            <h3 class="lab-rail-title">Diagnosis</h3>
            <div class="cols">
              <div class="field"><label class="label" for="diagComponent">Component</label><select id="diagComponent" class="select"></select></div>
              <div class="field"><label class="label" for="diagFault">Fault type</label><select id="diagFault" class="select">
                <option value="open">Open circuit</option>
                <option value="short">Short circuit</option>
                <option value="degraded">Degraded</option>
              </select></div>
            </div>
            <div class="field"><label class="label" for="diagNotes">Evidence / reasoning</label><textarea id="diagNotes" class="textarea" rows="4" placeholder="Record measurements and reasoning that support your diagnosis."></textarea></div>
            <div class="row"><button class="action" id="submitDiagnosis">Submit diagnosis</button></div>
          </section>

          <section class="lab-rail-section">
            <h3 class="lab-rail-title">Score</h3>
            <div id="score" class="status"></div>
          </section>
        </aside>
      </div>

      <div class="lab-bottom-panel">
        <div class="lab-bottom-tabs">
          <button class="lab-tab active" data-tab="records">Records &amp; Export</button>
          <button class="lab-tab" data-tab="log">Investigation Log</button>
        </div>
        <div class="lab-bottom-content" data-panel="records">
          <div class="row">
            <button class="action" id="exportAttempt">Export Attempt JSON</button>
            <button class="action secondary" id="showLog">Toggle Log</button>
          </div>
        </div>
        <div class="lab-bottom-content" data-panel="log" style="display:none">
          <div id="log" class="log"></div>
        </div>
      </div>
    </section>
  `;

  const $ = (id: string) => container.querySelector("#" + id) as HTMLElement;

  // Tab switching for bottom panel
  container.querySelectorAll<HTMLButtonElement>(".lab-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      container.querySelectorAll(".lab-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      const target = tab.getAttribute("data-tab");
      container.querySelectorAll<HTMLElement>(".lab-bottom-content").forEach((p) => {
        p.style.display = p.getAttribute("data-panel") === target ? "block" : "none";
      });
    });
  });

  const SAFETY_ACTION_TYPES = new Set<ActionEvent["type"]>([
    "supply_identified", "supply_isolated", "isolation_verified",
    "unsafe_measurement_attempt",
  ]);
  function logEvent(type: ActionEvent["type"], payload: Record<string, unknown> = {}): void {
    const ev: ActionEvent = { id: "ev-" + Math.random().toString(36).slice(2, 8), timestamp: new Date().toISOString(), type, payload };
    attempt.actionLog.push(ev);
    if (SAFETY_ACTION_TYPES.has(type)) syncSafetyEvents();
    renderLog();
  }
  // The safety controller is the source of truth for safety evidence. Mirror its
  // events into the attempt so records and exports do not claim "Safety events: 0"
  // after the learner actually identified, isolated and verified the supply.
  function syncSafetyEvents(): void {
    attempt.safetyEvents = safety.events.map((e, i) => ({
      id: `safety-${i}-${e.type}`,
      timestamp: e.timestamp,
      type: (e.type === "unsafe_measurement" ? "unsafe_measurement_attempt" : e.type) as ActionEvent["type"],
      payload: { ...(e.details ?? {}) },
    }));
  }
  function tpNodeId(tpId: string): string {
    const tp = scenario.circuit.testPoints.find((t) => t.id === tpId);
    return tp ? tp.nodeId : tpId;
  }
  function renderSafety(): void {
    ($("safetyStatus") as HTMLElement).textContent = `State: ${safety.state} | Identified: ${safety.supplyIdentified} | Isolated: ${safety.isolated} | Verified: ${safety.verified}`;
  }
  function renderSymptom(): void { ($("symptom") as HTMLElement).textContent = "Symptom: " + scenario.initialSymptoms.join(" "); }
  function renderMeterDisplay(text: string): void { ($("meterDisplay") as HTMLElement).textContent = text; }
  function renderLog(): void {
    ($("log") as HTMLElement).textContent = attempt.actionLog.map((e) => `${e.timestamp.slice(11, 19)} ${e.type} ${JSON.stringify(e.payload)}`).join("\n");
  }
  function renderScore(): void {
    if (!attempt.score) { ($("score") as HTMLElement).textContent = "Not scored yet"; return; }
    const sc = attempt.score;
    ($("score") as HTMLElement).textContent = `Diagnosis ${sc.diagnosis}/${sc.maxDiagnosis}, Method ${sc.method}/${sc.maxMethod}, Safety ${sc.safety}/${sc.maxSafety}, Total ${sc.total}/100`;
  }

  // populate probes
  const redSel = $("redProbe") as HTMLSelectElement;
  const blackSel = $("blackProbe") as HTMLSelectElement;
  for (const tp of scenario.circuit.testPoints) {
    const o1 = document.createElement("option"); o1.value = tp.id; o1.textContent = `${tp.id} - ${tp.label}`; redSel.appendChild(o1);
    const o2 = document.createElement("option"); o2.value = tp.id; o2.textContent = `${tp.id} - ${tp.label}`; blackSel.appendChild(o2);
  }
  blackSel.value = "TP0";
  const diagComp = $("diagComponent") as HTMLSelectElement;
  for (const c of scenario.circuit.components) {
    const o = document.createElement("option"); o.value = c.id; o.textContent = `${c.id} - ${c.label}`; diagComp.appendChild(o);
  }

  function snapshot(): Record<string, unknown> {
    const val = (id: string) => ($(id) as HTMLSelectElement | HTMLTextAreaElement | null)?.value;
    return {
      sessionId: scenario.scenarioId,
      scenarioId: scenario.scenarioId,
      scenarioVersion: scenario.version,
      updatedAt: new Date().toISOString(),
      sourcesEnabled,
      safety: {
        state: safety.state,
        supplyIdentified: safety.supplyIdentified,
        isolated: safety.isolated,
        verified: safety.verified,
        events: safety.events,
      },
      circuit: {
        components: circuit.components.map((c) => ({
          ...c,
          nodes: [c.nodes[0], c.nodes[1]] as [string, string],
          params: { ...c.params },
          state: { ...c.state },
        })),
        appliedFaults: [...circuit.appliedFaults],
      },
      attempt,
      ui: {
        meterMode: val("meterMode"),
        redProbe: redSel.value,
        blackProbe: blackSel.value,
        diagComponent: val("diagComponent"),
        diagFault: val("diagFault"),
        diagNotes: val("diagNotes"),
      },
    };
  }

  function persist(): void {
    if (restoring) return;
    const saveStatus = document.getElementById("saveStatus") as HTMLElement | null;
    if (saveStatus) { saveStatus.textContent = "Saving…"; saveStatus.classList.add("is-saving"); }
    saveLabSession(snapshot()).catch((e) => console.warn("session save failed", e));
    window.setTimeout(() => {
      if (saveStatus) { saveStatus.textContent = "Saved"; saveStatus.classList.remove("is-saving"); }
    }, 350);
  }

  function restoreSession(s: any): void {
    if (typeof s.sourcesEnabled === "boolean") sourcesEnabled = s.sourcesEnabled;
    if (s.safety) {
      safety.state = s.safety.state ?? "energised";
      safety.supplyIdentified = !!s.safety.supplyIdentified;
      safety.isolated = !!s.safety.isolated;
      safety.verified = !!s.safety.verified;
      safety.events = Array.isArray(s.safety.events) ? s.safety.events : [];
    }
    if (s.circuit?.components) {
      for (const saved of s.circuit.components) {
        const idx = circuit.components.findIndex((c) => c.id === saved.id);
        if (idx === -1) continue;
        circuit.components[idx] = {
          ...saved,
          nodes: [saved.nodes[0], saved.nodes[1]],
          params: { ...(saved.params ?? {}) },
          state: { ...(saved.state ?? {}) },
        };
      }
      circuit.appliedFaults = new Set(Array.isArray(s.circuit.appliedFaults) ? s.circuit.appliedFaults : []);
    }
    if (s.attempt) {
      attempt = s.attempt;
      attempt.actionLog = Array.isArray(attempt.actionLog) ? attempt.actionLog : [];
      attempt.measurements = Array.isArray(attempt.measurements) ? attempt.measurements : [];
      attempt.safetyEvents = Array.isArray(attempt.safetyEvents) ? attempt.safetyEvents : [];
    }
    if (s.ui) {
      const set = (id: string, v: unknown) => {
        const el = $(id) as HTMLSelectElement | HTMLTextAreaElement | null;
        if (el && typeof v === "string") el.value = v;
      };
      set("meterMode", s.ui.meterMode);
      set("redProbe", s.ui.redProbe);
      set("blackProbe", s.ui.blackProbe);
      set("diagComponent", s.ui.diagComponent);
      set("diagFault", s.ui.diagFault);
      set("diagNotes", s.ui.diagNotes);
    }
    renderSafety();
    renderCircuit();
    renderLog();
    renderScore();
  }

  function renderCircuit(): void {
    const svg = $("circuit") as unknown as SVGSVGElement;
    const sw = circuit.components.find((c) => c.id === "sw1");
    const fuse = circuit.components.find((c) => c.id === "fuse1");
    const lampOn = (() => {
      try { const r = solveCircuit(circuit, { sourcesEnabled }); return sourcesEnabled && (r.nodeVoltages["n3"] ?? 0) > 10; } catch { return false; }
    })();
    const swClosed = sw?.state.closed !== false;
    const fuseBlown = fuse?.state.blown === true;
    const flowing = sourcesEnabled && !fuseBlown && swClosed;

    // A conventional series loop: battery on the left leg (positive up), the
    // fuse, switch and lamp on the top rail, and an earth ground at the
    // battery's negative terminal. Drawn with textbook symbols.
    const topY = 70;
    const bottomY = 230;
    const batX = 90;
    const n1X = 90; // battery positive / TP1
    const n2X = 250; // fuse output / switch input / TP2
    const n3X = 420; // switch output / lamp input / TP3
    const lampX = 500;
    const rightX = 530;

    const p: string[] = [];

    // Battery (left leg): long plate (+) above short plate (−). The helper
    // draws its own leads, so the symbol is complete on this leg.
    const batMidY = (topY + bottomY) / 2;
    p.push(battery(batX, topY, batX, bottomY));
    p.push(text(batX - 18, batMidY - 6, "+", { color: SOURCE, size: 13, weight: 700 }));
    p.push(text(batX - 18, batMidY + 8, "−", { color: SOURCE, size: 13, weight: 700 }));
    p.push(text(batX + 20, batMidY, "12 V", { color: COMPONENT, size: 11, anchor: "start" }));

    // Top rail: n1 → fuse → n2 → switch → n3 → lamp → right leg.
    p.push(wire(n1X, topY, 140, topY));
    p.push(fuseSymbol(140, topY, 210, topY, { blown: fuseBlown }));
    p.push(text(175, topY + 26, fuseBlown ? "FUSE (open)" : "FUSE 5 A", { color: fuseBlown ? ERROR : COMPONENT, size: 10 }));
    p.push(wire(210, topY, n2X, topY));
    p.push(wire(n2X, topY, 310, topY));
    p.push(switchSymbol(310, topY, 390, topY, swClosed));
    p.push(text(350, topY + 26, swClosed ? "S1 (closed)" : "S1 (open)", { color: DIM, size: 10 }));
    p.push(wire(390, topY, n3X, topY));
    p.push(wire(n3X, topY, lampX - 30, topY));
    p.push(lamp(lampX, topY, 30, { on: lampOn }));
    p.push(text(lampX, topY + 50, "LAMP 12 V 21 W", { color: COMPONENT, size: 10 }));
    p.push(wire(lampX + 30, topY, rightX, topY));

    // Right leg and return rail back to the battery negative.
    p.push(wire(rightX, topY, rightX, bottomY));
    p.push(wire(rightX, bottomY, batX, bottomY));

    // Earth ground at n0.
    p.push(ground(batX, bottomY));

    // Conventional current on the right leg.
    p.push(currentArrow(rightX + 16, 120, rightX + 16, 200, { label: flowing ? "I" : "I = 0", color: flowing ? CURRENT : DIM }));

    // Test points (measurement nodes).
    const tp = (x: number, y: number, label: string, dx = 0, dy = -14, anchor: "start" | "middle" | "end" = "middle") => {
      p.push(`<circle cx="${x}" cy="${y}" r="4.5" fill="#f2a900"/>`);
      p.push(text(x + dx, y + dy, label, { color: "#f2a900", size: 11, anchor }));
    };
    tp(n1X, topY, "TP1");
    tp(n2X, topY, "TP2");
    tp(n3X, topY, "TP3");
    tp(batX, bottomY, "TP0", -16, 4, "end");

    // Status line.
    p.push(text(20, 280, `Sources: ${sourcesEnabled ? "ENERGISED" : "ISOLATED"} · Switch: ${swClosed ? "CLOSED" : "OPEN"} · Fuse: ${fuseBlown ? "BLOWN/OPEN" : "INTACT"} · Lamp: ${lampOn ? "ON" : "OFF"}`, { color: DIM, size: 12, anchor: "start" }));

    svg.setAttribute("viewBox", "0 0 640 300");
    svg.innerHTML = p.join("");
    const setPill = (id: string, text: string) => { const el = document.getElementById(id); if (el) el.textContent = text; };
    setPill("pillSources", "Sources: " + (sourcesEnabled ? "ENERGISED" : "ISOLATED"));
    setPill("pillSwitch", "Switch: " + (swClosed ? "CLOSED" : "OPEN"));
    setPill("pillFuse", "Fuse: " + (fuseBlown ? "OPEN" : "INTACT"));
    setPill("pillLamp", "Lamp: " + (lampOn ? "ON" : "OFF"));
    const res = solveCircuit(circuit, { sourcesEnabled });
    const nv = res.ok ? res.nodeVoltages : {};
    ($("nodeVoltages") as HTMLElement).textContent = `TP1(n1)=${(nv["n1"]??0).toFixed(3)} V  TP2(n2)=${(nv["n2"]??0).toFixed(3)} V  TP3(n3)=${(nv["n3"]??0).toFixed(3)} V  TP0(n0)=0 V`;
  }

  // event wiring
  ($("identifySupply") as HTMLElement).addEventListener("click", () => { safety.identifySupply({ componentId: "bat1" }); logEvent("supply_identified", { componentId: "bat1" }); renderSafety(); persist(); });
  ($("isolateSupply") as HTMLElement).addEventListener("click", () => { safety.isolateSupply({}); sourcesEnabled = false; logEvent("supply_isolated", {}); renderSafety(); renderCircuit(); persist(); });
  ($("verifyIsolation") as HTMLElement).addEventListener("click", () => {
    const vals: number[] = [];
    for (const tp of ["TP1", "TP2", "TP3"]) {
      const r = measureVoltageDC(circuit, tpNodeId(tp), tpNodeId("TP0"), sourcesEnabled);
      if (r.valid && r.value !== null) vals.push(r.value);
    }
    const ok = safety.verifyIsolation(vals.length ? vals : [999]);
    logEvent("isolation_verified", { measured: vals, result: ok });
    renderSafety();
    persist();
  });
  ($("reenergise") as HTMLElement).addEventListener("click", () => { sourcesEnabled = true; safety.state = "energised"; safety.isolated = false; safety.verified = false; logEvent("scenario_opened", { action: "reenergised" }); renderSafety(); renderCircuit(); persist(); });
  ($("toggleSwitch") as HTMLElement).addEventListener("click", () => { const comp = circuit.components.find((c) => c.id === "sw1")!; const nowClosed = !comp.state.closed; toggleSwitch(circuit, "sw1", nowClosed); logEvent("switch_toggled", { closed: nowClosed }); renderCircuit(); persist(); });
  ($("replaceFuse") as HTMLElement).addEventListener("click", () => {
    const newComp = { id: "fuse1", type: "fuse", label: "Fuse 5 A (new)", nodes: ["n1", "n2"] as [string, string], params: { resistance: 0.1 }, state: {} };
    replaceComponent(circuit, "fuse1", newComp as any);
    circuit.appliedFaults.delete(scenario.fault.id);
    logEvent("repair_performed", { componentId: "fuse1", action: "replace" });
    renderCircuit();
    persist();
  });
  ($("inspectFuse") as HTMLElement).addEventListener("click", () => { logEvent("component_inspected", { componentId: "fuse1" }); persist(); });

  ($("measure") as HTMLElement).addEventListener("click", () => {
    const mode = ($("meterMode") as HTMLSelectElement).value;
    const redTp = (redSel as HTMLSelectElement).value;
    const blackTp = (blackSel as HTMLSelectElement).value;
    const redNode = tpNodeId(redTp);
    const blackNode = tpNodeId(blackTp);
    if (mode === "voltage") {
      const r = measureVoltageDC(circuit, redNode, blackNode, sourcesEnabled);
      let display = "---";
      if (r.valid && r.value !== null) {
        display = r.value.toFixed(3) + " V";
        logEvent("voltage_measured", { redPoint: redTp, blackPoint: blackTp, value: r.value });
        const repaired = circuit.components.find((c) => c.id === "fuse1")?.label.includes("new");
        if (repaired && sourcesEnabled && redTp === "TP3" && blackTp === "TP0" && r.value > 10) logEvent("verification_measured", { redPoint: redTp, blackPoint: blackTp, value: r.value });
      } else display = "INVALID";
      renderMeterDisplay(display);
      attempt.measurements.push({ id: "m-" + Math.random().toString(36).slice(2, 8), timestamp: new Date().toISOString(), mode: "voltage", redPoint: redTp, blackPoint: blackTp, value: r.value, unit: "V", display, valid: r.valid, reason: r.reason });
    } else if (mode === "resistance") {
      if (!safety.canMeasureResistance()) {
        safety.recordUnsafeMeasurement({ redPoint: redTp, blackPoint: blackTp, mode: "resistance" });
        logEvent("unsafe_measurement_attempt", { redPoint: redTp, blackPoint: blackTp, mode: "resistance" });
        renderMeterDisplay("UNSAFE"); ($("meterNote") as HTMLElement).textContent = "Resistance measurement rejected: isolate and verify first."; return;
      }
      const r = measureResistance(circuit, redNode, blackNode);
      let display = "---";
      if (!r.valid) display = "ERR";
      else if (r.overload || r.value === null) display = "OL";
      else display = r.value.toFixed(2) + " Ω";
      renderMeterDisplay(display);
      logEvent("resistance_measured", { redPoint: redTp, blackPoint: blackTp, value: r.value, overload: r.overload });
      attempt.measurements.push({ id: "m-" + Math.random().toString(36).slice(2, 8), timestamp: new Date().toISOString(), mode: "resistance", redPoint: redTp, blackPoint: blackTp, value: r.value, unit: "Ω", display, valid: r.valid, reason: r.reason });
      ($("meterNote") as HTMLElement).textContent = `Meter input impedance ${METER_INPUT_IMPEDANCE_OHMS / 1e6} MΩ (voltage mode).`;
    } else if (mode === "continuity") {
      if (!safety.canMeasureContinuity()) {
        safety.recordUnsafeMeasurement({ redPoint: redTp, blackPoint: blackTp, mode: "continuity" });
        logEvent("unsafe_measurement_attempt", { redPoint: redTp, blackPoint: blackTp, mode: "continuity" });
        renderMeterDisplay("UNSAFE"); ($("meterNote") as HTMLElement).textContent = "Continuity measurement rejected: isolate and verify first."; return;
      }
      const r = measureContinuity(circuit, redNode, blackNode);
      let display = "---";
      if (!r.valid) display = "ERR";
      else if (r.overload || r.resistance === null) display = "OL (open)";
      else display = r.resistance.toFixed(2) + " Ω " + (r.beep ? "BEEP" : "no beep");
      renderMeterDisplay(display);
      logEvent("continuity_measured", { redPoint: redTp, blackPoint: blackTp, resistance: r.resistance, beep: r.beep });
      attempt.measurements.push({ id: "m-" + Math.random().toString(36).slice(2, 8), timestamp: new Date().toISOString(), mode: "continuity", redPoint: redTp, blackPoint: blackTp, value: r.resistance, unit: "Ω", display, valid: r.valid, reason: r.reason });
    }
    persist();
  });

  ($("measureAll") as HTMLElement).addEventListener("click", () => {
    const pts = ["TP1", "TP2", "TP3"];
    const vals: string[] = [];
    for (const tp of pts) {
      const r = measureVoltageDC(circuit, tpNodeId(tp), tpNodeId("TP0"), sourcesEnabled);
      vals.push(`${tp}=${r.valid && r.value !== null ? r.value.toFixed(3) : "ERR"} V`);
      if (r.valid && r.value !== null) {
        logEvent("voltage_measured", { redPoint: tp, blackPoint: "TP0", value: r.value, bulk: true });
        attempt.measurements.push({ id: "m-" + Math.random().toString(36).slice(2, 8), timestamp: new Date().toISOString(), mode: "voltage", redPoint: tp, blackPoint: "TP0", value: r.value, unit: "V", display: r.value.toFixed(3) + " V", valid: true });
      }
    }
    renderMeterDisplay(vals.join("  "));
    renderLog();
    persist();
  });

  ($("submitDiagnosis") as HTMLElement).addEventListener("click", () => {
    const compId = ($("diagComponent") as HTMLSelectElement).value;
    const faultType = ($("diagFault") as HTMLSelectElement).value;
    const notes = ($("diagNotes") as HTMLTextAreaElement).value;
    attempt.diagnosis = { componentId: compId, faultType, notes };
    logEvent("diagnosis_submitted", { componentId: compId, faultType, notes });
    attempt.score = scoreAttempt(scenario, attempt);
    renderScore();
    for (const spec of engineeringCompetencies) {
      if (spec.simulatedSources.includes(scenario.scenarioId)) {
        void recordSimulatedEvidence(spec.id, {
          type: "attempt",
          ref: attempt.attemptId,
          detail: `Diagnosis submitted in ${scenario.scenarioId} (score ${attempt.score.total}/${attempt.score.maxDiagnosis + attempt.score.maxMethod + attempt.score.maxSafety})`,
        });
      }
    }
    saveAttempt(attempt).catch((e) => console.warn("save failed", e));
    persist();
  });

  ($("exportAttempt") as HTMLElement).addEventListener("click", () => {
    attempt.completedAt = new Date().toISOString();
    attempt.status = "completed";
    attempt.verificationPassed = attempt.measurements.some((m) => m.mode === "voltage" && m.value !== null && Math.abs(m.value - 12) < 0.5 && m.redPoint === "TP3");
    if (attempt.verificationPassed && !attempt.actionLog.some((e) => e.type === "verification_measured")) logEvent("verification_measured", { auto: true });
    attempt.score = scoreAttempt(scenario, attempt);
    renderScore();
    saveAttempt(attempt).catch((e) => console.warn("save failed", e));
    deleteLabSession(scenario.scenarioId).catch((e) => console.warn("session cleanup failed", e));
    const blob = new Blob([JSON.stringify(attempt, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `attempt-${attempt.attemptId}.json`; a.click();
    URL.revokeObjectURL(url);
    logEvent("scenario_completed", { exported: true });
    try {
      markLabComplete("lamp-12v-open-fuse");
    } catch {}
  });

  ($("showLog") as HTMLElement).addEventListener("click", () => {
    const el = $("log") as HTMLElement;
    el.style.display = el.style.display === "none" ? "block" : "none";
    renderLog();
  });

  // Persist UI selections so a resumed session restores the learner's context.
  for (const id of ["meterMode", "redProbe", "blackProbe", "diagComponent", "diagFault"]) {
    ($(id) as HTMLElement).addEventListener("change", () => persist());
  }
  ($("diagNotes") as HTMLElement).addEventListener("input", () => persist());

  ($("startOver") as HTMLElement).addEventListener("click", async () => {
    if (!confirm("Start over? Measurements, safety steps and notes for this lab will be cleared.")) return;
    try { await deleteLabSession(scenario.scenarioId); } catch (e) { console.warn("session delete failed", e); }
    window.location.reload();
  });

  renderSymptom();
  renderSafety();
  renderCircuit();
  renderMeterDisplay("---");
  renderLog();

  // Resume an in-progress session only if it matches this scenario version.
  void (async () => {
    try {
      const saved = await getLabSession(scenario.scenarioId);
      if (shouldResumeSession(saved, scenario.version)) {
        restoreSession(saved);
        const notice = $("resumeNotice");
        notice.style.display = "block";
        ($("resumeText") as HTMLElement).textContent =
          `Resumed in-progress session saved ${new Date(saved.updatedAt).toLocaleString()}.`;
        restoring = false;
        return;
      }
    } catch (e) {
      console.warn("session restore failed", e);
    }
    restoring = false;
    logEvent("scenario_opened", { scenarioId: scenario.scenarioId });
    persist();
  })();
}