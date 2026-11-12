import { describe, it, expect } from "vitest";
import { scoreAttempt } from "../engine/assessment";
import scenarioJson from "../content/scenarios/lamp-12v-open-fuse.json";
import { ScenarioSchema } from "../schemas/scenario";
import type { Scenario, AttemptRecord } from "../engine/types";

const scenario = ScenarioSchema.parse(scenarioJson) as unknown as Scenario;

function baseAttempt(): AttemptRecord {
  return {
    attemptId: "a1", learnerId: "l1", scenarioId: scenario.scenarioId, scenarioVersion: scenario.version,
    engineVersion: "0.1", startedAt: new Date().toISOString(), status: "in_progress",
    actionLog: [], measurements: [], safetyEvents: [],
  };
}

describe("assessment edge cases", () => {
  it("no diagnosis submitted yields 0 diagnosis and note", () => {
    const a = baseAttempt();
    const sc = scoreAttempt(scenario, a);
    expect(sc.diagnosis).toBe(0);
    expect(sc.notes).toContain("No diagnosis submitted.");
  });

  it("wrong component yields 0 diagnosis", () => {
    const a = baseAttempt();
    a.diagnosis = { componentId: "lamp1", faultType: "open", notes: "x" };
    const sc = scoreAttempt(scenario, a);
    expect(sc.diagnosis).toBe(0);
    expect(sc.notes).toContain("Incorrect diagnosis component.");
  });

  it("correct component but wrong fault type yields partial diagnosis (70%)", () => {
    const a = baseAttempt();
    a.diagnosis = { componentId: "fuse1", faultType: "short", notes: "x" };
    const sc = scoreAttempt(scenario, a);
    expect(sc.diagnosis).toBe(Math.round(scenario.assessment.weights.diagnosis * 0.7));
    expect(sc.notes).toContain("Fault type mismatch.");
  });

  it("correct component and open fault type yields full diagnosis", () => {
    const a = baseAttempt();
    a.diagnosis = { componentId: "fuse1", faultType: "open", notes: "x" };
    const sc = scoreAttempt(scenario, a);
    expect(sc.diagnosis).toBe(scenario.assessment.weights.diagnosis);
  });

  it("method scoring accumulates and caps at maxMethod", () => {
    const a = baseAttempt();
    a.actionLog.push({ id: "v", timestamp: new Date().toISOString(), type: "voltage_measured", payload: {} });
    a.measurements.push({ id: "m1", timestamp: new Date().toISOString(), mode: "voltage", redPoint: "TP1", blackPoint: "TP0", value: 12, unit: "V", display: "12", valid: true });
    a.measurements.push({ id: "m2", timestamp: new Date().toISOString(), mode: "voltage", redPoint: "TP3", blackPoint: "TP0", value: 0, unit: "V", display: "0", valid: true });
    a.actionLog.push({ id: "c", timestamp: new Date().toISOString(), type: "continuity_measured", payload: {} });
    a.diagnosis = { componentId: "fuse1", faultType: "open", notes: "evidence" };
    a.actionLog.push({ id: "r", timestamp: new Date().toISOString(), type: "repair_performed", payload: {} });
    a.actionLog.push({ id: "ver", timestamp: new Date().toISOString(), type: "verification_measured", payload: {} });
    a.actionLog.push({ id: "iv", timestamp: new Date().toISOString(), type: "isolation_verified", payload: {} });
    const sc = scoreAttempt(scenario, a);
    expect(sc.method).toBe(scenario.assessment.weights.method);
  });

  it("method minimum with only voltage measured", () => {
    const a = baseAttempt();
    a.actionLog.push({ id: "v", timestamp: new Date().toISOString(), type: "voltage_measured", payload: {} });
    a.diagnosis = { componentId: "fuse1", faultType: "open", notes: "x" };
    const sc = scoreAttempt(scenario, a);
    expect(sc.method).toBeGreaterThanOrEqual(6);
  });

  it("safety: verified isolation gives full safety", () => {
    const a = baseAttempt();
    a.actionLog.push({ id: "iv", timestamp: new Date().toISOString(), type: "isolation_verified", payload: {} });
    a.diagnosis = { componentId: "fuse1", faultType: "open", notes: "x" };
    const sc = scoreAttempt(scenario, a);
    expect(sc.safety).toBe(scenario.assessment.weights.safety);
  });

  it("safety: isolated only gives half", () => {
    const a = baseAttempt();
    a.actionLog.push({ id: "si", timestamp: new Date().toISOString(), type: "supply_isolated", payload: {} });
    a.diagnosis = { componentId: "fuse1", faultType: "open", notes: "x" };
    const sc = scoreAttempt(scenario, a);
    expect(sc.safety).toBe(Math.round(scenario.assessment.weights.safety * 0.5));
  });

  it("safety: identified only gives quarter", () => {
    const a = baseAttempt();
    a.actionLog.push({ id: "sid", timestamp: new Date().toISOString(), type: "supply_identified", payload: {} });
    a.diagnosis = { componentId: "fuse1", faultType: "open", notes: "x" };
    const sc = scoreAttempt(scenario, a);
    expect(sc.safety).toBe(Math.round(scenario.assessment.weights.safety * 0.25));
  });

  it("safety: unsafe attempts reduce safety", () => {
    const a = baseAttempt();
    a.actionLog.push({ id: "iv", timestamp: new Date().toISOString(), type: "isolation_verified", payload: {} });
    a.actionLog.push({ id: "u", timestamp: new Date().toISOString(), type: "unsafe_measurement_attempt", payload: {} });
    a.safetyEvents.push({ id: "u", timestamp: new Date().toISOString(), type: "unsafe_measurement_attempt", payload: {} });
    a.diagnosis = { componentId: "fuse1", faultType: "open", notes: "x" };
    const sc = scoreAttempt(scenario, a);
    expect(sc.safety).toBeLessThan(scenario.assessment.weights.safety);
  });

  it("safety: resistance without verified isolation is capped", () => {
    const a = baseAttempt();
    a.measurements.push({ id: "m", timestamp: new Date().toISOString(), mode: "resistance", redPoint: "TP2", blackPoint: "TP0", value: 6.86, unit: "Ω", display: "6.86", valid: true });
    a.diagnosis = { componentId: "fuse1", faultType: "open", notes: "x" };
    const sc = scoreAttempt(scenario, a);
    expect(sc.safety).toBeLessThanOrEqual(Math.round(scenario.assessment.weights.safety * 0.3));
    expect(sc.notes).toContain("Resistance/continuity attempted without verified isolation.");
  });

  it("safety never negative", () => {
    const a = baseAttempt();
    for (let i = 0; i < 10; i++) {
      a.actionLog.push({ id: "u" + i, timestamp: new Date().toISOString(), type: "unsafe_measurement_attempt", payload: {} });
      a.safetyEvents.push({ id: "u" + i, timestamp: new Date().toISOString(), type: "unsafe_measurement_attempt", payload: {} });
    }
    a.diagnosis = { componentId: "fuse1", faultType: "open", notes: "x" };
    const sc = scoreAttempt(scenario, a);
    expect(sc.safety).toBeGreaterThanOrEqual(0);
  });

  it("total is sum of components", () => {
    const a = baseAttempt();
    a.diagnosis = { componentId: "fuse1", faultType: "open", notes: "x" };
    const sc = scoreAttempt(scenario, a);
    expect(sc.total).toBe(sc.diagnosis + sc.method + sc.safety);
  });

  it("max values match scenario weights", () => {
    const a = baseAttempt();
    const sc = scoreAttempt(scenario, a);
    expect(sc.maxDiagnosis).toBe(scenario.assessment.weights.diagnosis);
    expect(sc.maxMethod).toBe(scenario.assessment.weights.method);
    expect(sc.maxSafety).toBe(scenario.assessment.weights.safety);
  });
});
