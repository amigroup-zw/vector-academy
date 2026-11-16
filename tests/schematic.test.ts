import { describe, it, expect } from "vitest";
import { CIRCUITS, solveEngineeringCircuit } from "../src/engineering/circuits";
import { renderSchematic, renderSchematicSvg } from "../src/ui/schematic";
import { buildRuntimeCircuit } from "../engine/circuit";
import { solveCircuit } from "../engine/solver";
import type { SchematicBlock } from "../schemas/content";

function solve(id: string) {
  const circuit = CIRCUITS[id];
  expect(circuit, `missing circuit ${id}`).toBeTruthy();
  return solveEngineeringCircuit(circuit);
}

describe("canonical circuits solve correctly (nodal)", () => {
  it("single node", () => {
    const r = solve("nodal-single-node");
    expect(r.ok).toBe(true);
    expect(r.nodeVoltages["v1"]).toBeCloseTo(7.2, 6);
    expect(r.elementCurrents["r1"]).toBeCloseTo(3.6, 6);
    expect(r.elementCurrents["r2"]).toBeCloseTo(2.4, 6);
  });

  it("two unknown nodes", () => {
    const r = solve("nodal-two-nodes");
    expect(r.ok).toBe(true);
    expect(r.nodeVoltages["v1"]).toBeCloseTo(7.5, 6);
    expect(r.nodeVoltages["v2"]).toBeCloseTo(5, 6);
  });

  it("supernode", () => {
    const r = solve("nodal-supernode");
    expect(r.ok).toBe(true);
    expect(r.nodeVoltages["v1"]).toBeCloseTo(8, 6);
    expect(r.nodeVoltages["v2"]).toBeCloseTo(2, 6);
  });

  it("simultaneous equations", () => {
    const r = solve("nodal-complex");
    expect(r.ok).toBe(true);
    expect(r.nodeVoltages["v1"]).toBeCloseTo(58, 6);
    expect(r.nodeVoltages["v2"]).toBeCloseTo(52, 6);
    expect(r.nodeVoltages["v3"]).toBeCloseTo(40, 6);
  });
});

describe("canonical circuits solve correctly (mesh)", () => {
  it("two meshes", () => {
    const r = solve("mesh-two-meshes");
    expect(r.ok).toBe(true);
    expect(r.nodeVoltages["n1"]).toBeCloseTo(10, 6);
    expect(r.nodeVoltages["n2"]).toBeCloseTo(6, 6);
    expect(r.nodeVoltages["n3"]).toBeCloseTo(4, 6);
    expect(r.elementCurrents["r1"]).toBeCloseTo(2, 6); // I1
    expect(r.elementCurrents["r3"]).toBeCloseTo(1, 6); // I1 − I2
    expect(r.elementCurrents["r2"]).toBeCloseTo(1, 6); // I2
  });

  it("three meshes sharing resistors", () => {
    const r = solve("mesh-three-meshes");
    expect(r.ok).toBe(true);
    expect(r.nodeVoltages["n1"]).toBeCloseTo(12, 6);
    expect(r.nodeVoltages["n2"]).toBeCloseTo(6, 6);
    expect(r.nodeVoltages["n3"]).toBeCloseTo(4, 6);
    expect(r.nodeVoltages["n4"]).toBeCloseTo(3, 6);
    expect(r.elementCurrents["r1"]).toBeCloseTo(3, 6); // I1
    expect(r.elementCurrents["r12"]).toBeCloseTo(1, 6); // I1 − I2
    expect(r.elementCurrents["r2"]).toBeCloseTo(2, 6); // I2
    expect(r.elementCurrents["r23"]).toBeCloseTo(1, 6); // I2 − I3
    expect(r.elementCurrents["r3"]).toBeCloseTo(1, 6); // I3
    expect(r.elementCurrents["r4"]).toBeCloseTo(1, 6); // I3
  });

  it("supermesh", () => {
    const r = solve("mesh-supermesh");
    expect(r.ok).toBe(true);
    expect(r.nodeVoltages["a"]).toBeCloseTo(12, 6);
    expect(r.nodeVoltages["b"]).toBeCloseTo(8, 6);
    expect(r.nodeVoltages["c"]).toBeCloseTo(-4, 6);
    expect(r.elementCurrents["r1"]).toBeCloseTo(1, 6); // I1
    expect(r.elementCurrents["r2"]).toBeCloseTo(3, 6); // I2
  });

  it("complex planar network", () => {
    const r = solve("mesh-complex");
    expect(r.ok).toBe(true);
    expect(r.nodeVoltages["n1"]).toBeCloseTo(8, 6);
    expect(r.nodeVoltages["n2"]).toBeCloseTo(4, 6);
    expect(r.nodeVoltages["n3"]).toBeCloseTo(2, 6);
    expect(r.nodeVoltages["n4"]).toBeCloseTo(1, 6);
    expect(r.elementCurrents["r1"]).toBeCloseTo(4, 6); // I1
    expect(r.elementCurrents["r4"]).toBeCloseTo(2, 6); // I1 − I2
    expect(r.elementCurrents["r2"]).toBeCloseTo(2, 6); // I2
    expect(r.elementCurrents["r5"]).toBeCloseTo(1, 6); // I2 − I3
    expect(r.elementCurrents["r3"]).toBeCloseTo(1, 6); // I3
  });
});

