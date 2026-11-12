import "fake-indexeddb/auto";
import { describe, it, expect } from "vitest";
import * as fc from "fast-check";
import { buildRuntimeCircuit } from "../engine/circuit";
import { solveCircuit } from "../engine/solver";
import type { CircuitDefinition } from "../engine/types";

const NODES = ["g", "a", "b", "c"] as const;

function makeCircuit(components: Array<{ id: string; type: string; nodes: [string, string]; params: Record<string, number> }>): CircuitDefinition {
  return {
    id: "prop",
    nodes: [...NODES],
    groundNode: "g",
    components: components.map((c) => ({
      id: c.id,
      type: c.type as any,
      label: c.id,
      nodes: c.nodes,
      params: c.params,
      initialState: {},
    })),
    testPoints: [{ id: "TP0", nodeId: "g", label: "g" }],
  };
}

let _idCounter = 0;
const resistorArb = fc.record({
  _tag: fc.constant("r"),
  nodes: fc.tuple(fc.constantFrom(...NODES), fc.constantFrom(...NODES)),
  params: fc.record({ resistance: fc.double({ min: 0.1, max: 100, noNaN: true }) }),
}).map((r) => ({ id: "r" + (_idCounter++), type: "resistor", nodes: r.nodes, params: r.params }));

const batteryArb = fc.record({
  _tag: fc.constant("b"),
  nodes: fc.tuple(fc.constantFrom(...NODES), fc.constantFrom(...NODES)),
  params: fc.record({
    voltage: fc.double({ min: 1, max: 24, noNaN: true }),
    internalResistance: fc.double({ min: 0.05, max: 1, noNaN: true }),
  }),
}).map((b) => ({ id: "b" + (_idCounter++), type: "battery", nodes: b.nodes, params: b.params }));

const circuitArb = fc
  .array(fc.oneof(resistorArb, batteryArb), { minLength: 1, maxLength: 6 })
  .map((comps) => makeCircuit(comps));

