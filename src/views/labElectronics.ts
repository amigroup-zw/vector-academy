import { buildRuntimeCircuit } from "../../engine/circuit";
import { solveCircuit } from "../../engine/solver";
import { measureVoltageDC } from "../../engine/multimeter";
import type { CircuitDefinition, ComponentId, NodeId } from "../../engine/types";

/*--------------------------------------------------------------
  Types — pure data, no UI or DOM dependencies
--------------------------------------------------------------*/
export interface LabComponent {
  id: ComponentId;
  type: "vsource" | "battery" | "resistor" | "ground" | "switch" | "lamp" | "wire";
  label: string;
  x: number;
  y: number;
  nodes: [NodeId, NodeId];
  params: Record<string, number | string | boolean>;
  state: Record<string, any>;
}

/**
 * Builds the circuit definition the solver will solve, from the components
 * the learner has placed on the canvas.
 *
 * This is deliberately a pure function of its inputs so that it can be
 * tested. A ground symbol is a bond: it ties its own node to the reference
 * node, and it is emitted as an ideal wire because the solver unions the
 * nodes of a wire. Dropping the ground instead leaves the bonded node
 * floating, the circuit carries no current, and every Ohm's law result the
 * learner records is wrong.
 */
export function buildLabCircuitDefinition(
  components: LabComponent[],
  nodes: NodeId[],
  groundNode: NodeId,
): CircuitDefinition {
  const comps: CircuitDefinition["components"] = [];
  for (const c of components) {
    if (c.type === "vsource" || c.type === "battery") {
      comps.push({
        id: c.id,
        type: "battery",
        label: c.label,
        nodes: c.nodes,
        params: { voltage: Number(c.params.voltage) || 12, internalResistance: 0.01 },
        initialState: {},
      });
    } else if (c.type === "resistor") {
      comps.push({
        id: c.id,
        type: "resistor",
        label: c.label,
        nodes: c.nodes,
        params: { resistance: Number(c.params.resistance) || 100 },
        initialState: {},
      });
    } else if (c.type === "lamp") {
      comps.push({
        id: c.id,
        type: "lamp",
        label: c.label,
        nodes: c.nodes,
        params: { nominalVoltage: 12, nominalPower: 21 },
        initialState: {},
      });
    } else if (c.type === "switch") {
      comps.push({
        id: c.id,
        type: "switch",
        label: c.label,
        nodes: c.nodes,
        params: {},
        initialState: { closed: c.state.closed !== false },
      });
    } else if (c.type === "wire" || c.type === "ground") {
      // A ground symbol is a bond to the reference node; both are emitted as
      // ideal wires, which the solver unions.
      comps.push({
        id: c.id,
        type: "wire",
        label: c.label,
        nodes: c.nodes,
        params: {},
        initialState: {},
      });
    }
  }
  return { id: "elab-circuit", nodes, groundNode, components: comps, testPoints: [] };
}

interface LabPrediction {
  voltage: string | undefined;
  current: string | undefined;
  notes: string | undefined;
  timestamp: string;
}

interface LabCalculation {
  id: string;
  equation: string;
  values: string;
  result: string;
  units: string;
  timestamp: string;
}

interface LabInvestigation {
  done: boolean;
  hypothesis: string;
  test: string;
  outcome: string;
}

interface LabTransfer {
  answer: string;
  done: boolean;
}

interface LabState {
  components: LabComponent[];
  nodes: NodeId[];
  groundNode: NodeId;
  nextId: number;
  mode: "ohms-law";
  stage: number;
  predictions: LabPrediction[];
  calculations: LabCalculation[];
  investigation: LabInvestigation;
  transfer: LabTransfer;
  notebook: Array<{ id: string; time: string; type: string; content: string }>;
  savedName: string;
}

function uid(prefix: string) { return prefix + "-" + Math.random().toString(36).slice(2, 8); }

