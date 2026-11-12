import { describe, it, expect } from "vitest";
import { ScenarioSchema } from "../schemas/scenario";
import scenarioJson from "../content/scenarios/lamp-12v-open-fuse.json";
import { buildRuntimeCircuit, applyFault } from "../engine/circuit";
import { measureVoltageDC, measureResistance, measureContinuity } from "../engine/multimeter";
import type { Scenario } from "../engine/types";

const scenario = ScenarioSchema.parse(scenarioJson) as unknown as Scenario;

function makeCircuit() {
  const c = buildRuntimeCircuit(scenario.circuit);
  applyFault(c, scenario.fault);
  return c;
}

function tp(id: string): string {
  const t = scenario.circuit.testPoints.find((x) => x.id === id);
  return t ? t.nodeId : id;
}

describe("multimeter - lamp scenario (open fuse)", () => {
  describe("voltage mode (sources enabled)", () => {
    it("TP1 to TP0 (battery) ≈ 12 V", () => {
      const c = makeCircuit();
      const m = measureVoltageDC(c, tp("TP1"), tp("TP0"), true);
      expect(m.valid).toBe(true);
      expect(m.value).toBeCloseTo(12, 2);
    });
    it("TP2 to TP0 (load side of open fuse) ≈ 0 V", () => {
      const c = makeCircuit();
      const m = measureVoltageDC(c, tp("TP2"), tp("TP0"), true);
      expect(m.valid).toBe(true);
      expect(m.value).toBeCloseTo(0, 2);
    });
    it("TP3 to TP0 (lamp) ≈ 0 V", () => {
      const c = makeCircuit();
      const m = measureVoltageDC(c, tp("TP3"), tp("TP0"), true);
      expect(m.valid).toBe(true);
      expect(m.value).toBeCloseTo(0, 2);
    });
    it("TP1 to TP2 ≈ 12 V (across open fuse)", () => {
      const c = makeCircuit();
      const m = measureVoltageDC(c, tp("TP1"), tp("TP2"), true);
      expect(m.valid).toBe(true);
      expect(m.value).toBeCloseTo(12, 2);
    });
    it("probe reversal gives negated value", () => {
      const c = makeCircuit();
      const a = measureVoltageDC(c, tp("TP1"), tp("TP0"), true);
      const b = measureVoltageDC(c, tp("TP0"), tp("TP1"), true);
      expect(a.value).toBeCloseTo(-(b.value as number), 6);
    });
    it("same node probes invalid", () => {
      const c = makeCircuit();
      const m = measureVoltageDC(c, tp("TP1"), tp("TP1"), true);
      expect(m.valid).toBe(false);
    });
  });

  describe("resistance mode (sources disabled)", () => {
    it("TP3 to TP0 (lamp) ≈ 6.86 Ω", () => {
      const c = makeCircuit();
      const m = measureResistance(c, tp("TP3"), tp("TP0"));
      expect(m.valid).toBe(true);
      expect(m.overload).toBe(false);
      expect(m.value).toBeCloseTo(12 * 12 / 21, 2);
    });
    it("TP2 to TP0 (lamp via closed switch) ≈ 6.86 Ω", () => {
      const c = makeCircuit();
      const m = measureResistance(c, tp("TP2"), tp("TP0"));
      expect(m.valid).toBe(true);
      expect(m.overload).toBe(false);
      expect(m.value).toBeCloseTo(12 * 12 / 21, 2);
    });
    it("TP2 to TP3 (closed switch) cannot be resolved by test-source method (valid:false)", () => {
      const c = makeCircuit();
      const m = measureResistance(c, tp("TP2"), tp("TP3"));
      // The two probes land on the same supernode (closed switch is an ideal
      // short), so the 1 V test source is degenerate and the solver returns
      // null. The multimeter reports this as invalid rather than NaN.
      // See docs/ENGINE_FINDINGS.md (F-001).
      expect(m.valid).toBe(false);
      expect(Number.isFinite(m.value as number) || m.value === null).toBe(true);
    });
    it("TP1 to TP2 (open fuse) is OL", () => {
      const c = makeCircuit();
      const m = measureResistance(c, tp("TP1"), tp("TP2"));
      expect(m.valid).toBe(true);
      expect(m.overload).toBe(true);
      expect(m.value).toBeNull();
    });
    it("TP1 to TP0 (battery side, isolated) is OL", () => {
      const c = makeCircuit();
      const m = measureResistance(c, tp("TP1"), tp("TP0"));
      expect(m.valid).toBe(true);
      expect(m.overload).toBe(true);
    });
    it("same node probes invalid", () => {
      const c = makeCircuit();
      const m = measureResistance(c, tp("TP2"), tp("TP2"));
      expect(m.valid).toBe(false);
    });
  });

  describe("continuity mode", () => {
    it("TP3 to TP0 beeps (lamp resistance <= 50 Ω)", () => {
      const c = makeCircuit();
      const m = measureContinuity(c, tp("TP3"), tp("TP0"));
      expect(m.valid).toBe(true);
      expect(m.beep).toBe(true);
      expect(m.overload).toBe(false);
    });
    it("TP2 to TP3 (closed switch) cannot be resolved (invalid, no beep)", () => {
      const c = makeCircuit();
      const m = measureContinuity(c, tp("TP2"), tp("TP3"));
      // See F-001: shorted probe path is singular.
      expect(m.valid).toBe(false);
      expect(m.beep).toBe(false);
    });
    it("TP1 to TP2 does not beep (open fuse)", () => {
      const c = makeCircuit();
      const m = measureContinuity(c, tp("TP1"), tp("TP2"));
      expect(m.valid).toBe(true);
      expect(m.beep).toBe(false);
      expect(m.overload).toBe(true);
    });
    it("same node probes invalid", () => {
      const c = makeCircuit();
      const m = measureContinuity(c, tp("TP1"), tp("TP1"));
      expect(m.valid).toBe(false);
    });
  });

  describe("probe on wrong points", () => {
    it("measuring across supply and load with fuse open shows full battery voltage", () => {
      const c = makeCircuit();
      const m = measureVoltageDC(c, tp("TP1"), tp("TP3"), true);
      expect(m.valid).toBe(true);
      expect(m.value).toBeCloseTo(12, 2);
    });
    it("resistance TP1 to TP3 (through open fuse) is OL", () => {
      const c = makeCircuit();
      const m = measureResistance(c, tp("TP1"), tp("TP3"));
      expect(m.overload).toBe(true);
    });
  });
});
