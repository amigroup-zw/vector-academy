// src/engineering/circuits.ts
//
// Canonical engineering circuit definitions and the solver bridge.
//
// A circuit is a set of nodes (with screen coordinates so the renderer can lay
// it out consistently) and two-terminal elements. The same definition is used
// by three consumers, so a displayed circuit, a worked calculation and a
// validation test can never drift apart:
//
//   1. the schematic renderer (src/ui/schematic.ts) draws it,
//   2. the MNA solver (engine/solver.ts) computes its node voltages and branch
//      currents, and
//   3. the validation tests (tests/schematic.test.ts) assert those values.
//
// Element kinds map onto the solver as follows:
//   resistor      -> resistor        (numericValue = resistance, ohms)
//   voltageSource -> voltageSource   (numericValue = voltage, volts)
//   currentSource -> currentSource   (numericValue = current, amps)
//   wire          -> wire            (ideal short)
//   capacitor / inductor / dependentVoltageSource -> drawing only (not solved)
//
// `numericValue` is omitted for elements that are illustrative (for example a
// variable load R_L, or a dependent source whose controlling quantity is not
// modelled by the solver). Such circuits are marked `executable: false` by the
// content that uses them, and are never presented with solver readouts.

import { buildRuntimeCircuit } from "../../engine/circuit";
import { solveCircuit } from "../../engine/solver";
import type { CircuitDefinition } from "../../engine/types";

export interface EngineeringElement {
  id: string;
  kind:
    | "resistor"
    | "capacitor"
    | "inductor"
    | "voltageSource"
    | "currentSource"
    | "dependentVoltageSource"
    | "wire";
  label?: string;
  nodes?: [string, string];
  value?: string;
  numericValue?: number;
}

export interface EngineeringNode {
  id: string;
  label: string;
  x: number;
  y: number;
  ground?: boolean;
}

export interface EngineeringCircuit {
  id: string;
  title: string;
  nodes: EngineeringNode[];
  elements: EngineeringElement[];
}

export interface SolvedEngineeringCircuit {
  ok: boolean;
  error?: string;
  nodeVoltages: Record<string, number>;
  /** Current through each resistive element, keyed by element id. */
  elementCurrents: Record<string, number>;
  /** Current through each ideal voltage source, keyed by element id. */
  sourceCurrents: Record<string, number>;
}

const node = (id: string, label: string, x: number, y: number, ground = false): EngineeringNode => ({
  id,
  label,
  x,
  y,
  ground,
});

const resistor = (id: string, label: string, a: string, b: string, ohm: number): EngineeringElement => ({
  id,
  kind: "resistor",
  label,
  nodes: [a, b],
  value: `${ohm} Ω`,
  numericValue: ohm,
});

const voltageSource = (id: string, label: string, a: string, b: string, v: number): EngineeringElement => ({
  id,
  kind: "voltageSource",
  label,
  nodes: [a, b],
  value: `${v} V`,
  numericValue: v,
});

const currentSource = (id: string, label: string, a: string, b: string, aAmps: number): EngineeringElement => ({
  id,
  kind: "currentSource",
  label,
  nodes: [a, b],
  value: `${aAmps} A`,
  numericValue: aAmps,
});

const wire = (id: string, a: string, b: string): EngineeringElement => ({
  id,
  kind: "wire",
  nodes: [a, b],
});

/**
 * Converts a canonical circuit into the engine's runtime circuit and solves it
 * with the MNA solver. Only resistive/source elements with a `numericValue` are
 * stamped; illustrative elements (a variable load, a dependent source) are
 * ignored, which is why such circuits must be marked non-executable.
 */
