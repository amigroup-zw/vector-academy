import { solveCircuit } from "./solver";
import type { RuntimeCircuit } from "./circuit";
import type { NodeId } from "./types";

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