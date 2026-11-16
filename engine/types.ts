// Core shared types for the Vector engine.
// Framework-independent. No UI or storage dependencies.

export type NodeId = string;
export type ComponentId = string;
export type MeasurementPointId = string;

export type ComponentType =
  | "battery"
  | "fuse"
  | "switch"
  | "lamp"
  | "resistor"
  | "wire"
  | "testPoint"
  | "voltageSource"
  | "currentSource";

export interface ComponentBase {
  id: ComponentId;
  type: ComponentType;
  label: string;
  nodes: [NodeId, NodeId];
}

export interface BatteryParams {
  voltage: number; // volts
  internalResistance: number; // ohms
}

export interface FuseParams {
  resistance: number; // ohms when intact
}

export interface SwitchParams {
  // state held separately
}

export interface LampParams {
  nominalVoltage: number;
  nominalPower: number; // watts
}

export interface ResistorParams {
  resistance: number;
}

export interface VoltageSourceParams {
  /** Terminal voltage in volts: V[nodes[0]] − V[nodes[1]] = voltage. */
  voltage: number;
}

export interface CurrentSourceParams {
  /**
   * Current in amps. The arrow points from nodes[0] to nodes[1]: the source
   * injects `current` into nodes[1] and extracts it from nodes[0], i.e. the
   * conventional current it drives in the external circuit flows from
   * nodes[1] to nodes[0].
   */
  current: number;
}

export interface ComponentState {
  closed?: boolean; // switch
  blown?: boolean; // fuse
  removed?: boolean; // replaced/removed
}

export interface FaultDefinition {
  id: string;
  type: "open" | "short" | "degraded" | "reversed_polarity" | "extra_resistance";
  componentId: ComponentId;
  params?: Record<string, number | string | boolean>;
}

export interface CircuitDefinition {
  id: string;
  nodes: NodeId[];
  groundNode: NodeId;
  components: Array<{
    id: ComponentId;
    type: ComponentType;
    label: string;
    nodes: [NodeId, NodeId];
    params?: Record<string, number | string | boolean>;
    initialState?: ComponentState;
  }>;
  testPoints: Array<{ id: MeasurementPointId; nodeId: NodeId; label: string }>;
}

export type ActionType =
  | "scenario_opened"
  | "component_inspected"
  | "switch_toggled"
  | "supply_identified"
  | "supply_isolated"
  | "isolation_verified"
  | "voltage_measured"
  | "resistance_measured"
  | "continuity_measured"
  | "unsafe_measurement_attempt"
  | "diagnosis_submitted"
  | "repair_performed"
  | "verification_measured"
  | "scenario_completed"
  | "note";

export interface ActionEvent {
  id: string;
  timestamp: string; // ISO
  type: ActionType;
  payload: Record<string, unknown>;
}

export interface MeasurementResult {
  id: string;
  timestamp: string;
  mode: "voltage" | "resistance" | "continuity";
  redPoint: MeasurementPointId | NodeId;
  blackPoint: MeasurementPointId | NodeId;
  value: number | null; // null for OL / invalid
  unit: string;
  display: string;
  valid: boolean;
  reason?: string;
  raw?: Record<string, unknown>;
}

export interface ScoreBreakdown {
  diagnosis: number;
  method: number;
  safety: number;
  total: number;
  maxDiagnosis: number;
  maxMethod: number;
  maxSafety: number;
  notes: string[];
}

export interface AttemptRecord {
  attemptId: string;
  learnerId: string;
  learnerName?: string;
  scenarioId: string;
  scenarioVersion: string;
  engineVersion: string;
  startedAt: string;
  completedAt?: string;
  status: "in_progress" | "completed" | "abandoned";
  actionLog: ActionEvent[];
  measurements: MeasurementResult[];
  safetyEvents: ActionEvent[];
  diagnosis?: { componentId: ComponentId; faultType: string; notes?: string };
  repair?: { componentId: ComponentId; action: string };
  score?: ScoreBreakdown;
  verificationPassed?: boolean;
}

export interface Scenario {
  scenarioId: string;
  version: string;
  title: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  learningOutcomes: string[];
  circuit: CircuitDefinition;
  fault: FaultDefinition;
  initialSymptoms: string[];
  expectedObservations: string[];
  validDiagnosticPaths: string[];
  modelSolution: string[];
  explanation: string;
  safetyRequirements: string[];
  assessment: {
    weights: { diagnosis: number; method: number; safety: number };
    passingScore: number;
  };
  reviewer: string;
  reviewDate: string;
  reviewVersion: string;
  technicalReferences: string[];
  limitationNotice: string;
}