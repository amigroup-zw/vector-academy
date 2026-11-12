import { describe, it, expect } from "vitest";
import { buildRuntimeCircuit } from "../engine/circuit";
import { solveCircuit } from "../engine/solver";
import { measureVoltageDC, measureResistance, measureContinuity } from "../engine/multimeter";
import type { CircuitDefinition } from "../engine/types";

const TOL = 1e-6;

describe("Independent Electrical Verification - Electronics Lab", () => {
  it("Test 1: Single resistor 10V, 1kΩ", () => {
    // Analytical: I=10mA, V_R=10V, P=100mW
    const def: CircuitDefinition = {
      id: "t1",
      nodes: ["n0", "n1"],
      groundNode: "n0",
      components: [
        { id: "v1", type: "battery", label: "V1", nodes: ["n1", "n0"], params: { voltage: 10, internalResistance: 0.01 }, initialState: {} },
        { id: "r1", type: "resistor", label: "R1", nodes: ["n1", "n0"], params: { resistance: 1000 }, initialState: {} },
      ],
      testPoints: []
    };
    const circ = buildRuntimeCircuit(def);
    const res = solveCircuit(circ, { sourcesEnabled: true });
    expect(res.ok).toBe(true);
    const v1 = res.nodeVoltages["n1"];
    expect(Math.abs(v1 - 10)).toBeLessThan(1e-3); // with small internal R
    // Current from source
    const iSrc = res.sourceCurrents["v1"] || res.sourceCurrents[Object.keys(res.sourceCurrents)[0]];
    // For simple case, current should be ~10mA
    expect(Math.abs(Math.abs(iSrc) - 0.01)).toBeLessThan(1e-3);
  });

  it("Test 2: Series resistors 12V, 1kΩ, 2kΩ", () => {
    // Rtotal=3k, I=4mA, V1=4V, V2=8V
    const def: CircuitDefinition = {
      id: "t2",
      nodes: ["n0", "n1", "n2"],
      groundNode: "n0",
      components: [
        { id: "v1", type: "battery", label: "V1", nodes: ["n1", "n0"], params: { voltage: 12, internalResistance: 0.01 }, initialState: {} },
        { id: "r1", type: "resistor", label: "R1", nodes: ["n1", "n2"], params: { resistance: 1000 }, initialState: {} },
        { id: "r2", type: "resistor", label: "R2", nodes: ["n2", "n0"], params: { resistance: 2000 }, initialState: {} },
      ],
      testPoints: []
    };
    const circ = buildRuntimeCircuit(def);
    const res = solveCircuit(circ, { sourcesEnabled: true });
    expect(res.ok).toBe(true);
    expect(Math.abs(res.nodeVoltages["n1"] - 12)).toBeLessThan(1e-2);
    // Rtotal = 3k, so I = 4 mA and the drop across R2 (n2 to n0) is 4 mA x 2k = 8 V.
    expect(Math.abs(res.nodeVoltages["n2"] - 8)).toBeLessThan(1e-2);
  });

  it("Test 2b: Series resistors corrected", () => {
    const def: CircuitDefinition = {
      id: "t2b",
      nodes: ["n0", "n1", "n2"],
      groundNode: "n0",
      components: [
        { id: "v1", type: "battery", label: "V1", nodes: ["n1", "n0"], params: { voltage: 12, internalResistance: 0.01 }, initialState: {} },
        { id: "r1", type: "resistor", label: "R1", nodes: ["n1", "n2"], params: { resistance: 1000 }, initialState: {} },
        { id: "r2", type: "resistor", label: "R2", nodes: ["n2", "n0"], params: { resistance: 2000 }, initialState: {} },
      ],
      testPoints: []
    };
    const circ = buildRuntimeCircuit(def);
    const res = solveCircuit(circ, { sourcesEnabled: true });
    expect(res.ok).toBe(true);
    // V2 across R2 (n2 to n0): 12*2000/(3000)=8V
    expect(Math.abs(res.nodeVoltages["n2"] - 8)).toBeLessThan(5e-3);
    expect(Math.abs(res.nodeVoltages["n1"] - 12)).toBeLessThan(5e-3);
  });

  it("Test 3: Parallel resistors 12V, 1kΩ, 2kΩ", () => {
    const def: CircuitDefinition = {
      id: "t3",
      nodes: ["n0", "n1"],
      groundNode: "n0",
      components: [
        { id: "v1", type: "battery", label: "V1", nodes: ["n1", "n0"], params: { voltage: 12, internalResistance: 0.01 }, initialState: {} },
        { id: "r1", type: "resistor", label: "R1", nodes: ["n1", "n0"], params: { resistance: 1000 }, initialState: {} },
        { id: "r2", type: "resistor", label: "R2", nodes: ["n1", "n0"], params: { resistance: 2000 }, initialState: {} },
      ],
      testPoints: []
    };
    const circ = buildRuntimeCircuit(def);
    const res = solveCircuit(circ, { sourcesEnabled: true });
    expect(res.ok).toBe(true);
    expect(Math.abs(res.nodeVoltages["n1"] - 12)).toBeLessThan(5e-3);
  });

  it("Test 4: Voltage divider 12V, 2kΩ, 4kΩ - output across R2 is 8V", () => {
    const def: CircuitDefinition = {
      id: "t4",
      nodes: ["n0", "n1", "n2"],
      groundNode: "n0",
      components: [
        { id: "v1", type: "battery", label: "V1", nodes: ["n1", "n0"], params: { voltage: 12, internalResistance: 0.01 }, initialState: {} },
        { id: "r1", type: "resistor", label: "R1", nodes: ["n1", "n2"], params: { resistance: 2000 }, initialState: {} },
        { id: "r2", type: "resistor", label: "R2", nodes: ["n2", "n0"], params: { resistance: 4000 }, initialState: {} },
      ],
      testPoints: []
    };
    const circ = buildRuntimeCircuit(def);
    const res = solveCircuit(circ, { sourcesEnabled: true });
    expect(res.ok).toBe(true);
    expect(Math.abs(res.nodeVoltages["n2"] - 8)).toBeLessThan(5e-3);
  });

  it("Multimeter voltage measurement accuracy", () => {
    const def: CircuitDefinition = {
      id: "tm1",
      nodes: ["n0", "n1"],
      groundNode: "n0",
      components: [
        { id: "v1", type: "battery", label: "V1", nodes: ["n1", "n0"], params: { voltage: 12, internalResistance: 0 }, initialState: {} },
        { id: "r1", type: "resistor", label: "R1", nodes: ["n1", "n0"], params: { resistance: 1000 }, initialState: {} },
      ],
      testPoints: []
    };
    const circ = buildRuntimeCircuit(def);
    const mv = measureVoltageDC(circ, "n1", "n0", true);
    expect(mv.valid).toBe(true);
    expect(Math.abs((mv.value||0) - 12)).toBeLessThan(1e-2);
  });

  it("Detects solver failure on invalid topology", () => {
    const def: CircuitDefinition = {
      id: "bad1",
      nodes: ["n0", "n1", "n2"],
      groundNode: "n0",
      components: [
        { id: "v1", type: "battery", label: "V1", nodes: ["n1", "n2"], params: { voltage: 12, internalResistance: 0.01 }, initialState: {} },
      ],
      testPoints: []
    };
    const circ = buildRuntimeCircuit(def);
    const res = solveCircuit(circ, { sourcesEnabled: true });
    // Should fail or be singular/invalid
    expect(res.ok === false || res.singular === true).toBe(true);
  });
});
