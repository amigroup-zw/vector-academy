import { describe, it, expect } from "vitest";

import { buildLabCircuitDefinition, type LabComponent } from "../src/views/labElectronics";
import { buildRuntimeCircuit } from "../engine/circuit";
import { solveCircuit } from "../engine/solver";

/**
 * The circuit the Electronics Lab 001 investigation runs on, as the learner
 * builds it on the canvas: a 12 V source, a 330 ohm resistor and a ground
 * symbol that bonds the resistor's far end to the reference node.
 */
function defaultCircuit(): LabComponent[] {
  return [
    {
      id: "v1",
      type: "vsource",
      label: "V1 (12V)",
      x: 100,
      y: 120,
      nodes: ["n1", "n0"],
      params: { voltage: 12 },
      state: {},
    },
    {
      id: "r1",
      type: "resistor",
      label: "R1",
      x: 250,
      y: 120,
      nodes: ["n1", "n2"],
      params: { resistance: 330 },
      state: {},
    },
    {
      id: "gnd1",
      type: "ground",
      label: "GND",
      x: 400,
      y: 220,
      nodes: ["n2", "n0"],
      params: {},
      state: {},
    },
  ];
}

function solve(components: LabComponent[]) {
  const def = buildLabCircuitDefinition(components, ["n0", "n1", "n2"], "n0");
  const circuit = buildRuntimeCircuit(def);
  return { def, res: solveCircuit(circuit, { sourcesEnabled: true }) };
}

describe("electronics laboratory circuit construction", () => {
  it("carries the Ohm's law current through the resistor", () => {
    const { res } = solve(defaultCircuit());
    expect(res.ok).toBe(true);
    // 12 V across 330 ohm is 36.36 mA.
    expect(Math.abs(res.resistorCurrents["r1"])).toBeCloseTo(12 / 330, 4);
  });

  it("bonds the ground node to the reference node", () => {
    // The ground symbol is a bond. If it were dropped, the bonded node would
    // float and the circuit would carry no current at all.
    const { def } = solve(defaultCircuit());
    const bond = def.components.find((c) => c.id === "gnd1");
    expect(bond).toBeTruthy();
    expect(bond?.type).toBe("wire");
    expect(bond?.nodes).toEqual(["n2", "n0"]);
  });

  it("solves the reference node to zero volts", () => {
    const { res } = solve(defaultCircuit());
    expect(res.nodeVoltages["n0"]).toBeCloseTo(0, 6);
    expect(res.nodeVoltages["n2"]).toBeCloseTo(0, 6);
    expect(res.nodeVoltages["n1"]).toBeCloseTo(12, 2);
  });

  it("scales the current with the supply voltage", () => {
    const components = defaultCircuit();
    components[0].params = { voltage: 24 };
    const { res } = solve(components);
    expect(Math.abs(res.resistorCurrents["r1"])).toBeCloseTo(24 / 330, 4);
  });

  it("scales the current inversely with the resistance", () => {
    const components = defaultCircuit();
    components[1].params = { resistance: 660 };
    const { res } = solve(components);
    expect(Math.abs(res.resistorCurrents["r1"])).toBeCloseTo(12 / 660, 4);
  });

  it("emits every component as a solver component", () => {
    const { def } = solve(defaultCircuit());
    expect(def.components).toHaveLength(3);
    expect(def.components.map((c) => c.type).sort()).toEqual(["battery", "resistor", "wire"]);
    expect(def.groundNode).toBe("n0");
  });
});
