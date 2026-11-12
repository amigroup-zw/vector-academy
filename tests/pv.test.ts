import { describe, it, expect } from "vitest";
import {
  ILLUSTRATIVE_PV_MODULE,
  calibrateModule,
  operatingPointParams,
  currentAtVoltage,
  voltageAtCurrent,
  maximumPowerPoint,
  sweepCurve,
  loadOperatingPoint,
  evaluateString,
  checkInverterWindow,
  estimateCellTemperature,
  thermalVoltage,
  PV_STC_IRRADIANCE,
  PV_STC_TEMPERATURE,
} from "../engine/pv";

const cal = calibrateModule(ILLUSTRATIVE_PV_MODULE);
const opStc = operatingPointParams(cal, PV_STC_IRRADIANCE, PV_STC_TEMPERATURE);

describe("PV model - validation against datasheet (STC)", () => {
  it("reproduces datasheet Voc at STC", () => {
    // At I = 0 the diode voltage equals Voc by construction of the calibration.
    const v = voltageAtCurrent(opStc, 0);
    expect(v).toBeCloseTo(ILLUSTRATIVE_PV_MODULE.vocStc, 3);
  });

  it("reproduces datasheet Isc at STC within shunt leakage", () => {
    const i = currentAtVoltage(opStc, 0);
    // The assumed shunt resistance (Rsh) bleeds a small leakage current, so
    // the modelled short-circuit current is marginally below the datasheet
    // value. This is a physical effect of the Rsh assumption, not a
    // calibration error.
    expect(i).toBeLessThan(ILLUSTRATIVE_PV_MODULE.iscStc);
    expect(i).toBeGreaterThan(ILLUSTRATIVE_PV_MODULE.iscStc * 0.99);
  });

  it("reproduces datasheet Vmp/Imp at STC", () => {
    const vmp = voltageAtCurrent(opStc, ILLUSTRATIVE_PV_MODULE.impStc);
    expect(vmp).toBeCloseTo(ILLUSTRATIVE_PV_MODULE.vmpStc, 2);
  });

  it("maximum power point is close to datasheet Pmax", () => {
    const mpp = maximumPowerPoint(opStc);
    const datasheetPmax = ILLUSTRATIVE_PV_MODULE.vmpStc * ILLUSTRATIVE_PV_MODULE.impStc;
    expect(mpp.power).toBeGreaterThan(datasheetPmax * 0.97);
    expect(mpp.power).toBeLessThan(datasheetPmax * 1.03);
  });

  it("thermal voltage is physically plausible", () => {
    expect(thermalVoltage(25)).toBeCloseTo(0.02569, 4);
    expect(thermalVoltage(-40)).toBeLessThan(thermalVoltage(25));
  });
});

describe("PV model - physical behaviour", () => {
  it("current decreases monotonically with voltage", () => {
    let previous = Infinity;
    for (let v = 0; v <= 40; v += 1) {
      const i = currentAtVoltage(opStc, v);
      expect(i).toBeLessThanOrEqual(previous + 1e-9);
      previous = i;
    }
  });

  it("irradiance increase raises current and power", () => {
    const low = maximumPowerPoint(operatingPointParams(cal, 500, 25));
    const high = maximumPowerPoint(operatingPointParams(cal, 1000, 25));
    expect(high.current).toBeGreaterThan(low.current);
    expect(high.power).toBeGreaterThan(low.power);
  });

  it("temperature increase lowers Voc and Pmax", () => {
    const cold = maximumPowerPoint(operatingPointParams(cal, 1000, 5));
    const hot = maximumPowerPoint(operatingPointParams(cal, 1000, 45));
    expect(hot.voltage).toBeLessThan(cold.voltage);
    expect(hot.power).toBeLessThan(cold.power);
  });

  it("Voc rises at low temperature (design-critical behaviour)", () => {
    const cold = operatingPointParams(cal, 1000, -10);
    const warm = operatingPointParams(cal, 1000, 25);
    expect(cold.voc).toBeGreaterThan(warm.voc);
  });

  it("sweep curve is continuous and non-negative", () => {
    const curve = sweepCurve(opStc, 60);
    expect(curve.length).toBe(61);
    for (const p of curve) {
      expect(Number.isFinite(p.voltage)).toBe(true);
      expect(Number.isFinite(p.current)).toBe(true);
      expect(p.power).toBeGreaterThanOrEqual(0);
    }
  });

  it("load operating point satisfies V = I*R", () => {
    const r = 4; // ≈ Vmp/Imp
    const p = loadOperatingPoint(opStc, r);
    expect(p.voltage / p.current).toBeCloseTo(r, 3);
    expect(p.power).toBeGreaterThan(0);
  });
});

