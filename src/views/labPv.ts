// src/views/labPv.ts
// Virtual PV laboratory — interactive exploration of module and string behaviour.
//
// MODEL: engine/pv.ts (single-diode model, calibrated to an illustrative
// datasheet). Equations, assumptions, operating limits and validation tests are
// documented in engine/pv.ts and docs/VIRTUAL_LAB_ARCHITECTURE.md.
//
// TRANSPARENCY: all module data is ILLUSTRATIVE, not manufacturer data, and is
// labelled as such in the interface.

import {
  ILLUSTRATIVE_PV_MODULE,
  calibrateModule,
  operatingPointParams,
  maximumPowerPoint,
  sweepCurve,
  evaluateString,
  checkInverterWindow,
  estimateCellTemperature,
  type PvCurvePoint,
  type PvInverterWindow,
} from "../../engine/pv";
import { saveAttempt } from "../storage";
import type { ActionEvent } from "../../engine/types";

const CAL = calibrateModule(ILLUSTRATIVE_PV_MODULE);

const INVERTER: PvInverterWindow = { maxDcVoltage: 600, minMppVoltage: 200, maxDcCurrent: 20 };

interface PvState {
  irradiance: number;
  ambientC: number;
  windMs: number;
  series: number;
  parallel: number;
  shading: number[];
  bypass: boolean;
  loadOhms: number;
}

function defaultState(): PvState {
  return {
    irradiance: 1000,
    ambientC: 25,
    windMs: 1,
    series: 6,
    parallel: 1,
    shading: [0, 0, 0, 0, 0, 0],
    bypass: true,
    loadOhms: 22,
  };
}

