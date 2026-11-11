import type {
  CircuitDefinition,
  ComponentState,
  FaultDefinition,
  NodeId,
  ComponentId,
} from "./types";

export interface RuntimeComponent {
  id: ComponentId;
  type: string;
  label: string;
  nodes: [NodeId, NodeId];
  params: Record<string, number | string | boolean>;
  state: ComponentState;
}

export interface RuntimeCircuit {
  id: string;
  nodes: NodeId[];
  groundNode: NodeId;
  components: RuntimeComponent[];
  testPoints: Array<{ id: string; nodeId: NodeId; label: string }>;
  appliedFaults: Set<string>;
}

export function buildRuntimeCircuit(def: CircuitDefinition): RuntimeCircuit {
  return {
    id: def.id,
    nodes: [...def.nodes],
    groundNode: def.groundNode,
    components: def.components.map((c) => ({
      id: c.id,
      type: c.type,
      label: c.label,
      nodes: [c.nodes[0], c.nodes[1]],
      params: { ...(c.params ?? {}) },
      state: { ...(c.initialState ?? {}) },
    })),
    testPoints: def.testPoints.map((t) => ({ id: t.id, nodeId: t.nodeId, label: t.label })),
    appliedFaults: new Set(),
  };
}

export function findComponent(circuit: RuntimeCircuit, id: ComponentId): RuntimeComponent | undefined {
  return circuit.components.find((c) => c.id === id);
}

export function applyFault(circuit: RuntimeCircuit, fault: FaultDefinition): void {
  circuit.appliedFaults.add(fault.id);
  const comp = findComponent(circuit, fault.componentId);
  if (!comp) return;
  switch (fault.type) {
    case "open":
      comp.state.removed = false;
      comp.state.blown = true; // for fuse; for generic, mark open via state
      // generic open flag
      (comp.state as Record<string, unknown>).open = true;
      break;
    case "short":
      (comp.state as Record<string, unknown>).shorted = true;
      break;
    case "degraded":
      if (fault.params?.resistance !== undefined) {
        comp.params.resistance = Number(fault.params.resistance);
      }
      if (fault.params?.factor !== undefined) {
        const r = Number(comp.params.resistance ?? 1);
        comp.params.resistance = r * Number(fault.params.factor);
      }
      break;
    case "reversed_polarity":
      comp.params.reversed = true;
      break;
    case "extra_resistance":
      if (fault.params?.extraResistance !== undefined) {
        const base = Number(comp.params.resistance ?? 0);
        comp.params.resistance = base + Number(fault.params.extraResistance);
      }
      break;
  }
}

export function removeFault(circuit: RuntimeCircuit, fault: FaultDefinition): void {
  circuit.appliedFaults.delete(fault.id);
  const comp = findComponent(circuit, fault.componentId);
  if (!comp) return;
  // reset state flags
  comp.state.blown = false;
  (comp.state as Record<string, unknown>).open = false;
  (comp.state as Record<string, unknown>).shorted = false;
  // Note: params mutations from degraded/extra are not auto-reverted; scenario repair handles replacement
}

export function replaceComponent(
  circuit: RuntimeCircuit,
  componentId: ComponentId,
  newComp: RuntimeComponent,
): boolean {
  const idx = circuit.components.findIndex((c) => c.id === componentId);
  if (idx === -1) return false;
  circuit.components[idx] = newComp;
  return true;
}

export function toggleSwitch(circuit: RuntimeCircuit, componentId: ComponentId, closed: boolean): boolean {
  const comp = findComponent(circuit, componentId);
  if (!comp || comp.type !== "switch") return false;
  comp.state.closed = closed;
  return true;
}