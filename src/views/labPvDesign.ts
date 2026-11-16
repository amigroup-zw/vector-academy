// src/views/labPvDesign.ts
// Solar PV Design Studio — transparent engineering sizing calculators.
//
// This is not a "simulation" that displays predetermined answers. Every readout
// is recomputed from the learner's current inputs using the documented models in
// engine/pvDesign.ts, and the governing equation is shown beside the result.
// The limitations of each model are stated in the interface.

import {
  sizeArray,
  sizeBattery,
  stringWindow,
  voltageDrop,
  sizePumping,
} from "../../engine/pvDesign";
import { saveAttempt } from "../storage";

type Kind = "array" | "battery" | "string" | "cable" | "pump";

interface Field {
  key: string;
  label: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  step: number;
}

const TABS: Array<{ id: Kind; label: string; purpose: string }> = [
  { id: "array", label: "Energy & array", purpose: "Convert a daily energy demand into an array rating and check the implied yield." },
  { id: "battery", label: "Battery bank", purpose: "Size a bank from autonomy, depth of discharge, path efficiency and temperature." },
  { id: "string", label: "String window", purpose: "Find the series-count window from cold Voc and hot Vmp against the inverter limits." },
  { id: "cable", label: "Voltage drop", purpose: "Check a two-wire DC cable against a voltage-drop target." },
  { id: "pump", label: "Solar pumping", purpose: "Relate daily water volume, total head and array energy." },
];

function fieldsFor(kind: Kind): Field[] {
  switch (kind) {
    case "array":
      return [
        { key: "dailyWh", label: "Daily energy demand", unit: "Wh/day", value: 4800, min: 100, max: 60000, step: 100 },
        { key: "peakSunHours", label: "Peak sun hours", unit: "h/day", value: 5.2, min: 1, max: 8, step: 0.1 },
        { key: "performanceRatio", label: "Performance ratio", unit: "0-1", value: 0.75, min: 0.4, max: 0.95, step: 0.01 },
      ];
    case "battery":
      return [
        { key: "dailyWh", label: "Daily energy demand", unit: "Wh/day", value: 4800, min: 100, max: 60000, step: 100 },
        { key: "autonomyDays", label: "Autonomy", unit: "days", value: 2, min: 0.5, max: 7, step: 0.5 },
        { key: "bankVoltage", label: "Bank nominal voltage", unit: "V", value: 48, min: 12, max: 240, step: 12 },
        { key: "depthOfDischarge", label: "Depth of discharge", unit: "0-1", value: 0.5, min: 0.2, max: 0.9, step: 0.05 },
        { key: "pathEfficiency", label: "Path efficiency", unit: "0-1", value: 0.9, min: 0.5, max: 1, step: 0.01 },
        { key: "temperatureDerating", label: "Temperature derating", unit: "0-1", value: 0.9, min: 0.5, max: 1, step: 0.01 },
      ];
    case "string":
      return [
        { key: "vocStc", label: "Module Voc (STC)", unit: "V", value: 41.0, min: 20, max: 60, step: 0.1 },
        { key: "vmpStc", label: "Module Vmp (STC)", unit: "V", value: 34.0, min: 15, max: 55, step: 0.1 },
        { key: "betaVoc", label: "Voc temperature coefficient", unit: "%/°C", value: -0.29, min: -0.5, max: -0.1, step: 0.01 },
        { key: "minCellC", label: "Minimum cell temperature", unit: "°C", value: 0, min: -15, max: 15, step: 1 },
        { key: "maxCellC", label: "Maximum cell temperature", unit: "°C", value: 65, min: 35, max: 85, step: 1 },
        { key: "maxDcVoltage", label: "Inverter max DC voltage", unit: "V", value: 600, min: 100, max: 1100, step: 10 },
        { key: "minMppVoltage", label: "Inverter min MPPT voltage", unit: "V", value: 200, min: 50, max: 500, step: 10 },
      ];
    case "cable":
      return [
        { key: "lengthM", label: "One-way length", unit: "m", value: 30, min: 2, max: 200, step: 1 },
        { key: "currentA", label: "String current", unit: "A", value: 9.0, min: 1, max: 30, step: 0.1 },
        { key: "areaMm2", label: "Conductor area", unit: "mm²", value: 4, min: 1, max: 50, step: 1 },
        { key: "resistivity", label: "Resistivity at operating temperature", unit: "Ω·mm²/m", value: 0.0225, min: 0.017, max: 0.025, step: 0.0005 },
        { key: "systemVoltage", label: "System voltage", unit: "V", value: 240, min: 12, max: 1000, step: 12 },
      ];
    case "pump":
      return [
        { key: "headM", label: "Total head (incl. friction)", unit: "m", value: 40, min: 2, max: 200, step: 1 },
        { key: "volumeM3", label: "Daily water volume", unit: "m³/day", value: 20, min: 1, max: 500, step: 1 },
        { key: "efficiency", label: "Pump system efficiency", unit: "0-1", value: 0.45, min: 0.15, max: 0.7, step: 0.01 },
        { key: "peakSunHours", label: "Peak sun hours", unit: "h/day", value: 5.2, min: 1, max: 8, step: 0.1 },
      ];
  }
}