/*--------------------------------------------------------------
  Entry point — render the complete source-grounded lab
--------------------------------------------------------------*/
export function renderElectronicsLab(container: HTMLElement): void {
  const state: LabState = {
    components: [],
    nodes: ["n0", "n1", "n2"],
    groundNode: "n0",
    nextId: 1,
    mode: "ohms-law",
    stage: 0,
    predictions: [],
    calculations: [],
    investigation: { done: false, hypothesis: "", test: "", outcome: "" },
    transfer: { answer: "", done: false },
    notebook: [],
    savedName: "ohms-law-" + Date.now().toString(36),
  };

  // Initial ground node
  state.components.push({
    id: "gnd1", type: "ground", label: "GND", x: 340, y: 180,
    nodes: ["n0", "n0"], params: {}, state: {},
  });

  // ======================== HTML STRUCTURE ========================
  container.innerHTML = `
    <section class="lab-page">
      <!-- Header -->
      <header class="lab-header">
        <div class="lab-brand">
          <img src="/logo-v.png" class="lab-logo" alt="Vector" width="46" height="31" decoding="async" />
          <div class="lab-text">
            <span class="eyebrow">Electronics Laboratory · Source-Grounded</span>
            <h1 class="lab-title">Vector Electronics Lab 001 — Ohm's Law Investigation</h1>
            <p class="lab-sub">Source: Electronics Laboratory.pdf (DOC-169FE0480D71) · SIMULATED via MNA Solver · Not physical measurements</p>
          </div>
        </div>
        <div class="lab-status">
          <span class="badge badge-info">SIMULATED</span>
          <span class="badge">Stage <span id="stageNum">${state.stage}</span> / 10</span>
          <a class="btn btn-ghost" href="#/labs">Exit lab</a>
        </div>
      </header>

      <!-- Main workspace -->
      <div class="lab-workspace">

        <!-- Left rail: workflow + components -->
        <aside class="lab-rail left">
          <section class="panel">
            <h3 class="panel-title">Workflow A → J</h3>
            <ol class="stage-list" id="stageList">
              <li class="stage-item stage-active"><strong>A</strong> Understand</li>
              <li class="stage-item"><strong>B</strong> Predict</li>
              <li class="stage-item"><strong>C</strong> Construct</li>
              <li class="stage-item"><strong>D</strong> Calculate</li>
              <li class="stage-item"><strong>E</strong> Experiment</li>
              <li class="stage-item"><strong>F</strong> Measure</li>
              <li class="stage-item"><strong>G</strong> Compare & Interpret</li>
              <li class="stage-item"><strong>H</strong> Investigate</li>
              <li class="stage-item"><strong>I</strong> Document</li>
              <li class="stage-item"><strong>J</strong> Transfer</li>
            </ol>
            <button class="btn btn-primary" id="nextStage">Next Stage →</button>
          </section>

          <section class="panel">
            <h3 class="panel-title">Component Library</h3>
            <div class="btn-group">
              <button class="btn btn-success" id="loadDefault">⚡ Load Default Circuit (12V → 330Ω → GND)</button>
              <button class="btn" data-add="vsource">DC Voltage Source</button>
              <button class="btn" data-add="resistor">Resistor</button>
              <button class="btn" data-add="ground">Ground</button>
            </div>
          </section>

          <section class="panel">
            <h3 class="panel-title">Simulation</h3>
            <div class="btn-group">
              <button class="btn btn-primary" id="runSim">▶ Run Simulation (MNA Solver)</button>
              <button class="btn btn-ghost" id="clearAll">Clear All</button>
              <button class="btn btn-ghost" id="addNote">Add Notebook Entry</button>
            </div>
            <div class="sim-status" id="simStatus">Ready. Circuit not yet solved.</div>
          </section>
        </aside>

        <!-- Center: circuit canvas -->
        <section class="lab-canvas-panel">
          <div class="canvas-card">
            <div class="canvas-header">
              <span class="eyebrow small">Interactive Circuit Canvas</span>
              <span class="badge badge-info" id="solverBadge">MNA Solver</span>
            </div>
            <div class="canvas-wrap">
              <svg id="ecanvas" viewBox="0 0 800 420" class="canvas-svg"></svg>
            </div>
            <div class="canvas-footer" id="resultsDisplay">No simulation run yet.</div>
          </div>
        </section>

        <!-- Right rail: measurements + results + report -->
        <aside class="lab-rail right">

          <section class="panel" id="panelPredict">
            <h3 class="panel-title">🔮 B. Predictions</h3>
            <p class="panel-hint">Record expected voltage/current BEFORE running simulation.</p>
            <div class="field">
              <label class="field-label">Expected V across resistor (V)</label>
              <input class="field-input" id="predV" placeholder="e.g. 12"/>
            </div>
            <div class="field">
              <label class="field-label">Expected I through resistor (A)</label>
              <input class="field-input" id="predI" placeholder="e.g. 0.03636"/>
            </div>
            <div class="field">
              <label class="field-label">Notes / assumptions</label>
              <textarea class="field-textarea" id="predNotes" rows="2" placeholder="e.g. V=IR, linear resistor"></textarea>
            </div>
            <button class="btn btn-success" id="savePred">💾 Save Prediction</button>
            <div class="history" id="predHist">No predictions yet.</div>
          </section>

          <section class="panel" id="panelCalc">
            <h3 class="panel-title">📝 D. Calculations</h3>
            <p class="panel-hint">Use I = V/R. Track units throughout.</p>
            <div class="field">
              <label class="field-label">Equation</label>
              <input class="field-input" id="calcEq" value="I = V/R"/>
            </div>
            <div class="field">
              <label class="field-label">Values / Units</label>
              <input class="field-input" id="calcVals" placeholder="e.g. V=12, R=330"/>
            </div>
            <div class="field">
              <label class="field-label">Result</label>
              <input class="field-input" id="calcRes" placeholder="e.g. 0.03636 A"/>
            </div>
            <button class="btn btn-success" id="saveCalc">💾 Record Calculation</button>
            <div class="history" id="calcList">No calculations recorded.</div>
          </section>

          <section class="panel" id="panelMeasure">
            <h3 class="panel-title">📏 F. Virtual Multimeter (SIMULATED)</h3>
            <p class="panel-hint">Measurements derived from solved circuit — SIMULATED, not physical.</p>
            <div class="field">
              <label class="field-label">Mode</label>
              <select class="field-select" id="mmode">
                <option value="voltage">DC Voltage (V)</option>
                <option value="resistance">Resistance (Ω)</option>
                <option value="continuity">Continuity</option>
              </select>
            </div>
            <div class="field">
              <label class="field-label">Red probe node</label>
              <input class="field-input" id="redn" placeholder="n1"/>
            </div>
            <div class="field">
              <label class="field-label">Black probe node</label>
              <input class="field-input" id="blackn" placeholder="n0"/>
            </div>
            <button class="btn btn-primary" id="mmeasure">📏 Measure</button>
            <div class="meter-readout" id="mdisp">---</div>
          </section>

          <section class="panel" id="panelCompare">
            <h3 class="panel-title">⚖️ G. Compare & Interpret</h3>
            <p class="panel-hint">Distinguish Predicted / Calculated / Simulated / Measured.</p>
            <div class="compare-table">
              <div class="compare-row"><span class="compare-label">Predicted V:</span> <span id="cPredV">—</span> V</div>
              <div class="compare-row"><span class="compare-label">Predicted I:</span> <span id="cPredI">—</span> A</div>
              <div class="compare-row"><span class="compare-label">Calculated V:</span> <span id="cCalcV">—</span> V</div>
              <div class="compare-row"><span class="compare-label">Calculated I:</span> <span id="cCalcI">—</span> A</div>
              <div class="compare-row"><span class="compare-label">Simulated V:</span> <span id="cSimV">—</span> V</div>
              <div class="compare-row"><span class="compare-label">Simulated I:</span> <span id="cSimI">—</span> A</div>
              <div class="compare-row"><span class="compare-label">Measured V:</span> <span id="cMeasV">—</span> V</div>
            </div>
            <div class="compare-note">SIMULATED results are derived from the MNA solver, not physical instruments.</div>
          </section>

          <section class="panel" id="panelInvestigate">
            <h3 class="panel-title">🔍 H. Investigate</h3>
            <p class="panel-hint">Form a hypothesis, test it, document the outcome.</p>
            <div class="field">
              <label class="field-label">Hypothesis</label>
              <textarea class="field-textarea" id="invHyp" rows="2" placeholder="e.g. Changing R will change current proportionally"></textarea>
            </div>
            <div class="field">
              <label class="field-label">Test performed</label>
              <textarea class="field-textarea" id="invTest" rows="2" placeholder="e.g. Changed R to 660Ω and re-ran simulation"></textarea>
            </div>
            <div class="field">
              <label class="field-label">Outcome</label>
              <textarea class="field-textarea" id="invOut" rows="2" placeholder="e.g. Current decreased as expected"></textarea>
            </div>
            <button class="btn btn-warning" id="saveInv">💾 Save Investigation</button>
          </section>

          <section class="panel" id="panelTransfer">
            <h3 class="panel-title">🎯 J. Transfer Assessment</h3>
            <p class="panel-hint">Apply Ohm's law to an unfamiliar problem.</p>
            <div class="transfer-prompt">
              <strong>Problem:</strong> If R becomes 660Ω with the same 12V source, what current flows? (I = V/R)
            </div>
            <div class="field">
              <label class="field-label">Your answer (with units)</label>
              <input class="field-input" id="transAns" placeholder="e.g. 0.01818 A"/>
            </div>
            <button class="btn btn-primary" id="saveTrans">Submit Transfer Answer</button>
            <div id="transResult" class="small"></div>
          </section>

          <section class="panel" id="panelReport">
            <h3 class="panel-title">📄 I. Document (Report from Evidence)</h3>
            <p class="panel-hint">Report contains only actual evidence — nothing fabricated.</p>
            <div class="btn-group">
              <button class="btn btn-primary" id="genReport">📄 Generate Full Report</button>
              <button class="btn btn-ghost" id="saveExp">💾 Save Experiment</button>
              <button class="btn btn-ghost" id="loadExp">📂 Load Experiment</button>
            </div>
            <div class="notebook-log" id="notebookLog">Notebook entries will appear here.</div>
          </section>

        </aside>
      </div>

      <!-- Footer disclaimer -->
      <footer class="lab-footer">
        <p><strong>Disclaimer:</strong> All results are SIMULATED via the Vector MNA solver. Virtual instrument readings are NOT physical measurements and do not establish physical laboratory competence. Results traceable to circuit configuration and solver output. Source provenance: Electronics Laboratory.pdf (DOC-169FE0480D71).</p>
      </footer>
    </section>
  `;

  // ======================== DOM REFS ========================
  const $ = (id: string) => container.querySelector("#" + id) as HTMLElement | null;
  const svg = $("ecanvas") as unknown as SVGSVGElement;
  const els: Record<string, HTMLElement> = {};
  ["stageNum","stageList","simStatus","resultsDisplay","solverBadge",
   "predHist","calcList","mdisp","predV","predI","predNotes",
   "calcEq","calcVals","calcRes","calcList",
   "mmode","redn","blackn","cPredV","cPredI","cCalcV","cCalcI","cSimV","cSimI","cMeasV",
   "invHyp","invTest","invOut","transAns","transResult","notebookLog",
   "solverBadge"].forEach(k => { const el = $(k); if (el) els[k] = el; });

  // ======================== RENDER HELPERS ========================
  function renderNotebook(): void {
    if (!els["notebookLog"]) return;
    els["notebookLog"].innerHTML = state.notebook.slice(-20).map(e =>
      `<div class="nb-entry"><span class="nb-type">[${e.type}]</span> <span class="nb-time">${e.time.slice(11,19)}</span> ${e.content}</div>`
    ).join("");
  }

  function renderStageLabel(): void {
    if (els["stageNum"]) els["stageNum"].textContent = String(state.stage);
  }

  function renderStages(): void {
    const items = els["stageList"]?.querySelectorAll<HTMLElement>(".stage-item") ?? [];
    items.forEach((li, i) => {
      li.classList.toggle("stage-active", i === state.stage);
      li.classList.toggle("stage-done", i < state.stage);
      li.classList.toggle("stage-pending", i > state.stage);
    });
  }

  function renderPredHist(): void {
    if (!els["predHist"]) return;
    const h = state.predictions.map(p =>
      `<div class="nb-entry"><span class="nb-time">${p.timestamp.slice(11,19)}</span> V=${p.voltage || "?"} I=${p.current || "?"} ${p.notes || ""}</div>`
    ).join("");
    els["predHist"].innerHTML = h || '<span class="muted">No predictions yet</span>';
  }

  function renderCalcs(): void {
    if (!els["calcList"]) return;
    const c = state.calculations.map(x =>
      `<div class="nb-entry"><span class="nb-time">${x.timestamp.slice(11,19)}</span> ${x.equation} | ${x.values} → ${x.result} ${x.units}</div>`
    ).join("");
    els["calcList"].innerHTML = c || '<span class="muted">No calculations recorded</span>';
  }

  function renderCompare(): void {
    const p = state.predictions[state.predictions.length - 1];
    const c = state.calculations[state.calculations.length - 1];
    // The solver writes its node voltages and branch currents into the
    // results readout, not into the status line, so the comparison reads
    // them from there. The voltage across the resistor is the voltage of
    // its first node; the current is the current through the first
    // resistor, whichever it is.
    let simV = "—", simI = "—";
    const readout = els["resultsDisplay"]?.textContent ?? "";
    const vMatch = readout.match(/n1\s*=\s*(-?[\d.]+)\s*V/);
    const iMatch = readout.match(/I through (\w+)\s*=\s*(-?[\d.]+)\s*mA/);
    if (vMatch) simV = vMatch[1];
    if (iMatch) simI = iMatch[2];
    const measV = els["mdisp"]?.textContent ?? "---";

    if (els["cPredV"]) els["cPredV"].textContent = p?.voltage ?? "—";
    if (els["cPredI"]) els["cPredI"].textContent = p?.current ?? "—";
    if (els["cCalcV"]) els["cCalcV"].textContent = c?.result ?? "—";
    if (els["cCalcI"]) els["cCalcI"].textContent = c?.result ?? "—";
    if (els["cSimV"]) els["cSimV"].textContent = simV;
    if (els["cSimI"]) els["cSimI"].textContent = simI;
    if (els["cMeasV"]) els["cMeasV"].textContent = measV.endsWith(" V") ? measV : "—";
  }

  function render(): void {
    renderCircuitSVG();
    renderStageLabel();
    renderStages();
    renderPredHist();
    renderCalcs();
    renderCompare();
    renderNotebook();
  }

  /**
   * Draws the circuit as a schematic.
   *
   * The drawing is derived from the component list and the node topology, so
   * that what the learner sees is the circuit the solver will actually solve.
   * Every terminal is given a position; terminals that share a node are
   * joined by an orthogonal wire, and the view box is fitted to the drawn
   * content so the diagram fills the canvas at any width.
   */
  function renderCircuitSVG(): void {
    type Terminal = {
      x: number;
      y: number;
      node: string;
      label: string;
      dx: number;
      dy: number;
      anchor: "start" | "middle" | "end";
    };

    /**
     * Terminal positions of a component, relative to its authored position,
     * together with where the node label sits so that it never lands on top
     * of the component's own label.
     */
    const terminalsOf = (c: LabComponent): Terminal[] => {
      const [a, b] = c.nodes;
      if (c.type === "vsource" || c.type === "battery") {
        return [
          { x: c.x + 35, y: c.y, node: a, label: a, dx: 0, dy: -9, anchor: "middle" },
          { x: c.x + 35, y: c.y + 50, node: b, label: b, dx: 0, dy: 16, anchor: "middle" },
        ];
      }
      if (c.type === "resistor" || c.type === "switch") {
        return [
          { x: c.x, y: c.y + 14, node: a, label: a, dx: -9, dy: -7, anchor: "end" },
          { x: c.x + 70, y: c.y + 14, node: b, label: b, dx: 11, dy: -7, anchor: "start" },
        ];
      }
      if (c.type === "lamp") {
        return [
          { x: c.x + 35, y: c.y + 5, node: a, label: a, dx: 0, dy: -9, anchor: "middle" },
          { x: c.x + 35, y: c.y + 65, node: b, label: b, dx: 0, dy: 16, anchor: "middle" },
        ];
      }
      if (c.type === "ground") {
        // Both of a ground symbol's nodes are bonded to the same point, so
        // their labels are set either side of it.
        return [
          { x: c.x, y: c.y, node: a, label: a, dx: -9, dy: 4, anchor: "end" },
          { x: c.x, y: c.y, node: b, label: b, dx: 11, dy: 4, anchor: "start" },
        ];
      }
      return [];
    };

    const terminals: Terminal[] = [];
    for (const c of state.components) terminals.push(...terminalsOf(c));

    const byNode = new Map<string, Terminal[]>();
    for (const t of terminals) {
      if (!byNode.has(t.node)) byNode.set(t.node, []);
      byNode.get(t.node)!.push(t);
    }

    const parts: string[] = [];
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    const track = (x: number, y: number) => {
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    };

    // --- Wires ------------------------------------------------------------
    for (const [node, list] of byNode) {
      if (list.length < 2) continue;
      const sorted = [...list].sort((a, b) => a.x - b.x);
      for (let i = 1; i < sorted.length; i += 1) {
        const from = sorted[i - 1];
        const to = sorted[i];
        const midY = (from.y + to.y) / 2;
        parts.push(
          `<path d="M ${from.x} ${from.y} V ${midY} H ${to.x} V ${to.y}" fill="none" ` +
            `stroke="var(--slate-600)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`,
        );
        track(from.x, from.y);
        track(to.x, to.y);
      }
      // A junction dot wherever three or more terminals meet.
      if (sorted.length > 2) {
        for (const t of sorted) {
          parts.push(`<circle cx="${t.x}" cy="${t.y}" r="3.5" fill="var(--slate-600)"/>`);
        }
      }
      void node;
    }

    // --- Components -------------------------------------------------------
    for (const c of state.components) {
      if (c.type === "vsource" || c.type === "battery") {
        parts.push(
          `<rect x="${c.x}" y="${c.y}" width="70" height="50" rx="5" fill="var(--graphite-800)" stroke="var(--cyan)" stroke-width="2"/>`,
          `<text x="${c.x + 35}" y="${c.y + 21}" text-anchor="middle" fill="#fff" font-size="12" font-family="var(--font-mono)">V</text>`,
          `<text x="${c.x + 35}" y="${c.y + 39}" text-anchor="middle" fill="var(--cyan)" font-size="13" font-family="var(--font-mono)" font-weight="600">${c.params.voltage || 12}V</text>`,
        );
        track(c.x, c.y);
        track(c.x + 70, c.y + 50);
      } else if (c.type === "resistor") {
        parts.push(
          `<rect x="${c.x}" y="${c.y}" width="70" height="28" rx="4" fill="var(--graphite-800)" stroke="var(--signal-amber)" stroke-width="2"/>`,
          `<text x="${c.x + 35}" y="${c.y + 19}" text-anchor="middle" fill="#fff" font-size="12" font-family="var(--font-mono)">${c.params.resistance || 100}&#937;</text>`,
        );
        track(c.x, c.y);
        track(c.x + 70, c.y + 28);
      } else if (c.type === "switch") {
        parts.push(
          `<rect x="${c.x}" y="${c.y}" width="70" height="28" rx="4" fill="var(--graphite-800)" stroke="var(--slate-600)" stroke-width="2"/>`,
          `<text x="${c.x + 35}" y="${c.y + 19}" text-anchor="middle" fill="#fff" font-size="12" font-family="var(--font-mono)">SW</text>`,
        );
        track(c.x, c.y);
        track(c.x + 70, c.y + 28);
      } else if (c.type === "lamp") {
        parts.push(
          `<circle cx="${c.x + 35}" cy="${c.y + 35}" r="30" fill="var(--graphite-800)" stroke="var(--signal-amber)" stroke-width="2"/>`,
          `<text x="${c.x + 35}" y="${c.y + 40}" text-anchor="middle" fill="#fff" font-size="12" font-family="var(--font-mono)">LAMP</text>`,
        );
        track(c.x, c.y);
        track(c.x + 70, c.y + 70);
      } else if (c.type === "ground") {
        // The classic three-bar ground symbol.
        parts.push(
          `<line x1="${c.x}" y1="${c.y}" x2="${c.x}" y2="${c.y + 14}" stroke="var(--slate-600)" stroke-width="2.5"/>`,
          `<line x1="${c.x - 11}" y1="${c.y + 14}" x2="${c.x + 11}" y2="${c.y + 14}" stroke="var(--slate-600)" stroke-width="2.5"/>`,
          `<line x1="${c.x - 7}" y1="${c.y + 18}" x2="${c.x + 7}" y2="${c.y + 18}" stroke="var(--slate-600)" stroke-width="2.5"/>`,
          `<line x1="${c.x - 3}" y1="${c.y + 22}" x2="${c.x + 3}" y2="${c.y + 22}" stroke="var(--slate-600)" stroke-width="2.5"/>`,
        );
        track(c.x - 11, c.y);
        track(c.x + 11, c.y + 22);
      }
    }

    // --- Node labels ------------------------------------------------------
    for (const t of terminals) {
      parts.push(
        `<circle cx="${t.x}" cy="${t.y}" r="3" fill="var(--cyan)"/>`,
        `<text x="${t.x + t.dx}" y="${t.y + t.dy}" text-anchor="${t.anchor}" ` +
          `fill="var(--slate-400)" font-size="11" font-family="var(--font-mono)">${t.label}</text>`,
      );
      track(t.x, t.y);
    }

    // --- Assemble ---------------------------------------------------------
    if (!parts.length) {
      svg.innerHTML = `
        <text x="24" y="48" fill="var(--slate-400)" font-size="13" font-family="var(--font-mono)">
          No components placed. Load the default circuit or add a component.
        </text>`;
      svg.setAttribute("viewBox", "0 0 800 420");
      return;
    }

    const pad = 26;
    const vbX = Math.round(minX - pad);
    const vbY = Math.round(minY - pad);
    const vbW = Math.round(maxX - minX + pad * 2);
    const vbH = Math.round(maxY - minY + pad * 2);
    svg.setAttribute("viewBox", `${vbX} ${vbY} ${vbW} ${vbH}`);
    svg.innerHTML = parts.join("\n      ");
  }

  function buildCircuitDef(): CircuitDefinition {
    return buildLabCircuitDefinition(state.components, state.nodes, state.groundNode);
  }

  function addNotebook(type: string, content: string): void {
    state.notebook.push({ id: uid("nb"), time: new Date().toISOString(), type, content });
    renderNotebook();
  }

  // ======================== EVENT HANDLERS ========================

  $("loadDefault")?.addEventListener("click", () => {
    state.components = [];
    state.components.push({
      id: "v1", type: "vsource", label: "V1 (12V)", x: 100, y: 120,
      nodes: ["n1", "n0"], params: { voltage: 12 }, state: {}
    });
    state.components.push({
      id: "r1", type: "resistor", label: "R1", x: 260, y: 120,
      nodes: ["n1", "n2"], params: { resistance: 330 }, state: {}
    });
    state.components.push({
      id: "gnd1", type: "ground", label: "GND", x: 420, y: 200,
      nodes: ["n2", "n0"], params: {}, state: {}
    });
    state.nodes = ["n0", "n1", "n2"];
    state.groundNode = "n0";
    state.stage = 0;
    renderStages();
    render();
    addNotebook("SETUP", "Loaded default Ohm's Law circuit: 12V → 330Ω → Ground");
  });

  $("nextStage")?.addEventListener("click", () => {
    if (state.stage < 10) state.stage++;
    renderStages();
    renderStageLabel();
    addNotebook("STAGE", `Advanced to stage ${state.stage}`);
  });

  $("savePred")?.addEventListener("click", () => {
    const v = ($("predV") as HTMLInputElement)?.value;
    const i = ($("predI") as HTMLInputElement)?.value;
    const n = ($("predNotes") as HTMLTextAreaElement)?.value;
    const prediction: LabPrediction = { voltage: v, current: i, notes: n, timestamp: new Date().toISOString() };
    state.predictions.push(prediction);
    renderPredHist();
    renderCompare();
    addNotebook("PREDICTION", `V=${v}, I=${i} - ${n}`);
  });

  $("saveCalc")?.addEventListener("click", () => {
    const eq = ($("calcEq") as HTMLInputElement)?.value;
    const vals = ($("calcVals") as HTMLInputElement)?.value;
    const res = ($("calcRes") as HTMLInputElement)?.value;
    const calc: LabCalculation = {
      id: uid("c"), equation: eq, values: vals, result: res, units: "A",
      timestamp: new Date().toISOString()
    };
    state.calculations.push(calc);
    renderCalcs();
    renderCompare();
    addNotebook("CALCULATION", `${eq} | ${vals} = ${res}`);
  });

  $("runSim")?.addEventListener("click", () => {
    try {
      const def = buildCircuitDef();
      const circ = buildRuntimeCircuit(def);
      const result = solveCircuit(circ, { sourcesEnabled: true });
      if (!result.ok) {
        const reason = result.error ?? (result.singular ? "singular matrix - check for open or floating node" : "no solution");
        els["simStatus"]!.textContent = "Simulation failed: " + reason;
        els["resultsDisplay"]!.textContent = "";
        addNotebook("SIMULATION", "Simulation failed: " + reason);
        return;
      }
      const nodeLines = Object.entries(result.nodeVoltages)
        .map(([n, v]) => `${n} = ${v.toFixed(4)} V`)
        .join(", ");
      const resistor = state.components.find(c => c.type === "resistor");
      const resId = resistor ? resistor.id : "";
      const current = resId ? result.resistorCurrents[resId] : undefined;
      const sourceId = state.components.find(c => c.type === "vsource" || c.type === "battery")?.id ?? "";
      const sourceCurrent = sourceId ? result.sourceCurrents[sourceId] : undefined;

      els["simStatus"]!.textContent =
        `Solved ${result.totalNodes} node(s) with MNA solver. SIMULATED - not physical measurements.`;
      els["resultsDisplay"]!.textContent =
        `${nodeLines}. ` +
        (current !== undefined ? `I through ${resId} = ${(current * 1000).toFixed(3)} mA. ` : "") +
        (sourceCurrent !== undefined ? `Source current = ${(sourceCurrent * 1000).toFixed(3)} mA.` : "");

      addNotebook(
        "SIMULATION",
        `Solved: ${nodeLines}` +
          (current !== undefined ? `; I(${resId}) = ${(current * 1000).toFixed(3)} mA` : "") +
          " (SIMULATED)",
      );
      render();
    } catch (e: any) {
      els["simStatus"]!.textContent = "Simulation error: " + String(e);
      addNotebook("ERROR", String(e));
    }
  });

  $("addNote")?.addEventListener("click", () => {
    const note = window.prompt("Notebook entry:");
    if (note && note.trim()) {
      addNotebook("NOTE", note.trim());
    }
  });

  $("clearAll")?.addEventListener("click", () => {
    state.components = [];
    state.predictions = [];
    state.calculations = [];
    state.investigation = { done: false, hypothesis: "", test: "", outcome: "" };
    state.transfer = { answer: "", done: false };
    state.notebook = [];
    state.stage = 0;
    render();
    renderNotebook();
    renderStageLabel();
    renderPredHist();
    renderCalcs();
    renderCompare();
    els["mdisp"]!.textContent = "---";
    els["simStatus"]!.textContent = "Cleared";
    els["resultsDisplay"]!.textContent = "";
    addNotebook("CLEAR", "Experiment cleared");
  });

  $("mmeasure")?.addEventListener("click", () => {
    try {
      const def = buildCircuitDef();
      const circ = buildRuntimeCircuit(def);
      const mode = ($("mmode") as HTMLSelectElement)?.value || "voltage";
      const rn = ($("redn") as HTMLInputElement)?.value || "n1";
      const bn = ($("blackn") as HTMLInputElement)?.value || "n0";
      if (mode === "voltage") {
        const r = measureVoltageDC(circ, rn, bn, true);
        if (r.valid && r.value !== null) {
          els["mdisp"]!.textContent = r.value.toFixed(3) + " V";
          addNotebook("MEASUREMENT", `V(${rn}-${bn}) = ${r.value.toFixed(3)} V (SIMULATED)`);
        } else {
          els["mdisp"]!.textContent = r.reason || "INVALID";
          addNotebook("MEASUREMENT", `V(${rn}-${bn}) = INVALID: ${r.reason}`);
        }
      } else if (mode === "resistance") {
        els["mdisp"]!.textContent = "Isolate circuit first (safety procedure)";
        addNotebook("MEASUREMENT", "Resistance measurement - isolate circuit per safety procedure");
      } else if (mode === "continuity") {
        els["mdisp"]!.textContent = "Perform continuity check per safety procedure";
        addNotebook("MEASUREMENT", "Continuity check - per safety procedure");
      }
      renderCompare();
    } catch (e: any) {
      els["mdisp"]!.textContent = "ERR";
      addNotebook("ERROR", String(e));
    }
  });

  $("saveInv")?.addEventListener("click", () => {
    state.investigation = {
      done: true,
      hypothesis: ($("invHyp") as HTMLTextAreaElement)?.value || "",
      test: ($("invTest") as HTMLTextAreaElement)?.value || "",
      outcome: ($("invOut") as HTMLTextAreaElement)?.value || ""
    };
    addNotebook("INVESTIGATION", `Hyp: ${state.investigation.hypothesis}; Test: ${state.investigation.test}; Out: ${state.investigation.outcome}`);
  });

  $("saveTrans")?.addEventListener("click", () => {
    const ans = ($("transAns") as HTMLInputElement)?.value;
    state.transfer = { answer: ans, done: true };
    addNotebook("TRANSFER", `Answer: ${ans}`);
    const r = els["transResult"];
    if (r) r.innerHTML = `<span class="muted">Answer recorded: ${ans}</span>`;
  });

  $("genReport")?.addEventListener("click", () => {
    const pred = state.predictions[state.predictions.length - 1] || { voltage: "?", current: "?", notes: "", timestamp: "" };
    const calc = state.calculations[state.calculations.length - 1] || { id: "", equation: "", values: "", result: "", units: "", timestamp: "" };
    const inv = state.investigation;
    const tr = state.transfer;

    const report = `# VECTOR ELECTRONICS LAB REPORT (SIMULATED)\n\n**Experiment:** Vector Electronics Lab 001 — Ohm's Law Investigation\n**Source:** Electronics Laboratory.pdf (DOC-169FE0480D71)\n**Session:** ${state.savedName}\n**Date:** ${new Date().toISOString()}\n**Stage:** ${state.stage}/10\n\n## Objectives\nVerify Ohm's law relationship V = IR through construction, calculation, simulation and measurement.\n\n## Theory (Source-Grounded)\nV = IR; I = V/R. Linear resistor, DC steady state.\n\n## Circuit Configuration\n- Components: ${state.components.length}\n- Nodes: ${state.nodes.join(", ")}\n- Ground: ${state.groundNode}\n- Circuit: 12V source → ${(state.components.find(c => c.type === "resistor")?.params?.resistance || 330)}Ω → Ground\n\n## Predictions (preserved separately with history)\n- Expected V across R: ${pred.voltage || "N/A"} V\n- Expected I: ${pred.current || "?"} A\n- Notes: ${pred.notes || "N/A"}\n- Prediction history: ${state.predictions.length} entries\n\n## Calculations (learner attempts)\n${state.calculations.map(c => `- ${c.timestamp}: ${c.equation} | ${c.values} = ${c.result} ${c.units}`).join("\n") || "- None recorded"}\n\n## Investigation\n- Hypothesis: ${inv.hypothesis || "N/A"}\n- Test performed: ${inv.test || "N/A"}\n- Outcome: ${inv.outcome || "N/A"}\n\n## Transfer Assessment\n- Answer: ${tr.answer || "N/A"} (Completed: ${tr.done})\n\n## Evidence Log (Notebook entries)\n${state.notebook.map(e => `- [${e.type}] ${e.time}: ${e.content}`).join("\n")}\n\n## Disclaimers\n- Results obtained from SIMULATION engine (MNA solver), not physical measurements.\n- Virtual instrument readings are SIMULATED and derived from solved circuit.\n- Does not establish physical laboratory competence.\n- All results traceable to circuit configuration and solver output.\n- Source provenance: Electronics Laboratory.pdf (DOC-169FE0480D71)\n\n## Solver Output\n---\n`;

    const blob = new Blob([report], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ohms-law-lab-report-${state.savedName}.md`;
    a.click();
    URL.revokeObjectURL(url);
    addNotebook("REPORT", "Generated full evidence-based laboratory report (SIMULATED)");
  });

  $("saveExp")?.addEventListener("click", () => {
    const data = JSON.stringify({ state, ts: Date.now() });
    localStorage.setItem("vector_elec_exp_" + state.savedName, data);
    addNotebook("SAVE", "Experiment saved to localStorage");
    alert("Experiment saved locally");
  });

  $("loadExp")?.addEventListener("click", () => {
    const data = localStorage.getItem("vector_elec_exp_" + state.savedName);
    if (data) {
      try {
        const parsed = JSON.parse(data);
        Object.assign(state, parsed.state);
        render();
        renderNotebook();
        renderStageLabel();
        renderPredHist();
        renderCalcs();
        renderCompare();
        addNotebook("LOAD", "Experiment loaded");
        alert("Experiment loaded");
      } catch (e) { alert("Load failed"); }
    } else {
      alert("No saved experiment found for this session");
    }
  });

  // Component add handlers
  container.querySelectorAll("button[data-add]").forEach(btn => {
    btn.addEventListener("click", () => {
      const t = (btn as HTMLElement).getAttribute("data-add");
      const id = uid(t || "comp");
      if (t === "vsource") {
        state.components.push({ id, type: "vsource", label: "V1", x: 150, y: 100, nodes: ["n1", "n0"], params: { voltage: 12 }, state: {} });
      } else if (t === "resistor") {
        state.components.push({ id, type: "resistor", label: "R1", x: 260, y: 120, nodes: ["n1", "n2"], params: { resistance: 330 }, state: {} });
      } else if (t === "ground") {
        state.components.push({ id, type: "ground", label: "GND", x: 420, y: 200, nodes: ["n2", "n0"], params: {}, state: {} });
        state.nodes = ["n0", "n1", "n2"];
        state.groundNode = "n0";
      } else if (t === "lamp") {
        state.components.push({ id, type: "lamp", label: "LAMP1", x: 350, y: 150, nodes: ["n2", "n0"], params: {}, state: {} });
      }
      render();
      addNotebook("ACTION", `Added ${t} (${id})`);
    });
  });

  // Initialize
  render();
  renderNotebook();
  renderStageLabel();
  renderPredHist();
  renderCalcs();
  renderCompare();
  addNotebook("SESSION", "Source-grounded Ohm's Law lab initialized. Stage 0/10. Source: Electronics Laboratory.pdf (DOC-169FE0480D71). SIMULATED via MNA solver.");

}