describe("PV model - string configurations", () => {
  it("series increases Voc and keeps current", () => {
    const one = evaluateString(cal, { series: 1, parallel: 1 }, 1000, 25);
    const two = evaluateString(cal, { series: 2, parallel: 1 }, 1000, 25);
    expect(two.voc).toBeGreaterThan(one.voc * 1.8);
    expect(two.point.current).toBeCloseTo(one.point.current, 1);
  });

  it("parallel increases current and keeps voltage", () => {
    const one = evaluateString(cal, { series: 1, parallel: 1 }, 1000, 25);
    const two = evaluateString(cal, { series: 1, parallel: 2 }, 1000, 25);
    expect(two.point.current).toBeCloseTo(one.point.current * 2, 1);
    expect(two.point.voltage).toBeCloseTo(one.point.voltage, 1);
  });

  it("series power scales with module count", () => {
    const one = evaluateString(cal, { series: 1, parallel: 1 }, 1000, 25);
    const three = evaluateString(cal, { series: 3, parallel: 1 }, 1000, 25);
    expect(three.point.power).toBeGreaterThan(one.point.power * 2.5);
  });

  it("uniform shading reduces string power", () => {
    const clear = evaluateString(cal, { series: 2, parallel: 1 }, 1000, 25);
    const shaded = evaluateString(cal, { series: 2, parallel: 1 }, 1000, 25, [0.5, 0.5]);
    expect(shaded.point.power).toBeLessThan(clear.point.power);
  });

  it("partial shading of one module limits string current without bypass", () => {
    const result = evaluateString(cal, { series: 3, parallel: 1 }, 1000, 25, [0, 0, 0.8], false);
    expect(result.point.current).toBeLessThan(ILLUSTRATIVE_PV_MODULE.iscStc * 0.8);
  });

  it("bypass diode behaviour is detected for a fully shaded module", () => {
    const result = evaluateString(cal, { series: 3, parallel: 1 }, 1000, 25, [0, 0, 1.0], true);
    expect(result.bypassActive.some((b) => b)).toBe(true);
  });
});

describe("PV model - inverter compatibility", () => {
  it("flags a string exceeding the inverter DC voltage window", () => {
    // 12 modules at -10 °C: Voc/module = 41 x (1 - 0.0029 x 35) = 45.16 V
    // => string Voc = 542 V, above a 500 V inverter maximum.
    const result = evaluateString(cal, { series: 12, parallel: 1 }, 1000, -10);
    const check = checkInverterWindow(result, { maxDcVoltage: 500, minMppVoltage: 200, maxDcCurrent: 20 });
    expect(check.ok).toBe(false);
    expect(check.reasons.join(" ")).toMatch(/exceeds inverter maximum/);
  });

  it("accepts a compatible string", () => {
    const result = evaluateString(cal, { series: 10, parallel: 1 }, 1000, 25);
    const check = checkInverterWindow(result, { maxDcVoltage: 600, minMppVoltage: 200, maxDcCurrent: 20 });
    expect(check.ok).toBe(true);
  });
});

describe("PV model - thermal estimation", () => {
  it("cell temperature rises with irradiance and ambient temperature", () => {
    const cool = estimateCellTemperature(15, 200, 45);
    const hot = estimateCellTemperature(30, 1000, 45);
    expect(hot).toBeGreaterThan(cool);
  });
});