interface Preset {
  label: string;
  kind: Kind;
  values: Record<string, number>;
}

const PRESETS: Preset[] = [
  { label: "Zimbabwe homestead: 4.8 kWh/day, 2 days autonomy", kind: "battery", values: { dailyWh: 4800, autonomyDays: 2, bankVoltage: 48, depthOfDischarge: 0.5, pathEfficiency: 0.9, temperatureDerating: 0.9 } },
  { label: "String window: 41 V module, 600 V inverter", kind: "string", values: { vocStc: 41, vmpStc: 34, betaVoc: -0.29, minCellC: 0, maxCellC: 65, maxDcVoltage: 600, minMppVoltage: 200 } },
  { label: "Pumping: 40 m head, 20 m³/day", kind: "pump", values: { headM: 40, volumeM3: 20, efficiency: 0.45, peakSunHours: 5.2 } },
];

export function renderPvDesignLab(container: HTMLElement): void {
  const state: Record<Kind, Record<string, number>> = {
    array: valuesOf(fieldsFor("array")),
    battery: valuesOf(fieldsFor("battery")),
    string: valuesOf(fieldsFor("string")),
    cable: valuesOf(fieldsFor("cable")),
    pump: valuesOf(fieldsFor("pump")),
  };

  let active: Kind = "array";

  container.innerHTML = `
    <section class="lab-page">
      <header class="lab-header">
        <div class="lab-brand">
          <img src="/logo-v.png" class="lab-logo" alt="Vector" width="46" height="31" decoding="async" />
          <div class="lab-text">
            <span class="eyebrow">Design studio · PV engineering</span>
            <h1 class="lab-title">Solar PV Design Studio</h1>
            <p class="lab-sub">Transparent sizing models · SI units · every result shows its governing equation</p>
          </div>
        </div>
        <div class="lab-status">
          <span class="badge badge-neutral">Model-based</span>
          <a class="btn btn-ghost btn-sm" href="#/labs">Exit studio</a>
        </div>
      </header>

      <div class="lab-bottom-tabs" id="pvDesignTabs">
        ${TABS.map((t) => `<button class="lab-tab ${t.id === active ? "active" : ""}" data-design-tab="${t.id}">${t.label}</button>`).join("")}
      </div>

      <div class="lab-workspace" id="pvDesignBody"></div>

      <div class="lab-bottom-panel">
        <div class="lab-bottom-content">
          <div class="row">
            <button class="action" id="pvDesignRecord">Record design check</button>
            <button class="action secondary" id="pvDesignExport">Export evidence JSON</button>
          </div>
          <p class="small muted">A design check is evidence of a calculation, not of a compliant design. The final design must be verified against the applicable standards and by a competent person.</p>
          <div id="pvDesignLog" class="log"></div>
        </div>
      </div>
    </section>
  `;

  const body = container.querySelector("#pvDesignBody") as HTMLElement;
  const log = container.querySelector("#pvDesignLog") as HTMLElement;
  const evidence: Array<Record<string, unknown>> = [];

  container.querySelectorAll<HTMLButtonElement>("[data-design-tab]").forEach((tab) => {
    tab.addEventListener("click", () => {
      active = tab.getAttribute("data-design-tab") as Kind;
      container.querySelectorAll("[data-design-tab]").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      render();
    });
  });

  function render(): void {
    const tab = TABS.find((t) => t.id === active)!;
    const fields = fieldsFor(active);
    const values = state[active];
    const result = compute(active, values);
    body.innerHTML = `
      <section class="lab-canvas-panel">
        <div class="card-header">
          <div><h2 class="card-title">${tab.label}</h2><p class="card-sub">${tab.purpose}</p></div>
        </div>
        <div class="grid grid-2" style="gap:var(--space-4);padding:var(--space-4)">
          <div class="stack">
            ${fields.map((f) => rangeField(f, values[f.key])).join("")}
            <div class="row">
              ${PRESETS.filter((p) => p.kind === active).map((p, i) => `<button class="btn btn-secondary btn-sm" data-preset="${i}" type="button">${p.label}</button>`).join("")}
              <button class="btn btn-ghost btn-sm" data-reset type="button">Reset</button>
            </div>
          </div>
          <div class="stack">
            <div class="equation">
              <span class="equation-symbol">${result.symbol}</span>
              <span class="equation-expr">${result.formula}</span>
              <span class="equation-unit">[${result.unit}]</span>
            </div>
            ${result.readouts.map((r) => `<div class="dl"><div><dt>${r.label}</dt><dd class="mono">${r.value}</dd></div></div>`).join("")}
            <div class="${result.ok ? "assumption-box" : "limitation-box"}">
              <p class="small"><strong>${result.ok ? "Engineering interpretation" : "Design check"}</strong></p>
              <p class="small">${result.message}</p>
            </div>
            <div class="lesson-note"><strong>Model limits:</strong> ${result.limits}</div>
          </div>
        </div>
      </section>
    `;

    body.querySelectorAll<HTMLInputElement>("[data-design-input]").forEach((input) => {
      input.addEventListener("input", () => {
        const next = Number(input.value);
        if (!Number.isFinite(next)) return;
        values[input.getAttribute("data-design-input")!] = next;
        render();
      });
    });
    body.querySelectorAll<HTMLButtonElement>("[data-preset]").forEach((button) => {
      button.addEventListener("click", () => {
        const preset = PRESETS.filter((p) => p.kind === active)[Number(button.getAttribute("data-preset"))];
        Object.assign(values, preset.values);
        render();
      });
    });
    body.querySelector<HTMLButtonElement>("[data-reset]")?.addEventListener("click", () => {
      Object.assign(values, valuesOf(fieldsFor(active)));
      render();
    });
  }

  function rangeField(f: Field, value: number): string {
    return `<label class="field">
      <span class="label">${f.label} <span class="mono">${formatNumber(value)} ${f.unit}</span></span>
      <input class="pv-range" type="range" min="${f.min}" max="${f.max}" step="${f.step}" value="${value}" data-design-input="${f.key}" />
      <input class="input" type="number" min="${f.min}" max="${f.max}" step="${f.step}" value="${value}" data-design-input="${f.key}" />
    </label>`;
  }

  (container.querySelector("#pvDesignRecord") as HTMLElement).addEventListener("click", () => {
    const result = compute(active, state[active]);
    evidence.push({ kind: active, inputs: { ...state[active] }, outputs: result.readouts, timestamp: new Date().toISOString() });
    log.textContent = evidence.map((e) => JSON.stringify(e)).join("\n");
  });

  (container.querySelector("#pvDesignExport") as HTMLElement).addEventListener("click", () => {
    const record = {
      attemptId: "pv-design-" + Math.random().toString(36).slice(2, 10),
      learnerId: "local-learner",
      scenarioId: "pv-design-studio",
      scenarioVersion: "1.0.0",
      engineVersion: "pv-design-1.0.0",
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
    a.download = `pv-design-${record.attemptId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  render();
}

function valuesOf(fields: Field[]): Record<string, number> {
  return Object.fromEntries(fields.map((f) => [f.key, f.value]));
}

function formatNumber(n: number): string {
  return Math.abs(n) >= 100 ? n.toFixed(0) : Math.abs(n) >= 1 ? n.toFixed(2) : n.toFixed(3);
}

interface Computed {
  symbol: string;
  formula: string;
  unit: string;
  readouts: Array<{ label: string; value: string }>;
  message: string;
  limits: string;
  ok: boolean;
}

function compute(kind: Kind, v: Record<string, number>): Computed {
  switch (kind) {
    case "array": {
      const r = sizeArray({ dailyWh: v.dailyWh, peakSunHours: v.peakSunHours, performanceRatio: v.performanceRatio });
      return {
        symbol: "P_array",
        formula: "P_array = (E_load / PR) / PSH",
        unit: "W",
        readouts: [
          { label: "Required array rating", value: `${r.arrayW.toFixed(0)} W` },
          { label: "Gross DC energy", value: `${r.grossDcWh.toFixed(0)} Wh/day` },
          { label: "Delivered energy check", value: `${r.deliveredWh.toFixed(0)} Wh/day` },
          { label: "Specific yield", value: `${r.specificYield.toFixed(2)} kWh/kWp/day` },
        ],
        message: `A ${r.arrayW.toFixed(0)} W array is the STC rating implied by the demand, the resource and the stated performance ratio. Compare it with the module count that actually fits the available area.`,
        limits: "PR is an assumption, not a measurement. It bundles temperature, soiling, mismatch, cable and inverter losses. Actual yield depends on the site resource, tilt, shading and equipment.",
        ok: true,
      };
    }
    case "battery": {
      const r = sizeBattery({
        dailyWh: v.dailyWh,
        autonomyDays: v.autonomyDays,
        bankVoltage: v.bankVoltage,
        depthOfDischarge: v.depthOfDischarge,
        pathEfficiency: v.pathEfficiency,
        temperatureDerating: v.temperatureDerating,
      }, 100);
      return {
        symbol: "C_bank",
        formula: "C = (E_load × days) / (V × DOD × η × f_temp)",
        unit: "Ah",
        readouts: [
          { label: "Minimum nominal capacity", value: `${r.capacityAh.toFixed(0)} Ah` },
          { label: "Stored energy required", value: `${r.storedWh.toFixed(0)} Wh` },
          { label: "Series elements (12 V)", value: `${r.seriesCount}` },
          { label: "Parallel strings (100 Ah)", value: `${r.parallelCount}` },
          { label: "Installed capacity", value: `${r.installedAh.toFixed(0)} Ah` },
        ],
        message: `At ${v.bankVoltage} V, the bank needs about ${r.capacityAh.toFixed(0)} Ah of nominal capacity. Rounding to whole series/parallel elements gives ${r.installedAh.toFixed(0)} Ah, which is the number to check against the manufacturer's charge profile.`,
        limits: "Assumes a constant path efficiency and a single DOD. Real capacity falls with discharge rate, age and temperature. Lithium and lead-acid banks have different usable DOD and charge requirements.",
        ok: true,
      };
    }
    case "string": {
      const r = stringWindow({
        vocStc: v.vocStc,
        vmpStc: v.vmpStc,
        betaVoc: v.betaVoc,
        minCellC: v.minCellC,
        maxCellC: v.maxCellC,
        maxDcVoltage: v.maxDcVoltage,
        minMppVoltage: v.minMppVoltage,
      });
      return {
        symbol: "N",
        formula: "N_max = ⌊V_dc,max / Voc(cold)⌋;  N_min = ⌈V_mppt,min / Vmp(hot)⌉",
        unit: "modules",
        readouts: [
          { label: "Cold module Voc", value: `${r.vocColdModule.toFixed(2)} V` },
          { label: "Hot module Vmp", value: `${r.vmpHotModule.toFixed(2)} V` },
          { label: "Maximum modules in series", value: `${r.maxModules}` },
          { label: "Minimum modules in series", value: `${r.minModules}` },
          { label: "Window exists", value: r.feasible ? "Yes" : "No" },
        ],
        message: r.feasible
          ? `Any series count from ${r.minModules} to ${r.maxModules} satisfies both voltage limits. The choice inside that window is a trade between voltage headroom, cable current, shading exposure and future expansion.`
          : `No series count satisfies both limits. The array voltage window is too narrow for this inverter: change the module count per string, the inverter, or both. Do not relax a limit to make the arithmetic work.`,
        limits: "Uses the Voc coefficient for both cold Voc and hot Vmp as a teaching simplification. Manufacturing tolerance, connector voltage rise and the module's Vmp coefficient must be added in a real design.",
        ok: r.feasible,
      };
    }
    case "cable": {
      const r = voltageDrop({
        lengthM: v.lengthM,
        currentA: v.currentA,
        areaMm2: v.areaMm2,
        resistivity: v.resistivity,
        systemVoltage: v.systemVoltage,
      });
      const ok = r.dropPercent <= 3;
      return {
        symbol: "ΔV",
        formula: "ΔV = I × 2ρL / A",
        unit: "V",
        readouts: [
          { label: "Voltage drop", value: `${r.dropV.toFixed(2)} V` },
          { label: "Voltage drop", value: `${r.dropPercent.toFixed(2)} %` },
          { label: "Loop resistance", value: `${r.loopResistance.toFixed(3)} Ω` },
          { label: "Cable power loss", value: `${r.lossW.toFixed(1)} W` },
        ],
        message: ok
          ? `At ${r.dropPercent.toFixed(2)} %, the drop is within a 3 % engineering target. This is a design target, not a quoted standard limit; the applicable installation standard and manufacturer instructions govern.`
          : `At ${r.dropPercent.toFixed(2)} %, the drop exceeds a 3 % engineering target. Increase the conductor area, shorten the run, or reduce the current. Check ampacity and derating separately.`,
        limits: "Two-wire DC only. AC three-phase uses a different factor. Resistivity is entered at operating temperature; conductor resistance rises with temperature. Ampacity, grouping and installation method are separate checks.",
        ok,
      };
    }
    case "pump": {
      const r = sizePumping({ headM: v.headM, volumeM3: v.volumeM3, efficiency: v.efficiency, peakSunHours: v.peakSunHours });
      return {
        symbol: "P_array",
        formula: "P = (ρ g h V / η) / PSH",
        unit: "W",
        readouts: [
          { label: "Hydraulic energy", value: `${r.hydraulicWh.toFixed(0)} Wh/day` },
          { label: "Array energy required", value: `${r.arrayWh.toFixed(0)} Wh/day` },
          { label: "Array rating", value: `${r.arrayW.toFixed(0)} W` },
          { label: "Average flow", value: `${r.flowM3h.toFixed(2)} m³/h` },
        ],
        message: `Lifting ${v.volumeM3} m³ through ${v.headM} m at ${(v.efficiency * 100).toFixed(0)} % system efficiency needs about ${r.arrayW.toFixed(0)} W of array. Pump selection must also meet the flow at the actual head, not just the daily energy.`,
        limits: "The head input must include friction and drawdown, not only static lift. Pump efficiency varies strongly with head and flow; use the manufacturer's curve. No MPPT or cable losses are included here.",
        ok: true,
      };
    }
  }
}

// Exposed for tests: the calculators are pure and must not depend on the DOM.
export { compute as computePvDesign, fieldsFor as pvDesignFields, TABS as PV_DESIGN_TABS };