describe("canonical circuits solve correctly (Thévenin)", () => {
  it("basic", () => {
    const r = solve("thevenin-basic");
    expect(r.ok).toBe(true);
    expect(r.nodeVoltages["n2"]).toBeCloseTo(4, 6); // V_th
  });

  it("open-circuit voltage", () => {
    const r = solve("thevenin-open-circuit");
    expect(r.ok).toBe(true);
    expect(r.nodeVoltages["n2"]).toBeCloseTo(12, 6); // V_th
  });

  it("equivalent resistance (deactivation)", () => {
    const r = solve("thevenin-resistance");
    expect(r.ok).toBe(true);
    expect(r.nodeVoltages["n2"]).toBeCloseTo(4, 6); // V_th
  });

  it("load-variation equivalent is open-circuit at 12 V", () => {
    const r = solve("thevenin-load");
    expect(r.ok).toBe(true);
    expect(r.nodeVoltages["b"]).toBeCloseTo(12, 6); // V_th (no load connected)
  });

  it("Thévenin resistance is measurable with the solver's test source", () => {
    // Deactivate Vs (short → wire), attach a 1 V test source across n2–g.
    // R_th = R1 || R2 = 6 || 3 = 2 Ω, so the test source draws 0.5 A.
    const def = {
      id: "thevenin-basic-deactivated",
      nodes: ["g", "n1", "n2"],
      groundNode: "g",
      components: [
        { id: "short", type: "wire", label: "", nodes: ["n1", "g"] },
        { id: "r1", type: "resistor", label: "R1", nodes: ["n1", "n2"], params: { resistance: 6 } },
        { id: "r2", type: "resistor", label: "R2", nodes: ["n2", "g"], params: { resistance: 3 } },
      ],
      testPoints: [],
    } as const;
    const runtime = buildRuntimeCircuit(def as never);
    const res = solveCircuit(runtime, {
      sourcesEnabled: false,
      testSource: { nodeA: "n2", nodeB: "g", voltage: 1 },
    });
    expect(res.ok).toBe(true);
    const iTest = res.sourceCurrents["__testsource"] ?? 0;
    expect(Math.abs(iTest)).toBeCloseTo(0.5, 6);
  });
});

describe("cross-method network", () => {
  it("nodal, mesh and Thévenin agree", () => {
    const r = solve("cross-method");
    expect(r.ok).toBe(true);
    expect(r.nodeVoltages["n2"]).toBeCloseTo(4, 6); // nodal → V_th
    // Mesh currents appear as branch currents.
    expect(r.elementCurrents["r1"]).toBeCloseTo(8 / 3, 6); // I1
    expect(r.elementCurrents["r2"]).toBeCloseTo(2 / 3, 6); // I1 − I2
    expect(r.elementCurrents["r3"]).toBeCloseTo(2, 6); // I2
  });
});

describe("schematic renderer", () => {
  function block(ref: string): SchematicBlock {
    return {
      id: `s-${ref}`,
      type: "schematic",
      kind: "circuit",
      caption: "Test",
      circuitRef: ref,
      nodes: [],
      elements: [],
      annotations: [],
      states: [],
      executable: true,
      interactive: false,
      viewBox: [640, 360],
    } as SchematicBlock;
  }

  it("renders every canonical circuit to SVG", () => {
    for (const id of Object.keys(CIRCUITS)) {
      const html = renderSchematic(block(id));
      expect(html, `empty render for ${id}`).toContain("<svg");
      expect(html).toContain("schematic");
    }
  });

  it("renders a solver-derived node-voltage annotation for executable circuits", () => {
    const b = block("nodal-single-node");
    b.annotations = [{ id: "a1", kind: "nodeVoltage", label: "v₁", nodeId: "v1", dx: 0, dy: -14 }];
    b.states = [{ id: "s1", label: "Node voltage", annotations: ["a1"], highlightElements: [], highlightNodes: [] }];
    // State index 0 reveals the annotation; the solver supplies the value.
    const svg = renderSchematicSvg(b, 0);
    expect(svg).toContain("7.2 V");
  });

  it("hides annotations in the original (un-annotated) state", () => {
    const b = block("nodal-single-node");
    b.annotations = [{ id: "a1", kind: "nodeVoltage", label: "v₁", nodeId: "v1", dx: 0, dy: -14 }];
    b.states = [{ id: "s1", label: "Node voltage", annotations: ["a1"], highlightElements: [], highlightNodes: [] }];
    expect(renderSchematicSvg(b, -1)).not.toContain("7.2 V");
  });

  it("labels illustrative (non-executable) circuits distinctly", () => {
    const b = block("thevenin-dependent");
    b.executable = false;
    const html = renderSchematic(b);
    expect(html).toContain("Illustrative diagram");
  });
});
