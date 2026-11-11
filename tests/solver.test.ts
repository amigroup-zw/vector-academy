import { describe, it, expect } from "vitest";
import { buildRuntimeCircuit } from "../engine/circuit";
import { solveCircuit } from "../engine/solver";
import type { CircuitDefinition } from "../engine/types";

function def(overrides: Partial<CircuitDefinition> = {}): CircuitDefinition {
  return {
    id: "t",
    nodes: ["n0", "n1"],
    groundNode: "n0",
    components: [],
    testPoints: [{ id: "TP0", nodeId: "n0", label: "g" }, { id: "TP1", nodeId: "n1", label: "v" }],
    ...overrides,
  };
}

describe("solver", () => {
  it("series resistor", () => {
    const c = buildRuntimeCircuit(def({
      nodes: ["n0", "n1"],
      components: [
        { id: "bat", type: "battery", label: "bat", nodes: ["n1", "n0"], params: { voltage: 12, internalResistance: 0.05 } },
        { id: "r1", type: "resistor", label: "r", nodes: ["n1", "n0"], params: { resistance: 10 } },
      ],
    }));
    const res = solveCircuit(c, { sourcesEnabled: true });
    expect(res.ok).toBe(true);
    const Rtot = 10 + 0.05;
    const I = 12 / Rtot;
    const Vr = I * 10;
    expect(res.nodeVoltages["n1"]).toBeCloseTo(Vr, 3);
  });

  it("open circuit yields zero current and source voltage at node", () => {
    const c = buildRuntimeCircuit(def({
      nodes: ["n0", "n1", "n2"],
      components: [
        { id: "bat", type: "battery", label: "bat", nodes: ["n1", "n0"], params: { voltage: 12, internalResistance: 0.05 } },
        { id: "sw", type: "switch", label: "sw", nodes: ["n1", "n2"], initialState: { closed: false } },
        { id: "r", type: "resistor", label: "r", nodes: ["n2", "n0"], params: { resistance: 10 } },
      ],
    }));
    const res = solveCircuit(c, { sourcesEnabled: true });
    expect(res.ok).toBe(true);
    // switch open: no current, n2 pulled to 0 by resistor? resistor to ground with no current => 0
    expect(res.nodeVoltages["n2"]).toBeCloseTo(0, 3);
    expect(res.nodeVoltages["n1"]).toBeCloseTo(12, 3);
  });

  it("short circuit across ideal battery is singular", () => {
    const c = buildRuntimeCircuit(def({
      nodes: ["n0", "n1"],
      components: [
        { id: "bat", type: "battery", label: "bat", nodes: ["n1", "n0"], params: { voltage: 12, internalResistance: 0 } },
        { id: "wire", type: "wire", label: "w", nodes: ["n1", "n0"] },
      ],
    }));
    const res = solveCircuit(c, { sourcesEnabled: true });
    expect(res.ok).toBe(false);
    expect(res.singular).toBe(true);
  });

  it("high-resistance connection", () => {
    const c = buildRuntimeCircuit(def({
      nodes: ["n0", "n1"],
      components: [
        { id: "bat", type: "battery", label: "bat", nodes: ["n1", "n0"], params: { voltage: 12, internalResistance: 0.05 } },
        { id: "r", type: "resistor", label: "r", nodes: ["n1", "n0"], params: { resistance: 1e6 } },
      ],
    }));
    const res = solveCircuit(c, { sourcesEnabled: true });
    expect(res.ok).toBe(true);
    // voltage ~12
    expect(res.nodeVoltages["n1"]).toBeGreaterThan(11.9);
  });

  it("voltage-source polarity reversed", () => {
    const c = buildRuntimeCircuit(def({
      nodes: ["n0", "n1"],
      components: [
        { id: "bat", type: "battery", label: "bat", nodes: ["n1", "n0"], params: { voltage: 12, internalResistance: 0.05, reversed: true } },
      ],
    }));
    // reversed flag not auto? applyFault reversed sets params.reversed. Here set param reversed true manually already.
    const res = solveCircuit(c, { sourcesEnabled: true });
    expect(res.ok).toBe(true);
    expect(res.nodeVoltages["n1"]).toBeLessThan(0);
  });
});