export function solveEngineeringCircuit(circuit: EngineeringCircuit): SolvedEngineeringCircuit {
  const groundNode = circuit.nodes.find((n) => n.ground)?.id ?? "0";
  const nodeIds = circuit.nodes.map((n) => n.id);

  const components: CircuitDefinition["components"] = [];
  for (const e of circuit.elements) {
    if (!e.nodes) continue;
    const [a, b] = e.nodes;
    if (e.kind === "wire") {
      components.push({ id: e.id, type: "wire", label: e.label ?? "", nodes: [a, b] });
    } else if (e.kind === "resistor") {
      if (e.numericValue === undefined) continue;
      components.push({ id: e.id, type: "resistor", label: e.label ?? "", nodes: [a, b], params: { resistance: e.numericValue } });
    } else if (e.kind === "voltageSource") {
      if (e.numericValue === undefined) continue;
      components.push({ id: e.id, type: "voltageSource", label: e.label ?? "", nodes: [a, b], params: { voltage: e.numericValue } });
    } else if (e.kind === "currentSource") {
      if (e.numericValue === undefined) continue;
      components.push({ id: e.id, type: "currentSource", label: e.label ?? "", nodes: [a, b], params: { current: e.numericValue } });
    }
    // capacitor / inductor / dependentVoltageSource are drawing-only.
  }

  const def: CircuitDefinition = {
    id: circuit.id,
    nodes: nodeIds,
    groundNode,
    components,
    testPoints: [],
  };
  const runtime = buildRuntimeCircuit(def);
  const res = solveCircuit(runtime, { sourcesEnabled: true });
  return {
    ok: res.ok,
    error: res.error,
    nodeVoltages: res.nodeVoltages,
    elementCurrents: res.resistorCurrents,
    sourceCurrents: res.sourceCurrents,
  };
}

/* ---------------------------------------------------------------------------
 * The benchmark circuits (Circuit Analysis course).
 *
 * All values below are solver-verified by tests/schematic.test.ts. Every node
 * voltage and branch current quoted in the lesson content matches the numbers
 * the solver produces for these definitions.
 * ------------------------------------------------------------------------- */

