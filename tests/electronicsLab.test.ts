import { describe, it, expect } from "vitest";

import { buildRuntimeCircuit } from "../engine/circuit";
import { solveCircuit } from "../engine/solver";
import { measureVoltageDC } from "../engine/multimeter";
import type { CircuitDefinition } from "../engine/types";

/**
 * The circuit the Electronics Lab 001 investigation runs on:
 *   supply (n_pos → gnd) — switch SW (n_pos → n_mid) — R1 (n_mid → gnd)
 * so that the voltage across R1 is the voltage at TP2 relative to TP3.
 */
function labCircuit(supplyV: number, r1: number, switchClosed: boolean) {
  const def: CircuitDefinition = {
    id: "electronics-lab-001",
    nodes: ["n_pos", "n_mid", "gnd"],
    groundNode: "gnd",
    components: [
      { id: "BAT", type: "battery", label: "Supply", nodes: ["n_pos", "gnd"], params: { voltage: supplyV, internalResistance: 0 } },
      { id: "SW", type: "switch", label: "SW", nodes: ["n_pos", "n_mid"], initialState: { closed: switchClosed } },
      { id: "R1", type: "resistor", label: "R1", nodes: ["n_mid", "gnd"], params: { resistance: r1 } },
    ],
    testPoints: [
      { id: "TP_POS", nodeId: "n_pos", label: "TP1" },
      { id: "TP_MID", nodeId: "n_mid", label: "TP2" },
      { id: "TP_GND", nodeId: "gnd", label: "TP3" },
    ],
  };
  return buildRuntimeCircuit(def);
}

describe("electronics laboratory circuit", () => {
  it("solves the nominal circuit to the Ohm's law values", () => {
    const circuit = labCircuit(12, 330, true);
    const res = solveCircuit(circuit, { sourcesEnabled: true });
    expect(res.ok).toBe(true);
    expect(res.nodeVoltages["n_mid"]).toBeCloseTo(12, 6);
    expect(Math.abs(res.resistorCurrents["R1"])).toBeCloseTo(12 / 330, 9);
  });

  it("measures the voltage across R1 with the instrument", () => {
    const circuit = labCircuit(12, 330, true);
    const measurement = measureVoltageDC(circuit, "n_mid", "gnd", true);
    expect(measurement.valid).toBe(true);
    expect(measurement.value).toBeCloseTo(12, 3);
  });

  it("carries no current with the switch open", () => {
    const circuit = labCircuit(12, 330, false);
    const res = solveCircuit(circuit, { sourcesEnabled: true });
    expect(res.ok).toBe(true);
    expect(Math.abs(res.resistorCurrents["R1"] ?? 0)).toBeLessThan(1e-9);
  });

  it("shows the deviation when the fitted resistance is not the marked value", () => {
    const nominal = solveCircuit(labCircuit(12, 330, true), { sourcesEnabled: true });
    const actual = solveCircuit(labCircuit(12, 470, true), { sourcesEnabled: true });
    // The voltage across R1 is unchanged: an ideal source holds its voltage.
    expect(actual.nodeVoltages["n_mid"]).toBeCloseTo(nominal.nodeVoltages["n_mid"] ?? 0, 6);
    // The current falls in proportion to the resistance.
    expect(Math.abs(actual.resistorCurrents["R1"])).toBeCloseTo(12 / 470, 9);
    expect(Math.abs(actual.resistorCurrents["R1"])).toBeLessThan(Math.abs(nominal.resistorCurrents["R1"] ?? 0));
  });

  it("scales the current with the supply voltage at fixed resistance", () => {
    const res = solveCircuit(labCircuit(24, 330, true), { sourcesEnabled: true });
    expect(Math.abs(res.resistorCurrents["R1"])).toBeCloseTo(24 / 330, 9);
  });
});
