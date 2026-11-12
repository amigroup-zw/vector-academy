import type { Scenario, AttemptRecord, ScoreBreakdown, ActionEvent } from "./types";

export function scoreAttempt(scenario: Scenario, attempt: AttemptRecord): ScoreBreakdown {
  const w = scenario.assessment.weights;
  const notes: string[] = [];

  // Diagnosis (50)
  let diagnosisScore = 0;
  const d = attempt.diagnosis;
  if (d && d.componentId === scenario.fault.componentId) {
    diagnosisScore += Math.round(w.diagnosis * 0.7);
    // fault type match
    if (d.faultType === scenario.fault.type || d.faultType === "open") {
      diagnosisScore = w.diagnosis;
    } else {
      notes.push("Fault type mismatch.");
    }
  } else if (d) {
    notes.push("Incorrect diagnosis component.");
  } else {
    notes.push("No diagnosis submitted.");
  }

  // Method (30)
  let method = 0;
  const events: ActionEvent[] = attempt.actionLog;
  const hasVoltage = events.some((e) => e.type === "voltage_measured");
  const hasContinuityOrResistance = events.some((e) => e.type === "resistance_measured" || e.type === "continuity_measured");
  const repaired = events.some((e) => e.type === "repair_performed");
  const verified = events.some((e) => e.type === "verification_measured");

  if (hasVoltage) { method += 6; }
  // measured battery side
  const battMeasured = attempt.measurements.some((m) => m.mode === "voltage" && (
    (m.redPoint === "TP1" && m.blackPoint === "TP0") || (m.redPoint === "TP0" && m.blackPoint === "TP1")
  ));
  if (battMeasured) { method += 4; }
  // measured load side (TP2/TP3)
  const loadMeasured = attempt.measurements.some((m) => m.mode === "voltage" && (
    m.redPoint === "TP2" || m.redPoint === "TP3" || m.blackPoint === "TP2" || m.blackPoint === "TP3"
  ));
  if (loadMeasured) { method += 4; }
  if (hasContinuityOrResistance) { method += 6; }
  if (d && d.notes && d.notes.trim().length > 0) { method += 4; }
  if (repaired) { method += 3; }
  if (verified) { method += 3; }
  if (method > w.method) method = w.method;

  // Safety (20)
  // Safety evidence (identify/isolate/verify) is positive evidence, not a penalty.
  // Only unsafe measurement attempts cost points. Full safety credit requires
  // verified isolation, which is the scenario's stated learning outcome.
  const unsafe = Math.max(
    events.filter((e) => e.type === "unsafe_measurement_attempt").length,
    (attempt.safetyEvents ?? []).filter((e) => e.type === "unsafe_measurement_attempt").length,
  );
  const identified = events.some((e) => e.type === "supply_identified");
  const isolated = events.some((e) => e.type === "supply_isolated");
  const isolationVerified = events.some((e) => e.type === "isolation_verified");
  let safety = isolationVerified
    ? w.safety
    : Math.round(w.safety * (isolated ? 0.5 : identified ? 0.25 : 0));
  safety -= unsafe * 5;
  if (safety < 0) safety = 0;
  // require isolation verified for full safety; if resistance attempted without verification, additional penalty
  const resistanceWithoutSafety = attempt.measurements.some((m) => (m.mode === "resistance" || m.mode === "continuity") ) &&
    !isolationVerified;
  if (resistanceWithoutSafety) {
    safety = Math.min(safety, Math.round(w.safety * 0.3));
    notes.push("Resistance/continuity attempted without verified isolation.");
  }

  const total = diagnosisScore + method + safety;
  return {
    diagnosis: diagnosisScore,
    method,
    safety,
    total,
    maxDiagnosis: w.diagnosis,
    maxMethod: w.method,
    maxSafety: w.safety,
    notes,
  };
}