import { describe, it, expect } from "vitest";
import { buildRuntimeCircuit } from "../engine/circuit";
import { solveCircuit } from "../engine/solver";

function C(nodes: string[], components: any[], ground = "n0") {
  return buildRuntimeCircuit({ id: "t", nodes, groundNode: ground, components, testPoints: [{ id: "TP0", nodeId: ground, label: "g" }] });
}

describe("solver", () => {
  it("series resistor", () => {
    const c = C(["n0", "n1"], [
      { id: "bat", type: "battery", label: "bat", nodes: ["n1", "n0"], params: { voltage: 12, internalResistance: 0.05 } },
      { id: "r1", type: "resistor", label: "r", nodes: ["n1", "n0"], params: { resistance: 10 } },
    ]);
    const res = solveCircuit(c, { sourcesEnabled: true });
    expect(res.ok).toBe(true);
    const Rtot = 10 + 0.05;
    const I = 12 / Rtot;
    const Vr = I * 10;
    expect(res.nodeVoltages["n1"]).toBeCloseTo(Vr, 3);
  });

  it("parallel resistors", () => {
    const c = C(["n0", "n1"], [
      { id: "bat", type: "battery", label: "bat", nodes: ["n1", "n0"], params: { voltage: 12, internalResistance: 0 } },
      { id: "r1", type: "resistor", label: "r1", nodes: ["n1", "n0"], params: { resistance: 10 } },
      { id: "r2", type: "resistor", label: "r2", nodes: ["n1", "n0"], params: { resistance: 20 } },
    ]);
    const res = solveCircuit(c, { sourcesEnabled: true });
    expect(res.ok).toBe(true);
    // equivalent 6.667, current 1.8 A; node voltage 12
    expect(res.nodeVoltages["n1"]).toBeCloseTo(12, 6);
    expect(res.resistorCurrents["r1"]).toBeCloseTo(1.2, 6);
    expect(res.resistorCurrents["r2"]).toBeCloseTo(0.6, 6);
  });

  it("mixed circuit", () => {
    // battery -> R1 (series) -> node2 -> R2||R3 to ground
    const c = C(["n0", "n1", "n2"], [
      { id: "bat", type: "battery", label: "bat", nodes: ["n1", "n0"], params: { voltage: 12, internalResistance: 0 } },
      { id: "r1", type: "resistor", label: "r1", nodes: ["n1", "n2"], params: { resistance: 4 } },
      { id: "r2", type: "resistor", label: "r2", nodes: ["n2", "n0"], params: { resistance: 6 } },
      { id: "r3", type: "resistor", label: "r3", nodes: ["n2", "n0"], params: { resistance: 12 } },
    ]);
    const res = solveCircuit(c, { sourcesEnabled: true });
    expect(res.ok).toBe(true);
    // parallel 6||12 = 4; total 8; current 1.5; Vn2 = 6
    expect(res.nodeVoltages["n2"]).toBeCloseTo(6, 6);
  });

  it("open circuit yields zero current and source voltage at node", () => {
    const c = C(["n0", "n1", "n2"], [
      { id: "bat", type: "battery", label: "bat", nodes: ["n1", "n0"], params: { voltage: 12, internalResistance: 0.05 } },
      { id: "sw", type: "switch", label: "sw", nodes: ["n1", "n2"], initialState: { closed: false } },
      { id: "r", type: "resistor", label: "r", nodes: ["n2", "n0"], params: { resistance: 10 } },
    ]);
    const res = solveCircuit(c, { sourcesEnabled: true });
    expect(res.ok).toBe(true);
    expect(res.nodeVoltages["n2"]).toBeCloseTo(0, 3);
    expect(res.nodeVoltages["n1"]).toBeCloseTo(12, 3);
  });

  it("short circuit across ideal battery is singular", () => {
    const c = C(["n0", "n1"], [
      { id: "bat", type: "battery", label: "bat", nodes: ["n1", "n0"], params: { voltage: 12, internalResistance: 0 } },
      { id: "wire", type: "wire", label: "w", nodes: ["n1", "n0"] },
    ]);
    const res = solveCircuit(c, { sourcesEnabled: true });
    expect(res.ok).toBe(false);
    expect(res.singular).toBe(true);
  });

  it("high-resistance connection", () => {
    const c = C(["n0", "n1"], [
      { id: "bat", type: "battery", label: "bat", nodes: ["n1", "n0"], params: { voltage: 12, internalResistance: 0.05 } },
      { id: "r", type: "resistor", label: "r", nodes: ["n1", "n0"], params: { resistance: 1e6 } },
    ]);
    const res = solveCircuit(c, { sourcesEnabled: true });
    expect(res.ok).toBe(true);
    expect(res.nodeVoltages["n1"]).toBeGreaterThan(11.9);
  });

  it("voltage-source polarity reversed", () => {
    const c = C(["n0", "n1"], [
      { id: "bat", type: "battery", label: "bat", nodes: ["n1", "n0"], params: { voltage: 12, internalResistance: 0.05, reversed: true } },
    ]);
    const res = solveCircuit(c, { sourcesEnabled: true });
    expect(res.ok).toBe(true);
    expect(res.nodeVoltages["n1"]).toBeLessThan(0);
  });

  it("ideal voltage source sets node voltage directly", () => {
    const c = C(["n0", "n1"], [
      { id: "vs", type: "voltageSource", label: "Vs", nodes: ["n1", "n0"], params: { voltage: 12 } },
      { id: "r", type: "resistor", label: "R", nodes: ["n1", "n0"], params: { resistance: 3 } },
    ]);
    const res = solveCircuit(c, { sourcesEnabled: true });
    expect(res.ok).toBe(true);
    expect(res.nodeVoltages["n1"]).toBeCloseTo(12, 6);
    expect(res.resistorCurrents["r"]).toBeCloseTo(4, 6);
  });

  it("current source feeding a resistor (arrow ground→node)", () => {
    // 2 A injected into n1, single 4 Ω resistor to ground: V = I·R = 8 V.
    const c = C(["n0", "n1"], [
      { id: "is", type: "currentSource", label: "Is", nodes: ["n0", "n1"], params: { current: 2 } },
      { id: "r", type: "resistor", label: "R", nodes: ["n1", "n0"], params: { resistance: 4 } },
    ]);
    const res = solveCircuit(c, { sourcesEnabled: true });
    expect(res.ok).toBe(true);
    expect(res.nodeVoltages["n1"]).toBeCloseTo(8, 6);
    expect(res.resistorCurrents["r"]).toBeCloseTo(2, 6);
  });

  it("current source reversed (arrow node→ground)", () => {
    // Arrow n1→n0 means the source draws 2 A out of n1: V = −8 V.
    const c = C(["n0", "n1"], [
      { id: "is", type: "currentSource", label: "Is", nodes: ["n1", "n0"], params: { current: 2 } },
      { id: "r", type: "resistor", label: "R", nodes: ["n1", "n0"], params: { resistance: 4 } },
    ]);
    const res = solveCircuit(c, { sourcesEnabled: true });
    expect(res.ok).toBe(true);
    expect(res.nodeVoltages["n1"]).toBeCloseTo(-8, 6);
  });

  it("ideal voltage source shorted by a wire is singular", () => {
    const c = C(["n0", "n1"], [
      { id: "vs", type: "voltageSource", label: "Vs", nodes: ["n1", "n0"], params: { voltage: 12 } },
      { id: "wire", type: "wire", label: "w", nodes: ["n1", "n0"] },
    ]);
    const res = solveCircuit(c, { sourcesEnabled: true });
    expect(res.ok).toBe(false);
    expect(res.singular).toBe(true);
  });

  it("battery shorted by a wire still solves when it has internal resistance", () => {
    // Not singular: the internal resistance limits the short-circuit
    // current to V / rInt = 12 / 0.05 = 240 A and the terminal voltage
    // collapses to 0.
    const c = C(["n0", "n1"], [
      { id: "bat", type: "battery", label: "bat", nodes: ["n1", "n0"], params: { voltage: 12, internalResistance: 0.05 } },
      { id: "wire", type: "wire", label: "w", nodes: ["n1", "n0"] },
    ]);
    const res = solveCircuit(c, { sourcesEnabled: true });
    expect(res.ok).toBe(true);
    expect(res.nodeVoltages["n1"]).toBeCloseTo(0, 6);
    expect(Math.abs(res.sourceCurrents["bat"])).toBeCloseTo(240, 3);
  });

  it("floating battery with a load but no ground reference is singular", () => {
    const c = C(["n0", "n1", "n2"], [
      { id: "bat", type: "battery", label: "bat", nodes: ["n1", "n2"], params: { voltage: 12, internalResistance: 0.05 } },
      { id: "r", type: "resistor", label: "r", nodes: ["n1", "n2"], params: { resistance: 10 } },
    ]);
    const res = solveCircuit(c, { sourcesEnabled: true });
    expect(res.ok).toBe(false);
    expect(res.singular).toBe(true);
  });
});