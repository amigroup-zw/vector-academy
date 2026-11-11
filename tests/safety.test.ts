import { describe, it, expect } from "vitest";
import { SafetyController } from "../engine/safety";

describe("safety", () => {
  it("isolation and verification", () => {
    const s = new SafetyController();
    s.identifySupply();
    s.isolateSupply();
    expect(s.canMeasureResistance()).toBe(false);
    expect(s.verifyIsolation([0, 0.1])).toBe(true);
    expect(s.canMeasureResistance()).toBe(true);
  });

  it("unsafe continuity attempt logged", () => {
    const s = new SafetyController();
    expect(s.canMeasureContinuity()).toBe(false);
    s.recordUnsafeMeasurement({ mode: "continuity" });
    expect(s.events.some((e) => e.type === "unsafe_measurement")).toBe(true);
  });

  it("unsafe resistance attempt before verification", () => {
    const s = new SafetyController();
    s.isolateSupply();
    expect(s.canMeasureResistance()).toBe(false);
  });
});