describe("solver property tests", () => {
  it("no NaN/Infinity in results for solvable circuits", () => {
    fc.assert(
      fc.property(circuitArb, (def) => {
        const c = buildRuntimeCircuit(def);
        const res = solveCircuit(c, { sourcesEnabled: true });
        if (!res.ok) return true; // degenerate handled separately
        for (const v of Object.values(res.nodeVoltages)) {
          if (!Number.isFinite(v)) return false;
        }
        for (const i of Object.values(res.sourceCurrents)) {
          if (!Number.isFinite(i)) return false;
        }
        for (const i of Object.values(res.resistorCurrents)) {
          if (!Number.isFinite(i)) return false;
        }
        return true;
      }),
      { numRuns: 300 },
    );
  });

  it("KCL holds at every node (including battery internal nodes)", () => {
    fc.assert(
      fc.property(circuitArb, (def) => {
        const c = buildRuntimeCircuit(def);
        const res = solveCircuit(c, { sourcesEnabled: true });
        if (!res.ok) return true;
        // Build resistor list the same way the solver does is not exposed;
        // reconstruct from components.
        const { nodeVoltages, resistorCurrents, sourceCurrents } = res;
        // Gather all nodes (original + synth battery internal)
        const allNodes = new Set<string>(def.nodes);
        for (const comp of def.components) {
          if (comp.type === "battery") allNodes.add(`__bat_${comp.id}`);
        }
        // For each node, sum currents leaving it.
        for (const node of allNodes) {
          let sum = 0;
          // resistors
          for (const comp of def.components) {
            if (comp.type !== "resistor") continue;
            // battery internal resistors handled via components? no, they are synthetic.
            const r = Number(comp.params?.resistance);
            if (!(r > 0)) continue;
            const [a, b] = comp.nodes;
            if (a === node) sum += resistorCurrents[comp.id] ?? 0;
            else if (b === node) sum -= resistorCurrents[comp.id] ?? 0;
          }
          // battery internal resistors
          for (const comp of def.components) {
            if (comp.type !== "battery") continue;
            const internalNode = `__bat_${comp.id}`;
            const rInt = Number(comp.params?.internalResistance);
            if (!(rInt > 0)) continue;
            // resistor between node a (original) and internalNode
            const a = comp.nodes[0];
            const id = `__batr_${comp.id}`;
            const ic = resistorCurrents[id];
            if (ic === undefined) continue;
            if (a === node) sum += ic;
            else if (internalNode === node) sum -= ic;
            if (internalNode === node && a === node) {
              // same node shorted internally; skip double count
            }
          }
          // voltage sources
          for (const comp of def.components) {
            if (comp.type !== "battery") continue;
            const vs = sourceCurrents[comp.id];
            if (vs === undefined) continue;
            const internalNode = `__bat_${comp.id}`;
            const a = internalNode;
            const b = comp.nodes[1];
            // vs = sol[n+k] is current flowing from b to a through the source (MNA).
            // Current LEAVING node a (positive terminal) through source = +vs.
            // Current LEAVING node b (negative terminal) through source = -vs.
            if (a === node) sum += vs;
            if (b === node) sum -= vs;
          }
          // meter load not present in property circuits (no meterLoad)
          if (Math.abs(sum) > 1e-6) {
            throw new Error("KCL_FAIL " + JSON.stringify({ node, sum, def, rv: res.nodeVoltages, rc: res.resistorCurrents, sc: res.sourceCurrents }));
          }
        }
        return true;
      }),
      { numRuns: 200 },
    );
  });

  it("power supplied equals power dissipated", () => {
    fc.assert(
      fc.property(circuitArb, (def) => {
        const c = buildRuntimeCircuit(def);
        const res = solveCircuit(c, { sourcesEnabled: true });
        if (!res.ok) return true;
        const { nodeVoltages, resistorCurrents, sourceCurrents } = res;
        let dissipated = 0;
        // component resistors
        for (const comp of def.components) {
          if (comp.type !== "resistor") continue;
          const r = Number(comp.params?.resistance);
          if (!(r > 0)) continue;
          const ic = resistorCurrents[comp.id];
          if (ic === undefined) continue;
          dissipated += ic * ic * r;
        }
        // battery internal resistors
        for (const comp of def.components) {
          if (comp.type !== "battery") continue;
          const rInt = Number(comp.params?.internalResistance);
          if (!(rInt > 0)) continue;
          const id = `__batr_${comp.id}`;
          const ic = resistorCurrents[id];
          if (ic === undefined) continue;
          dissipated += ic * ic * rInt;
        }
        let supplied = 0;
        for (const comp of def.components) {
          if (comp.type !== "battery") continue;
          const vs = sourceCurrents[comp.id];
          if (vs === undefined) continue;
          supplied += Number(comp.params?.voltage) * vs;
        }
        // compare magnitudes
        if (dissipated < 1e-9 && Math.abs(supplied) < 1e-9) return true;
        const rel = Math.abs(Math.abs(supplied) - dissipated) / Math.max(dissipated, 1e-9);
        if (rel > 1e-5) {
          // eslint-disable-next-line no-console
          console.log("power mismatch", supplied, dissipated);
          return false;
        }
        return true;
      }),
      { numRuns: 200 },
    );
  });

  it("results invariant to node/component ordering", () => {
    fc.assert(
      fc.property(circuitArb, (def) => {
        const c1 = buildRuntimeCircuit(def);
        const r1 = solveCircuit(c1, { sourcesEnabled: true });
        const def2: CircuitDefinition = {
          ...def,
          nodes: [...def.nodes].reverse(),
          components: [...def.components].reverse(),
        };
        const c2 = buildRuntimeCircuit(def2);
        const r2 = solveCircuit(c2, { sourcesEnabled: true });
        if (r1.ok !== r2.ok) return false;
        if (!r1.ok) return true;
        // compare node voltages
        for (const node of def.nodes) {
          if (Math.abs((r1.nodeVoltages[node] ?? 0) - (r2.nodeVoltages[node] ?? 0)) > 1e-6) return false;
        }
        return true;
      }),
      { numRuns: 200 },
    );
  });

  it("degenerate: open circuit does not produce NaN", () => {
    const def: CircuitDefinition = {
      id: "open",
      nodes: ["g", "a", "b"],
      groundNode: "g",
      components: [
        { id: "bat", type: "battery", label: "bat", nodes: ["a", "g"], params: { voltage: 12, internalResistance: 0.05 } },
        { id: "sw", type: "switch", label: "sw", nodes: ["a", "b"], initialState: { closed: false } },
        { id: "r", type: "resistor", label: "r", nodes: ["b", "g"], params: { resistance: 10 } },
      ],
      testPoints: [{ id: "TP0", nodeId: "g", label: "g" }],
    };
    const res = solveCircuit(buildRuntimeCircuit(def), { sourcesEnabled: true });
    expect(res.ok).toBe(true);
    for (const v of Object.values(res.nodeVoltages)) expect(Number.isFinite(v)).toBe(true);
  });

  it("degenerate: ideal short across battery is singular (no NaN)", () => {
    const def: CircuitDefinition = {
      id: "short",
      nodes: ["g", "a"],
      groundNode: "g",
      components: [
        { id: "bat", type: "battery", label: "bat", nodes: ["a", "g"], params: { voltage: 12, internalResistance: 0 } },
        { id: "wire", type: "wire", label: "w", nodes: ["a", "g"] },
      ],
      testPoints: [{ id: "TP0", nodeId: "g", label: "g" }],
    };
    const res = solveCircuit(buildRuntimeCircuit(def), { sourcesEnabled: true });
    expect(res.ok).toBe(false);
    expect(res.singular).toBe(true);
  });

  it("degenerate: floating node does not produce NaN", () => {
    const def: CircuitDefinition = {
      id: "float",
      nodes: ["g", "a", "b", "c"],
      groundNode: "g",
      components: [
        { id: "bat", type: "battery", label: "bat", nodes: ["a", "g"], params: { voltage: 12, internalResistance: 0.05 } },
        { id: "r1", type: "resistor", label: "r1", nodes: ["b", "c"], params: { resistance: 10 } },
      ],
      testPoints: [{ id: "TP0", nodeId: "g", label: "g" }],
    };
    const res = solveCircuit(buildRuntimeCircuit(def), { sourcesEnabled: true });
    for (const v of Object.values(res.nodeVoltages)) expect(Number.isFinite(v)).toBe(true);
    if (res.ok) {
      // floating nodes b,c should be 0 (or finite)
      expect(Number.isFinite(res.nodeVoltages["b"])).toBe(true);
      expect(Number.isFinite(res.nodeVoltages["c"])).toBe(true);
    }
  });
});
