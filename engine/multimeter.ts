import { solveCircuit } from "./solver";
import type { RuntimeCircuit } from "./circuit";
import type { NodeId } from "./types";

// Union-Find over ideal shorts, mirroring the solver's first pass. Used to
// detect probe pairs that are already the same node (shorted) so that
// resistance/continuity can be reported as 0 Ω instead of a singular solve.
class UF {
  parent: Map<string, string> = new Map();
  find(x: string): string {
    if (!this.parent.has(x)) this.parent.set(x, x);
    let root = x;
    while (this.parent.get(root) !== root) root = this.parent.get(root)!;
    let cur = x;
    while (this.parent.get(cur) !== root) {
      const next = this.parent.get(cur)!;
      this.parent.set(cur, root);
      cur = next;
    }
    return root;
  }
  union(a: string, b: string): void {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra !== rb) this.parent.set(ra, rb);
  }
}

function isShortedComponent(comp: { type: string; state: Record<string, unknown>; params: Record<string, unknown> }): boolean {
  const s = comp.state;
  if (s.open === true || s.blown === true) return false;
  if (comp.type === "switch" && s.closed !== true) return false;
  if (comp.type === "wire") return true;
  if (comp.type === "switch" && s.closed === true) return true;
  if ((comp as any).state?.shorted === true) return true;
  const r = comp.params?.resistance;
  if (typeof r === "number" && r <= 0 && (comp.type === "resistor" || comp.type === "fuse" || comp.type === "lamp")) return true;
  return false;
}

export function areProbesShorted(circuit: RuntimeCircuit, redNode: NodeId, blackNode: NodeId): boolean {
  if (redNode === blackNode) return true;
  const uf = new UF();
  for (const n of circuit.nodes) uf.find(n);
  for (const comp of circuit.components) {
    const st = comp.state as Record<string, unknown>;
    // mirror solver openness
    const open = st.open === true || st.blown === true || (comp.type === "switch" && st.closed !== true);
    if (open) continue;
    const [a, b] = comp.nodes;
    if (isShortedComponent({ type: comp.type, state: st, params: comp.params })) {
      uf.union(a, b);
    }
  }
  return uf.find(redNode) === uf.find(blackNode);
}

export const METER_INPUT_IMPEDANCE_OHMS = 10_000_000; // 10 MΩ
export const CONTINUITY_THRESHOLD_OHMS = 50;

export interface VoltageMeasurement {
  valid: boolean;
  value: number | null;
  reason?: string;
}

export function measureVoltageDC(
  circuit: RuntimeCircuit,
  redNode: NodeId,
  blackNode: NodeId,
  sourcesEnabled: boolean,
): VoltageMeasurement {
  if (redNode === blackNode) {
    return { valid: false, value: null, reason: "Probes on same node" };
  }
  const res = solveCircuit(circuit, {
    sourcesEnabled,
    meterLoad: { nodeA: redNode, nodeB: blackNode, resistance: METER_INPUT_IMPEDANCE_OHMS },
  });
  if (!res.ok) return { valid: false, value: null, reason: res.error ?? "Solver failed" };
  const vr = res.nodeVoltages[redNode];
  const vb = res.nodeVoltages[blackNode];
  if (!Number.isFinite(vr) || !Number.isFinite(vb)) {
    return { valid: false, value: null, reason: "Non-finite result" };
  }
  return { valid: true, value: vr - vb };
}

export interface ResistanceMeasurement {
  valid: boolean;
  value: number | null; // ohms or null for OL
  overload: boolean;
  reason?: string;
}

export function measureResistance(
  circuit: RuntimeCircuit,
  redNode: NodeId,
  blackNode: NodeId,
): ResistanceMeasurement {
  if (redNode === blackNode) {
    return { valid: false, value: 0, overload: false, reason: "Probes on same node" };
  }
  // Shorted (zero-resistance) path: report 0 Ω instead of a singular solve.
  // See docs/ENGINE_FINDINGS.md F-001 (resolved).
  if (areProbesShorted(circuit, redNode, blackNode)) {
    return { valid: true, value: 0, overload: false, reason: "Short circuit (0 Ω)" };
  }
  // requires isolated circuit: sources disabled
  const res = solveCircuit(circuit, {
    sourcesEnabled: false,
    testSource: { nodeA: redNode, nodeB: blackNode, voltage: 1 },
  });
  if (!res.ok) return { valid: false, value: null, overload: false, reason: res.error ?? "Solver failed" };
  const i = res.sourceCurrents["__testsource"];
  if (!Number.isFinite(i) || Math.abs(i) < 1e-12) {
    return { valid: true, value: null, overload: true, reason: "Open circuit (OL)" };
  }
  const r = 1 / Math.abs(i);
  if (!Number.isFinite(r)) {
    return { valid: true, value: null, overload: true, reason: "Open circuit (OL)" };
  }
  return { valid: true, value: r, overload: false };
}

export function measureContinuity(
  circuit: RuntimeCircuit,
  redNode: NodeId,
  blackNode: NodeId,
  threshold: number = CONTINUITY_THRESHOLD_OHMS,
): { valid: boolean; resistance: number | null; beep: boolean; overload: boolean; reason?: string } {
  const r = measureResistance(circuit, redNode, blackNode);
  if (!r.valid) return { valid: false, resistance: null, beep: false, overload: false, reason: r.reason };
  if (r.overload || r.value === null) {
    return { valid: true, resistance: null, beep: false, overload: true, reason: "Open circuit" };
  }
  return { valid: true, resistance: r.value, beep: r.value <= threshold, overload: false };
}