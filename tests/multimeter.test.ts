import { describe, it, expect } from "vitest";
import { buildRuntimeCircuit } from "../engine/circuit";
import { measureVoltageDC, measureResistance, measureContinuity } from "../engine/multimeter";
import type { CircuitDefinition } from "../engine/types";

describe("multimeter", () => {
  it("voltage measurement", () => {
    const c = buildRuntimeCircuit({
      id: "t", nodes: ["n0", "n1"], groundNode: "n0",
      components: [
        { id: "bat", type: "battery", label: "bat", nodes: ["n1", "n0"], params: { voltage: 12, internalResistance: 0.05 } },
        { id: "r", type: "resistor", label: "r", nodes: ["n1", "n0"], params: { resistance: 10 } },
      ],
      testPoints: [{ id: "TP0", nodeId: "n0", label: "g" }, { id: "TP1", nodeId: "n1", label: "v" }],
    });
    const m = measureVoltageDC(c, "n1", "n0", true);
    expect(m.valid).toBe(true);
    expect(m.value).toBeCloseTo(11.9403, 2);
  });

  it("probe reversal", () => {
    const c = buildRuntimeCircuit({
      id: "t", nodes: ["n0", "n1"], groundNode: "n0",
      components: [
        { id: "bat", type: "battery", label: "bat", nodes: ["n1", "n0"], params: { voltage: 12, internalResistance: 0.05 } },
      ],
      testPoints: [{ id: "TP0", nodeId: "n0", label: "g" }, { id: "TP1", nodeId: "n1", label: "v" }],
    });
    const m1 = measureVoltageDC(c, "n1", "n0", true);
    const m2 = measureVoltageDC(c, "n0", "n1", true);
    expect(m1.value).toBeCloseTo(-(m2.value as number), 6);
  });

  it("resistance measurement", () => {
    const c = buildRuntimeCircuit({
      id: "t", nodes: ["n0", "n1"], groundNode: "n0",
      components: [
        { id: "r", type: "resistor", label: "r", nodes: ["n1", "n0"], params: { resistance: 100 } },
      ],
      testPoints: [{ id: "TP0", nodeId: "n0", label: "g" }, { id: "TP1", nodeId: "n1", label: "v" }],
    });
    const m = measureResistance(c, "n1", "n0");
    expect(m.valid).toBe(true);
    expect(m.value).toBeCloseTo(100, 1);
  });

  it("continuity threshold", () => {
    const c = buildRuntimeCircuit({
      id: "t", nodes: ["n0", "n1"], groundNode: "n0",
      components: [
        { id: "r", type: "resistor", label: "r", nodes: ["n1", "n0"], params: { resistance: 10 } },
      ],
      testPoints: [{ id: "TP0", nodeId: "n0", label: "g" }, { id: "TP1", nodeId: "n1", label: "v" }],
    });
    const m = measureContinuity(c, "n1", "n0", 50);
    expect(m.beep).toBe(true);
  });

  it("open circuit resistance is OL", () => {
    const c = buildRuntimeCircuit({
      id: "t", nodes: ["n0", "n1"], groundNode: "n0",
      components: [],
      testPoints: [{ id: "TP0", nodeId: "n0", label: "g" }, { id: "TP1", nodeId: "n1", label: "v" }],
    });
    const m = measureResistance(c, "n1", "n0");
    expect(m.overload).toBe(true);
  });

  it("isolated supply-side node does not invalidate safe-isolation voltage measurements", () => {
    // Supply isolated, fuse open: n1 is left floating. Measuring the lamp
    // (n3 to ground) must still return a valid 0 V reading rather than a
    // solver failure caused by the unrelated floating node.
    const c = buildRuntimeCircuit({
      id: "t", nodes: ["n0", "n1", "n2", "n3"], groundNode: "n0",
      components: [
        { id: "bat", type: "battery", label: "bat", nodes: ["n1", "n0"], params: { voltage: 12, internalResistance: 0.05 } },
        { id: "fuse", type: "fuse", label: "fuse", nodes: ["n1", "n2"], params: { resistance: 0.1 }, initialState: { blown: true } },
        { id: "sw", type: "switch", label: "sw", nodes: ["n2", "n3"], initialState: { closed: true } },
        { id: "lamp", type: "lamp", label: "lamp", nodes: ["n3", "n0"], params: { nominalVoltage: 12, nominalPower: 21 } },
      ],
      testPoints: [{ id: "TP0", nodeId: "n0", label: "g" }, { id: "TP3", nodeId: "n3", label: "lamp" }],
    });
    const m = measureVoltageDC(c, "n3", "n0", false);
    expect(m.valid).toBe(true);
    expect(m.value).toBeCloseTo(0, 6);
  });
});