export function renderPvLab(container: HTMLElement): void {
  const state = defaultState();
  const attemptId = "pv-attempt-" + Math.random().toString(36).slice(2, 10);
  const evidence: ActionEvent[] = [];

  container.innerHTML = `
    <section class="lab-page">
      <header class="lab-header">
        <div class="lab-brand">
          <img src="/logo-v.png" class="lab-logo" alt="Vector" width="46" height="31" decoding="async" />
          <div class="lab-text">
            <span class="eyebrow">Lab · PV String Characterisation</span>
            <h1 class="lab-title">PV Module and String Characterisation</h1>
            <p class="lab-sub">Single-diode model · illustrative module data · SIMULATED via PV engine · Source: PV laboratory content</p>
          </div>
        </div>
        <div class="lab-status">
          <span class="badge badge-warning">Illustrative data</span>
          <button class="btn btn-ghost btn-sm" id="pvReset" type="button">Reset</button>
          <a class="btn btn-ghost btn-sm" href="#/labs">Exit lab</a>
        </div>
      </header>

      <div class="lab-workspace">
        <aside class="lab-rail">
          <section class="lab-rail-section">
            <h3 class="lab-rail-title">Module datasheet (illustrative)</h3>
            <dl class="dl">
              <div><dt>Voc</dt><dd class="mono">41.0 V</dd></div>
              <div><dt>Isc</dt><dd class="mono">9.5 A</dd></div>
              <div><dt>Vmp</dt><dd class="mono">34.0 V</dd></div>
              <div><dt>Imp</dt><dd class="mono">9.0 A</dd></div>
              <div><dt>Pmp (STC)</dt><dd class="mono">306 W</dd></div>
              <div><dt>Cells</dt><dd class="mono">60</dd></div>
              <div><dt>β (Voc)</dt><dd class="mono">-0.29 %/°C</dd></div>
              <div><dt>α (Isc)</dt><dd class="mono">+0.05 %/°C</dd></div>
            </dl>
          </section>

          <section class="lab-rail-section">
            <h3 class="lab-rail-title">Environment</h3>
            <label class="field"><span class="label">Irradiance <span class="mono" id="pvIrrLabel">1000 W/m²</span></span>
              <input class="pv-range" type="range" id="pvIrradiance" min="50" max="1200" step="10" value="1000" /></label>
            <label class="field"><span class="label">Ambient temperature <span class="mono" id="pvAmbLabel">25 °C</span></span>
              <input class="pv-range" type="range" id="pvAmbient" min="-10" max="45" step="1" value="25" /></label>
            <label class="field"><span class="label">Wind speed <span class="mono" id="pvWindLabel">1.0 m/s</span></span>
              <input class="pv-range" type="range" id="pvWind" min="0" max="10" step="0.5" value="1" /></label>
          </section>

          <section class="lab-rail-section">
            <h3 class="lab-rail-title">Array configuration</h3>
            <label class="field"><span class="label">Modules in series <span class="mono" id="pvSeriesLabel">6</span></span>
              <input class="pv-range" type="range" id="pvSeries" min="1" max="14" step="1" value="6" /></label>
            <label class="field"><span class="label">Parallel strings <span class="mono" id="pvParallelLabel">1</span></span>
              <input class="pv-range" type="range" id="pvParallel" min="1" max="4" step="1" value="1" /></label>
            <label class="field"><span class="label">Shaded module (index) <span class="mono" id="pvShadeIndexLabel">none</span></span>
              <input class="pv-range" type="range" id="pvShadeIndex" min="-1" max="13" step="1" value="-1" /></label>
            <label class="field"><span class="label">Shading fraction <span class="mono" id="pvShadeLabel">0 %</span></span>
              <input class="pv-range" type="range" id="pvShade" min="0" max="100" step="5" value="0" /></label>
            <label class="checkbox"><input type="checkbox" id="pvBypass" checked /> Bypass diodes fitted</label>
          </section>
        </aside>

        <section class="lab-canvas-panel">
          <div class="card-header">
            <div><h2 class="card-title">I–V and P–V characteristics</h2>
            <p class="card-sub">Single module, current operating conditions. Dashed marker = maximum power point.</p></div>
          </div>
          <div class="lab-canvas"><svg id="pvChart" viewBox="0 0 720 360"></svg></div>
          <div class="pv-model-note">
            <strong>Model:</strong> single-diode equation with I₀ and R<sub>s</sub> calibrated from the datasheet so the model reproduces Voc, Isc and Vmp at STC. R<sub>sh</sub> is an assumption. Module data is illustrative, not manufacturer data.
          </div>
        </section>

        <aside class="lab-rail lab-rail-right">
          <section class="lab-rail-section">
            <h3 class="lab-rail-title">String readouts</h3>
            <dl class="dl">
              <div><dt>Cell temperature</dt><dd class="mono" id="pvCellTemp">—</dd></div>
              <div><dt>String Voc</dt><dd class="mono" id="pvVoc">—</dd></div>
              <div><dt>String Isc</dt><dd class="mono" id="pvIsc">—</dd></div>
              <div><dt>String Vmp</dt><dd class="mono" id="pvVmp">—</dd></div>
              <div><dt>String Imp</dt><dd class="mono" id="pvImp">—</dd></div>
              <div><dt>String Pmax</dt><dd class="mono" id="pvPmax">—</dd></div>
              <div><dt>Specific yield</dt><dd class="mono" id="pvYield">—</dd></div>
            </dl>
            <div id="pvBypassNote" class="note"></div>
          </section>

          <section class="lab-rail-section">
            <h3 class="lab-rail-title">Inverter compatibility</h3>
            <p class="small muted">Inverter DC window: <span class="mono">200–600 V</span>, max <span class="mono">20 A</span>.</p>
            <div id="pvInverter" class="status"></div>
          </section>

          <section class="lab-rail-section">
            <h3 class="lab-rail-title">Design check</h3>
            <p class="small muted">At −10 °C, what is the maximum number of modules in series for a 600 V inverter?</p>
            <label class="field"><span class="label">Your answer (modules)</span>
              <input class="input" type="number" id="pvDesignAnswer" min="1" max="30" step="1" /></label>
            <div class="row"><button class="action" id="pvDesignCheck" type="button">Check</button></div>
            <div id="pvDesignFeedback" class="note"></div>
          </section>
        </aside>
      </div>

      <div class="lab-bottom-panel">
        <div class="lab-bottom-tabs">
          <button class="lab-tab active" data-tab="records">Evidence &amp; Export</button>
          <button class="lab-tab" data-tab="log">Evidence Log</button>
        </div>
        <div class="lab-bottom-content" data-panel="records">
          <div class="row">
            <button class="action" id="pvRecord">Record configuration evidence</button>
            <button class="action secondary" id="pvExport">Export attempt JSON</button>
          </div>
          <p class="small muted">Evidence captures the full configuration and measured results with timestamps. Export produces a portable JSON record.</p>
        </div>
        <div class="lab-bottom-content" data-panel="log" style="display:none">
          <div id="pvLog" class="log"></div>
        </div>
      </div>
    </section>
  `;

  const $ = (id: string) => container.querySelector("#" + id) as HTMLElement;
  const logNode = container.querySelector("#pvLog") as HTMLElement;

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

  function renderLog(): void {
    logNode.textContent = evidence.map((e) => `${e.timestamp.slice(11, 19)} ${e.type} ${JSON.stringify(e.payload)}`).join("\n");
  }

  function shadingArray(): number[] {
    const arr = new Array(state.series).fill(0);
    const idx = Number(($("pvShadeIndex") as HTMLInputElement).value);
    const frac = Number(($("pvShade") as HTMLInputElement).value) / 100;
    if (idx >= 0 && idx < state.series) arr[idx] = frac;
    return arr;
  }

  function drawChart(curve: PvCurvePoint[], mpp: { voltage: number; current: number; power: number }): void {
    const svg = $("pvChart") as unknown as SVGSVGElement;
    const W = 720;
    const H = 360;
    const pad = { l: 56, r: 56, t: 20, b: 40 };
    const maxV = Math.max(...curve.map((p) => p.voltage), 1);
    const maxI = Math.max(...curve.map((p) => p.current), 1);
    const maxP = Math.max(...curve.map((p) => p.power), 1);
    const x = (v: number) => pad.l + (v / maxV) * (W - pad.l - pad.r);
    const yI = (i: number) => H - pad.b - (i / maxI) * (H - pad.t - pad.b);
    const yP = (p: number) => H - pad.b - (p / maxP) * (H - pad.t - pad.b);

    const ivPath = curve.map((p, i) => `${i === 0 ? "M" : "L"}${x(p.voltage).toFixed(1)},${yI(p.current).toFixed(1)}`).join(" ");
    const pvPath = curve.map((p, i) => `${i === 0 ? "M" : "L"}${x(p.voltage).toFixed(1)},${yP(p.power).toFixed(1)}`).join(" ");

    const gridLines = [0, 0.25, 0.5, 0.75, 1].map((f) => {
      const gy = pad.t + f * (H - pad.t - pad.b);
      const gx = pad.l + f * (W - pad.l - pad.r);
      return `<line x1="${pad.l}" y1="${gy}" x2="${W - pad.r}" y2="${gy}" stroke="rgba(255,255,255,0.06)"/>
              <line x1="${gx}" y1="${pad.t}" x2="${gx}" y2="${H - pad.b}" stroke="rgba(255,255,255,0.06)"/>
              <text x="${pad.l - 8}" y="${gy + 4}" text-anchor="end" fill="#7f92a3" font-size="10">${(maxI * (1 - f)).toFixed(1)} A</text>
              <text x="${gx}" y="${H - pad.b + 16}" text-anchor="middle" fill="#7f92a3" font-size="10">${(maxV * f).toFixed(0)} V</text>`;
    }).join("");

    svg.innerHTML = `
      <rect x="0" y="0" width="${W}" height="${H}" fill="transparent" />
      ${gridLines}
      <path d="${ivPath}" fill="none" stroke="#00a6c7" stroke-width="2" />
      <path d="${pvPath}" fill="none" stroke="#f2a900" stroke-width="2" />
      <line x1="${x(mpp.voltage)}" y1="${pad.t}" x2="${x(mpp.voltage)}" y2="${H - pad.b}" stroke="#8fa2b3" stroke-dasharray="4 4" />
      <line x1="${pad.l}" y1="${yP(mpp.power)}" x2="${x(mpp.voltage)}" y2="${yP(mpp.power)}" stroke="#8fa2b3" stroke-dasharray="4 4" />
      <circle cx="${x(mpp.voltage)}" cy="${yI(mpp.current)}" r="5" fill="#00a6c7" />
      <text x="${x(mpp.voltage) + 10}" y="${yI(mpp.current) - 8}" fill="#d8e2ea" font-size="12">MPP ${mpp.power.toFixed(0)} W</text>
      <text x="${pad.l + 10}" y="${pad.t + 16}" fill="#00a6c7" font-size="12">I–V</text>
      <text x="${pad.l + 50}" y="${pad.t + 16}" fill="#f2a900" font-size="12">P–V</text>
      <text x="${W / 2}" y="${H - 8}" text-anchor="middle" fill="#7f92a3" font-size="11">Terminal voltage (V)</text>
    `;
  }

  function update(): void {
    const cellTemp = estimateCellTemperature(state.ambientC, state.irradiance, ILLUSTRATIVE_PV_MODULE.noctC, state.windMs);
    const op = operatingPointParams(CAL, state.irradiance, cellTemp);
    const curve = sweepCurve(op, 100);
    const mpp = maximumPowerPoint(op);
    const shading = shadingArray();
    const result = evaluateString(CAL, { series: state.series, parallel: state.parallel }, state.irradiance, cellTemp, shading, state.bypass);
    const check = checkInverterWindow(result, INVERTER);

    drawChart(curve, mpp);

    ($("pvCellTemp") as HTMLElement).textContent = `${cellTemp.toFixed(1)} °C`;
    ($("pvVoc") as HTMLElement).textContent = `${result.voc.toFixed(1)} V`;
    ($("pvIsc") as HTMLElement).textContent = `${result.isc.toFixed(2)} A`;
    ($("pvVmp") as HTMLElement).textContent = `${result.point.voltage.toFixed(1)} V`;
    ($("pvImp") as HTMLElement).textContent = `${result.point.current.toFixed(2)} A`;
    ($("pvPmax") as HTMLElement).textContent = `${result.point.power.toFixed(0)} W`;
    ($("pvYield") as HTMLElement).textContent = `${(result.point.power / (state.series * state.parallel) / Math.max(state.irradiance, 1) * 1000).toFixed(2)} W/W`;

    const bypassed = result.bypassActive.filter(Boolean).length;
    ($("pvBypassNote") as HTMLElement).textContent = bypassed > 0
      ? `${bypassed} module(s) bypassed by their bypass diodes under the present shading.`
      : "No bypass diode conduction detected.";

    const inv = $("pvInverter");
    inv.innerHTML = check.ok
      ? `<strong style="color:var(--success)">Compatible</strong><br />String Voc ${result.voc.toFixed(1)} V and Vmp ${result.point.voltage.toFixed(1)} V are inside the inverter DC window.`
      : `<strong style="color:var(--error)">Not compatible</strong><br />${check.reasons.map((r) => `- ${r}`).join("<br />")}`;

    ($("pvIrrLabel") as HTMLElement).textContent = `${state.irradiance} W/m²`;
    ($("pvAmbLabel") as HTMLElement).textContent = `${state.ambientC} °C`;
    ($("pvWindLabel") as HTMLElement).textContent = `${state.windMs.toFixed(1)} m/s`;
    ($("pvSeriesLabel") as HTMLElement).textContent = String(state.series);
    ($("pvParallelLabel") as HTMLElement).textContent = String(state.parallel);
    const shadeIdx = Number(($("pvShadeIndex") as HTMLInputElement).value);
    ($("pvShadeIndexLabel") as HTMLElement).textContent = shadeIdx < 0 ? "none" : `module ${shadeIdx + 1}`;
    ($("pvShadeLabel") as HTMLElement).textContent = `${((($("pvShade") as HTMLInputElement).value as unknown as number))} %`;
  }

  // Controls
  const bindRange = (id: string, apply: (v: number) => void) => {
    const el = container.querySelector("#" + id) as HTMLInputElement;
    el.addEventListener("input", () => {
      apply(Number(el.value));
      update();
    });
  };
  bindRange("pvIrradiance", (v) => { state.irradiance = v; });
  bindRange("pvAmbient", (v) => { state.ambientC = v; });
  bindRange("pvWind", (v) => { state.windMs = v; });
  bindRange("pvSeries", (v) => {
    state.series = v;
    const arr = new Array(v).fill(0);
    const idx = Number((container.querySelector("#pvShadeIndex") as HTMLInputElement).value);
    const frac = Number((container.querySelector("#pvShade") as HTMLInputElement).value) / 100;
    if (idx >= 0 && idx < v) arr[idx] = frac;
    state.shading = arr;
  });
  bindRange("pvParallel", (v) => { state.parallel = v; });
  bindRange("pvShadeIndex", () => { state.shading = shadingArray(); });
  bindRange("pvShade", () => { state.shading = shadingArray(); });
  ($("pvBypass") as HTMLInputElement).addEventListener("change", (e) => {
    state.bypass = (e.target as HTMLInputElement).checked;
    update();
  });

  // Design check with concept-teaching feedback (never reveals an answer directly).
  ($("pvDesignCheck") as HTMLElement).addEventListener("click", () => {
    const answer = Number(($("pvDesignAnswer") as HTMLInputElement).value);
    const feedback = $("pvDesignFeedback");
    const moduleVoc = ILLUSTRATIVE_PV_MODULE.vocStc;
    const beta = ILLUSTRATIVE_PV_MODULE.betaVoc;
    const vocCold = moduleVoc * (1 + (beta / 100) * (-10 - 25));
    const maxModules = Math.floor(INVERTER.maxDcVoltage / vocCold);
    if (!answer) {
      feedback.innerHTML = "Enter your answer. Start from the temperature-adjusted Voc per module, then divide the inverter maximum by it.";
      return;
    }
    if (answer === maxModules) {
      feedback.innerHTML = `<strong style="color:var(--success)">Correct.</strong> At −10 °C, Voc per module = ${moduleVoc} × (1 + (${beta}/100) × (−35)) = ${vocCold.toFixed(2)} V. ${maxModules} modules gives ${(maxModules * vocCold).toFixed(1)} V, which is within the ${INVERTER.maxDcVoltage} V limit.`;
    } else if (answer > maxModules) {
      feedback.innerHTML = `<strong style="color:var(--error)">Too many modules.</strong> Check the cold-temperature Voc: at −10 °C each module rises to ${vocCold.toFixed(2)} V. What total voltage does your string reach, and is it above the ${INVERTER.maxDcVoltage} V limit?`;
    } else {
      feedback.innerHTML = `<strong style="color:var(--warning)">Conservative, but not optimal.</strong> You may have more modules in series. Using ${vocCold.toFixed(2)} V per module at −10 °C, what is the largest count whose total stays under ${INVERTER.maxDcVoltage} V?`;
    }
  });

  // Evidence recording and export
  ($("pvRecord") as HTMLElement).addEventListener("click", () => {
    const cellTemp = estimateCellTemperature(state.ambientC, state.irradiance, ILLUSTRATIVE_PV_MODULE.noctC, state.windMs);
    const result = evaluateString(CAL, { series: state.series, parallel: state.parallel }, state.irradiance, cellTemp, shadingArray(), state.bypass);
    const check = checkInverterWindow(result, INVERTER);
    const ev: ActionEvent = {
      id: "pv-" + Math.random().toString(36).slice(2, 8),
      timestamp: new Date().toISOString(),
      type: "note",
      payload: {
        kind: "pv_configuration",
        irradiance: state.irradiance,
        ambientC: state.ambientC,
        cellTemperatureC: Number(cellTemp.toFixed(1)),
        series: state.series,
        parallel: state.parallel,
        shading: shadingArray(),
        bypassDiodes: state.bypass,
        stringVoc: Number(result.voc.toFixed(2)),
        stringIsc: Number(result.isc.toFixed(2)),
        stringVmp: Number(result.point.voltage.toFixed(2)),
        stringImp: Number(result.point.current.toFixed(2)),
        stringPmax: Number(result.point.power.toFixed(1)),
        inverterCompatible: check.ok,
      },
    };
    evidence.push(ev);
    renderLog();
  });

  ($("pvExport") as HTMLElement).addEventListener("click", () => {
    const record = {
      attemptId,
      learnerId: "local-learner",
      scenarioId: "pv-string-characterisation",
      scenarioVersion: "1.0.0",
      engineVersion: "pv-0.1.0",
      startedAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
      status: "completed",
      actionLog: evidence,
      measurements: [],
      safetyEvents: [],
    };
    void saveAttempt(record as never);
    const blob = new Blob([JSON.stringify(record, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pv-evidence-${attemptId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  ($("pvReset") as HTMLElement).addEventListener("click", () => {
    const fresh = defaultState();
    Object.assign(state, fresh);
    ($("pvIrradiance") as HTMLInputElement).value = String(fresh.irradiance);
    ($("pvAmbient") as HTMLInputElement).value = String(fresh.ambientC);
    ($("pvWind") as HTMLInputElement).value = String(fresh.windMs);
    ($("pvSeries") as HTMLInputElement).value = String(fresh.series);
    ($("pvParallel") as HTMLInputElement).value = String(fresh.parallel);
    ($("pvShadeIndex") as HTMLInputElement).value = "-1";
    ($("pvShade") as HTMLInputElement).value = "0";
    ($("pvBypass") as HTMLInputElement).checked = fresh.bypass;
    update();
  });

  update();
  renderLog();
}
