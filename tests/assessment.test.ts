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

describe("assessment", () => {
  it("correct diagnosis high score", () => {
    const a = baseAttempt();
    a.actionLog.push({ id: "e1", timestamp: new Date().toISOString(), type: "voltage_measured", payload: {} });
    a.measurements.push({ id: "m1", timestamp: new Date().toISOString(), mode: "voltage", redPoint: "TP1", blackPoint: "TP0", value: 12, unit: "V", display: "12", valid: true });
    a.measurements.push({ id: "m2", timestamp: new Date().toISOString(), mode: "voltage", redPoint: "TP3", blackPoint: "TP0", value: 0, unit: "V", display: "0", valid: true });
    a.actionLog.push({ id: "e2", timestamp: new Date().toISOString(), type: "isolation_verified", payload: {} });
    a.actionLog.push({ id: "e3", timestamp: new Date().toISOString(), type: "continuity_measured", payload: {} });
    a.diagnosis = { componentId: "fuse1", faultType: "open", notes: "fuse open" };
    a.actionLog.push({ id: "e4", timestamp: new Date().toISOString(), type: "repair_performed", payload: {} });
    a.actionLog.push({ id: "e5", timestamp: new Date().toISOString(), type: "verification_measured", payload: {} });
    const sc = scoreAttempt(scenario, a);
    expect(sc.diagnosis).toBe(50);
    expect(sc.total).toBeGreaterThanOrEqual(70);
  });

  it("incorrect diagnosis", () => {
    const a = baseAttempt();
    a.diagnosis = { componentId: "lamp1", faultType: "open", notes: "" };
    const sc = scoreAttempt(scenario, a);
    expect(sc.diagnosis).toBe(0);
  });

  it("unsafe path lowers safety", () => {
    const a = baseAttempt();
    a.actionLog.push({ id: "u", timestamp: new Date().toISOString(), type: "unsafe_measurement_attempt", payload: {} });
    a.safetyEvents.push({ id: "u", timestamp: new Date().toISOString(), type: "unsafe_measurement_attempt", payload: {} });
    a.diagnosis = { componentId: "fuse1", faultType: "open", notes: "x" };
    const sc = scoreAttempt(scenario, a);
    expect(sc.safety).toBeLessThan(20);
  });

  it("repeated measurements not penalized", () => {
    const a = baseAttempt();
    for (let i = 0; i < 5; i++) a.actionLog.push({ id: "v" + i, timestamp: new Date().toISOString(), type: "voltage_measured", payload: {} });
    a.diagnosis = { componentId: "fuse1", faultType: "open", notes: "x" };
    const sc = scoreAttempt(scenario, a);
    expect(sc.method).toBeGreaterThanOrEqual(6);
  });

  it("missing repair verification", () => {
    const a = baseAttempt();
    a.diagnosis = { componentId: "fuse1", faultType: "open", notes: "x" };
    const sc = scoreAttempt(scenario, a);
    expect(sc.total).toBeLessThan(100);
  });

  it("recorded safety evidence is not penalised", () => {
    const a = baseAttempt();
    for (const t of ["supply_identified", "supply_isolated", "isolation_verified"] as const) {
      a.actionLog.push({ id: t, timestamp: new Date().toISOString(), type: t, payload: {} });
      a.safetyEvents.push({ id: "s-" + t, timestamp: new Date().toISOString(), type: t, payload: {} });
    }
    a.diagnosis = { componentId: "fuse1", faultType: "open", notes: "x" };
    const sc = scoreAttempt(scenario, a);
    expect(sc.safety).toBe(20);
  });

  it("full safety credit requires verified isolation", () => {
    const a = baseAttempt();
    a.actionLog.push({ id: "i", timestamp: new Date().toISOString(), type: "supply_identified", payload: {} });
    a.actionLog.push({ id: "s", timestamp: new Date().toISOString(), type: "supply_isolated", payload: {} });
    a.diagnosis = { componentId: "fuse1", faultType: "open", notes: "x" };
    const sc = scoreAttempt(scenario, a);
    expect(sc.safety).toBe(10);
  });
});