import { describe, it, expect } from "vitest";
import {
  sizeArray,
  sizeBattery,
  stringWindow,
  voltageDrop,
  chargeControllerCurrent,
  checkInverter,
  sizePumping,
} from "../engine/pvDesign";
import { pvFigureSvg, PV_FIGURE_KINDS } from "../src/ui/pvFigures";
import { computePvDesign } from "../src/views/labPvDesign";

describe("array sizing", () => {
  it("converts a daily demand into an STC array rating through the performance ratio", () => {
    const r = sizeArray({ dailyWh: 4800, peakSunHours: 5.2, performanceRatio: 0.75 });
    expect(r.grossDcWh).toBeCloseTo(6400, 6);
    expect(r.arrayW).toBeCloseTo(1230.769, 2);
    expect(r.deliveredWh).toBeCloseTo(4800, 6);
  });

  it("rejects a performance ratio outside the physical range by clamping", () => {
    const r = sizeArray({ dailyWh: 1000, peakSunHours: 4, performanceRatio: 5 });
    expect(r.arrayW).toBeCloseTo(250, 6);
  });
});

describe("battery sizing", () => {
  it("uses autonomy, DOD, efficiency and temperature in the denominator", () => {
    const r = sizeBattery({
      dailyWh: 4800,
      autonomyDays: 2,
      bankVoltage: 48,
      depthOfDischarge: 0.5,
      pathEfficiency: 0.9,
      temperatureDerating: 0.9,
    });
    expect(r.storedWh).toBeCloseTo(23703.7, 0);
    expect(r.capacityAh).toBeCloseTo(493.83, 1);
    expect(r.seriesCount).toBe(4);
    expect(r.parallelCount).toBe(5);
    expect(r.installedAh).toBe(500);
  });

  it("never returns less than one series element", () => {
    const r = sizeBattery({
      dailyWh: 100,
      autonomyDays: 1,
      bankVoltage: 12,
      depthOfDischarge: 0.5,
      pathEfficiency: 0.9,
      temperatureDerating: 1,
    });
    expect(r.seriesCount).toBe(1);
    expect(r.parallelCount).toBeGreaterThanOrEqual(1);
  });
});

describe("string window", () => {
  const base = {
    vocStc: 41,
    vmpStc: 34,
    betaVoc: -0.29,
    minCellC: 0,
    maxCellC: 65,
    maxDcVoltage: 600,
    minMppVoltage: 200,
  };

  it("computes the cold Voc and hot Vmp limits", () => {
    const r = stringWindow(base);
    expect(r.vocColdModule).toBeCloseTo(43.9725, 3);
    expect(r.vmpHotModule).toBeCloseTo(30.056, 3);
    expect(r.maxModules).toBe(13);
    expect(r.minModules).toBe(7);
    expect(r.feasible).toBe(true);
  });

  it("reports an infeasible window rather than forcing an answer", () => {
    const r = stringWindow({ ...base, minMppVoltage: 560 });
    expect(r.minModules).toBeGreaterThan(r.maxModules);
    expect(r.feasible).toBe(false);
  });
});

describe("voltage drop", () => {
  it("uses the two-wire loop resistance", () => {
    const r = voltageDrop({ lengthM: 30, currentA: 9, areaMm2: 4, resistivity: 0.0225, systemVoltage: 240 });
    expect(r.loopResistance).toBeCloseTo(0.3375, 6);
    expect(r.dropV).toBeCloseTo(3.0375, 6);
    expect(r.dropPercent).toBeCloseTo(1.2656, 3);
    expect(r.lossW).toBeCloseTo(27.3375, 3);
  });
});

describe("charge controller and inverter checks", () => {
  it("applies the design margin to the array short-circuit current", () => {
    const r = chargeControllerCurrent({ arrayIsc: 9.5, parallelStrings: 2, safetyFactor: 1.25, controllerRating: 30 });
    expect(r.designCurrentA).toBeCloseTo(23.75, 6);
    expect(r.adequate).toBe(true);
  });

  it("separates the DC/AC ratio from the load and surge checks", () => {
    const r = checkInverter({ arrayW: 6000, inverterW: 5000, loadW: 4500, surgeW: 7000 });
    expect(r.dcAcRatio).toBeCloseTo(1.2, 6);
    expect(r.coversLoad).toBe(true);
    expect(r.coversSurge).toBe(false);
  });
});

describe("solar pumping", () => {
  it("computes hydraulic energy and the array rating", () => {
    const r = sizePumping({ headM: 40, volumeM3: 20, efficiency: 0.45, peakSunHours: 5.2 });
    expect(r.hydraulicWh).toBeCloseTo(2180, 0);
    expect(r.arrayWh).toBeCloseTo(4844.44, 1);
    expect(r.arrayW).toBeCloseTo(931.62, 1);
    expect(r.flowM3h).toBeCloseTo(3.846, 2);
  });
});

describe("PV engineering figures", () => {
  it("renders every registered figure as an accessible SVG", () => {
    for (const kind of PV_FIGURE_KINDS) {
      const svg = pvFigureSvg(kind);
      expect(svg, kind).toBeTruthy();
      expect(svg!.startsWith("<svg"), kind).toBe(true);
      expect(svg).toContain('role="img"');
      expect(svg).toContain("aria-label=");
    }
  });

  it("returns null for a kind it does not own", () => {
    expect(pvFigureSvg("solar-geometry")).toBeNull();
  });
});

describe("design studio calculations", () => {
  it("drives the string tab from the same model as the engine", () => {
    const r = computePvDesign("string", {
      vocStc: 41,
      vmpStc: 34,
      betaVoc: -0.29,
      minCellC: 0,
      maxCellC: 65,
      maxDcVoltage: 600,
      minMppVoltage: 200,
    });
    expect(r.readouts.some((x) => x.label === "Maximum modules in series" && x.value === "13")).toBe(true);
    expect(r.ok).toBe(true);
  });

  it("marks an infeasible string design as not ok", () => {
    const r = computePvDesign("string", {
      vocStc: 41,
      vmpStc: 34,
      betaVoc: -0.29,
      minCellC: 0,
      maxCellC: 65,
      maxDcVoltage: 300,
      minMppVoltage: 280,
    });
    expect(r.ok).toBe(false);
  });
});