export const CIRCUITS: Record<string, EngineeringCircuit> = {
  /* -- Nodal analysis ------------------------------------------------ */

  // N1: a single unknown node. Is = 6 A into v1, R1 = 2 Ω and R2 = 3 Ω to ground.
  "nodal-single-node": {
    id: "nodal-single-node",
    title: "Single-node network",
    nodes: [
      node("g", "reference", 320, 270, true),
      node("gl", "", 140, 270),
      node("gr", "", 500, 270),
      node("nl", "", 140, 100),
      node("v1", "v₁", 320, 100),
      node("nr", "", 500, 100),
    ],
    elements: [
      currentSource("is", "Is", "gl", "nl", 6),
      resistor("r1", "R1", "v1", "g", 2),
      resistor("r2", "R2", "nr", "gr", 3),
      wire("w1", "nl", "v1"),
      wire("w2", "v1", "nr"),
      wire("w3", "gl", "g"),
      wire("w4", "g", "gr"),
    ],
  },

  // N2: two unknown node voltages. Is = 5 A into v1; R1 = 2 Ω (v1–v2),
  // R3 = 2 Ω (v1–g), R2 = 4 Ω (v2–g). → v1 = 7.5 V, v2 = 5 V.
  "nodal-two-nodes": {
    id: "nodal-two-nodes",
    title: "Two unknown node voltages",
    nodes: [
      node("g", "reference", 300, 270, true),
      node("gl", "", 140, 270),
      node("nl", "", 140, 130),
      node("v1", "v₁", 300, 130),
      node("v2", "v₂", 460, 130),
      node("g2", "", 460, 270),
    ],
    elements: [
      currentSource("is", "Is", "gl", "nl", 5),
      resistor("r1", "R1", "v1", "v2", 2),
      resistor("r3", "R3", "v1", "g", 2),
      resistor("r2", "R2", "v2", "g2", 4),
      wire("w1", "nl", "v1"),
      wire("w2", "gl", "g"),
      wire("w3", "g", "g2"),
    ],
  },

  // N3: supernode. Vs = 6 V between v1 (+) and v2 (−); R1 = 2 Ω (v1–g),
  // R2 = 2 Ω (v2–g); Is = 5 A into v1. → v1 = 8 V, v2 = 2 V.
  "nodal-supernode": {
    id: "nodal-supernode",
    title: "Supernode",
    nodes: [
      node("g", "reference", 300, 270, true),
      node("gl", "", 140, 270),
      node("nl", "", 140, 130),
      node("v1", "v₁", 300, 130),
      node("v2", "v₂", 460, 130),
      node("g2", "", 460, 270),
    ],
    elements: [
      currentSource("is", "Is", "gl", "nl", 5),
      voltageSource("vs", "Vs", "v1", "v2", 6),
      resistor("r1", "R1", "v1", "g", 2),
      resistor("r2", "R2", "v2", "g2", 2),
      wire("w1", "nl", "v1"),
      wire("w2", "gl", "g"),
      wire("w3", "g", "g2"),
    ],
  },

  // N4: three unknown node voltages needing simultaneous equations.
  // Is1 = 6 A into v1, Is2 = 4 A into v3; R1 = 1 Ω (v1–v2), R2 = 2 Ω (v2–v3),
  // R3 = 4 Ω (v3–g). → v1 = 58 V, v2 = 52 V, v3 = 40 V.
  "nodal-complex": {
    id: "nodal-complex",
    title: "Simultaneous equations",
    nodes: [
      node("g", "reference", 360, 270, true),
      node("gl", "", 100, 270),
      node("nl", "", 100, 130),
      node("v1", "v₁", 240, 130),
      node("v2", "v₂", 360, 130),
      node("v3", "v₃", 480, 130),
      node("gr", "", 560, 270),
      node("nr", "", 560, 130),
    ],
    elements: [
      currentSource("is1", "Is1", "gl", "nl", 6),
      currentSource("is2", "Is2", "gr", "nr", 4),
      resistor("r1", "R1", "v1", "v2", 1),
      resistor("r2", "R2", "v2", "v3", 2),
      resistor("r3", "R3", "v3", "g", 4),
      wire("w1", "nl", "v1"),
      wire("w2", "nr", "v3"),
      wire("w3", "gl", "g"),
      wire("w4", "g", "gr"),
    ],
  },

  /* -- Mesh analysis -------------------------------------------------- */

  // M1: two independent meshes. Vs1 = 10 V, R1 = 2 Ω, R3 = 6 Ω, R2 = 2 Ω,
  // Vs2 = 4 V. → I1 = 2 A, I2 = 1 A (nodes: n1 = 10 V, n2 = 6 V, n3 = 4 V).
  "mesh-two-meshes": {
    id: "mesh-two-meshes",
    title: "Two independent meshes",
    nodes: [
      node("g", "reference", 320, 270, true),
      node("g1", "", 140, 270),
      node("g3", "", 500, 270),
      node("n1", "n₁", 140, 130),
      node("n2", "n₂", 320, 130),
      node("n3", "n₃", 500, 130),
    ],
    elements: [
      voltageSource("vs1", "Vs1", "n1", "g1", 10),
      resistor("r1", "R1", "n1", "n2", 2),
      resistor("r3", "R3", "n2", "g", 6),
      resistor("r2", "R2", "n2", "n3", 2),
      voltageSource("vs2", "Vs2", "n3", "g3", 4),
      wire("w1", "g1", "g"),
      wire("w2", "g", "g3"),
    ],
  },

  // M2: three meshes sharing resistors. Vs = 12 V; R1 = 2 Ω, R12 = 6 Ω,
  // R2 = 1 Ω, R23 = 4 Ω, R3 = 1 Ω, R4 = 3 Ω. → I1 = 3 A, I2 = 2 A, I3 = 1 A.
  "mesh-three-meshes": {
    id: "mesh-three-meshes",
    title: "Meshes with shared resistors",
    nodes: [
      node("g", "reference", 300, 270, true),
      node("g1", "", 120, 270),
      node("g2", "", 240, 270),
      node("g3", "", 360, 270),
      node("g4", "", 480, 270),
      node("n1", "n₁", 120, 130),
      node("n2", "n₂", 240, 130),
      node("n3", "n₃", 360, 130),
      node("n4", "n₄", 480, 130),
    ],
    elements: [
      voltageSource("vs", "Vs", "n1", "g1", 12),
      resistor("r1", "R1", "n1", "n2", 2),
      resistor("r2", "R2", "n2", "n3", 1),
      resistor("r3", "R3", "n3", "n4", 1),
      resistor("r12", "R12", "n2", "g2", 6),
      resistor("r23", "R23", "n3", "g3", 4),
      resistor("r4", "R4", "n4", "g4", 3),
      wire("w1", "g1", "g2"),
      wire("w2", "g2", "g"),
      wire("w3", "g", "g3"),
      wire("w4", "g3", "g4"),
    ],
  },

  // M3: supermesh. Vs1 = 12 V, R1 = 4 Ω, Is = 2 A (up), R2 = 4 Ω, Vs2 = 4 V.
  // → I1 = 1 A, I2 = 3 A (nodes: a = 12 V, b = 8 V, c = −4 V).
  "mesh-supermesh": {
    id: "mesh-supermesh",
    title: "Supermesh",
    nodes: [
      node("g", "reference", 320, 270, true),
      node("g1", "", 140, 270),
      node("g3", "", 500, 270),
      node("a", "a", 140, 130),
      node("b", "b", 320, 130),
      node("c", "c", 500, 130),
    ],
    elements: [
      voltageSource("vs1", "Vs1", "a", "g1", 12),
      resistor("r1", "R1", "a", "b", 4),
      currentSource("is", "Is", "g", "b", 2),
      resistor("r2", "R2", "b", "c", 4),
      voltageSource("vs2", "Vs2", "g3", "c", 4),
      wire("w1", "g1", "g"),
      wire("w2", "g", "g3"),
    ],
  },

  // M4: complex planar network. Vs1 = 8 V; R1 = 1 Ω, R4 = 2 Ω, R2 = 1 Ω,
  // R5 = 2 Ω, R3 = 1 Ω, Vs2 = 1 V. → I1 = 4 A, I2 = 2 A, I3 = 1 A.
  "mesh-complex": {
    id: "mesh-complex",
    title: "Complex planar network",
    nodes: [
      node("g", "reference", 300, 270, true),
      node("g1", "", 120, 270),
      node("g2", "", 240, 270),
      node("g3", "", 360, 270),
      node("g4", "", 480, 270),
      node("n1", "n₁", 120, 130),
      node("n2", "n₂", 240, 130),
      node("n3", "n₃", 360, 130),
      node("n4", "n₄", 480, 130),
    ],
    elements: [
      voltageSource("vs1", "Vs1", "n1", "g1", 8),
      resistor("r1", "R1", "n1", "n2", 1),
      resistor("r2", "R2", "n2", "n3", 1),
      resistor("r3", "R3", "n3", "n4", 1),
      resistor("r4", "R4", "n2", "g2", 2),
      resistor("r5", "R5", "n3", "g3", 2),
      voltageSource("vs2", "Vs2", "n4", "g4", 1),
      wire("w1", "g1", "g2"),
      wire("w2", "g2", "g"),
      wire("w3", "g", "g3"),
      wire("w4", "g3", "g4"),
    ],
  },

  /* -- Thévenin's theorem --------------------------------------------- */

  // T1: basic. Vs = 12 V, R1 = 6 Ω, R2 = 3 Ω. → V_th = 4 V, R_th = 2 Ω.
  "thevenin-basic": {
    id: "thevenin-basic",
    title: "Basic Thévenin equivalent",
    nodes: [
      node("g", "reference", 320, 270, true),
      node("g1", "", 200, 270),
      node("g2", "", 440, 270),
      node("n1", "n₁", 200, 130),
      node("n2", "n₂", 440, 130),
    ],
    elements: [
      voltageSource("vs", "Vs", "n1", "g1", 12),
      resistor("r1", "R1", "n1", "n2", 6),
      resistor("r2", "R2", "n2", "g2", 3),
      wire("w1", "g1", "g"),
      wire("w2", "g", "g2"),
    ],
  },

  // T2: open-circuit voltage. Is = 2 A into n1, R1 = 3 Ω (n1–n2), R2 = 6 Ω
  // (n2–g). → V_th = 12 V, R_th = 6 Ω.
  "thevenin-open-circuit": {
    id: "thevenin-open-circuit",
    title: "Open-circuit voltage",
    nodes: [
      node("g", "reference", 320, 270, true),
      node("gl", "", 140, 270),
      node("nl", "", 140, 130),
      node("n1", "n₁", 280, 130),
      node("n2", "n₂", 440, 130),
      node("g2", "", 440, 270),
    ],
    elements: [
      currentSource("is", "Is", "gl", "nl", 2),
      resistor("r1", "R1", "n1", "n2", 3),
      resistor("r2", "R2", "n2", "g2", 6),
      wire("w1", "nl", "n1"),
      wire("w2", "gl", "g"),
      wire("w3", "g", "g2"),
    ],
  },

  // T3: equivalent resistance by deactivation. Vs = 6 V, R1 = 2 Ω, R2 = 2 Ω,
  // Is = 1 A into n2. → V_th = 4 V, R_th = 1 Ω.
  "thevenin-resistance": {
    id: "thevenin-resistance",
    title: "Equivalent resistance",
    nodes: [
      node("g", "reference", 320, 270, true),
      node("g1", "", 200, 270),
      node("g2", "", 440, 270),
      node("n1", "n₁", 200, 130),
      node("n2", "n₂", 440, 130),
      node("gr", "", 560, 270),
      node("nr", "", 560, 130),
    ],
    elements: [
      voltageSource("vs", "Vs", "n1", "g1", 6),
      resistor("r1", "R1", "n1", "n2", 2),
      resistor("r2", "R2", "n2", "g2", 2),
      currentSource("is", "Is", "gr", "nr", 1),
      wire("w1", "g1", "g"),
      wire("w2", "g", "g2"),
      wire("w3", "nr", "n2"),
      wire("w4", "gr", "g"),
    ],
  },

  // T4: dependent source (illustrative, not solver-executed). A current-
  // controlled voltage source 4·i in parallel with R2. → V_th = 8 V, R_th = 2 Ω.
  "thevenin-dependent": {
    id: "thevenin-dependent",
    title: "Dependent source",
    nodes: [
      node("g", "reference", 320, 270, true),
      node("gl", "", 140, 270),
      node("nl", "", 140, 130),
      node("n1", "n₁", 280, 130),
      node("n2", "n₂", 440, 130),
      node("g2", "", 440, 270),
      node("g3", "", 560, 270),
    ],
    elements: [
      currentSource("is", "Is", "gl", "nl", 2),
      resistor("r1", "R1", "n1", "n2", 4),
      resistor("r2", "R2", "n2", "g2", 4),
      { id: "dep", kind: "dependentVoltageSource", label: "4i", nodes: ["n2", "g3"], value: "4·i" },
      wire("w1", "nl", "n1"),
      wire("w2", "gl", "g"),
      wire("w3", "g", "g2"),
      wire("w4", "g", "g3"),
    ],
  },

  // T5: load variation, shown as its Thévenin equivalent. V_th = 12 V,
  // R_th = 3 Ω, variable load R_L. (R_L is illustrative: no numericValue.)
  "thevenin-load": {
    id: "thevenin-load",
    title: "Load variation",
    nodes: [
      node("g", "reference", 320, 270, true),
      node("g1", "", 200, 270),
      node("g2", "", 440, 270),
      node("a", "a", 200, 130),
      node("b", "b", 440, 130),
    ],
    elements: [
      voltageSource("vth", "V_th", "a", "g1", 12),
      resistor("rth", "R_th", "a", "b", 3),
      { id: "rl", kind: "resistor", label: "R_L", nodes: ["b", "g2"], value: "R_L" },
      wire("w1", "g1", "g"),
      wire("w2", "g", "g2"),
    ],
  },

  /* -- Cross-method network ------------------------------------------- */

  // C1: one network, three methods. Vs = 12 V, R1 = 3 Ω, R2 = 6 Ω, R3 = 2 Ω.
  // Nodal → v2 = 4 V. Mesh → I1 = 8/3 A, I2 = 2 A. Thévenin (v2–g) → 4 V, 1 Ω.
  "cross-method": {
    id: "cross-method",
    title: "Cross-method network",
    nodes: [
      node("g", "reference", 320, 270, true),
      node("g1", "", 200, 270),
      node("g2", "", 440, 270),
      node("g3", "", 560, 270),
      node("n1", "n₁", 200, 130),
      node("n2", "n₂", 440, 130),
    ],
    elements: [
      voltageSource("vs", "Vs", "n1", "g1", 12),
      resistor("r1", "R1", "n1", "n2", 3),
      resistor("r2", "R2", "n2", "g2", 6),
      resistor("r3", "R3", "n2", "g3", 2),
      wire("w1", "g1", "g"),
      wire("w2", "g", "g2"),
      wire("w3", "g2", "g3"),
    ],
  },
};

export function circuitById(id: string): EngineeringCircuit | undefined {
  return CIRCUITS[id];
}
