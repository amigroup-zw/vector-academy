import { describe, it, expect } from "vitest";
import { buildRuntimeCircuit, applyFault, removeFault, replaceComponent } from "../engine/circuit";
import { solveCircuit } from "../engine/solver";
import scenarioJson from "../content/scenarios/lamp-12v-open-fuse.json";
import { ScenarioSchema } from "../schemas/scenario";
import type { Scenario } from "../engine/types";

describe("fault engine", () => {
  const scenario = ScenarioSchema.parse(scenarioJson) as unknown as Scenario;

  it("fault applied produces open circuit", () => {
    const c = buildRuntimeCircuit(scenario.circuit);
    applyFault(c, scenario.fault);
    const res = solveCircuit(c, { sourcesEnabled: true });
    expect(res.ok).toBe(true);
    // load side (n3) ~0
    expect(res.nodeVoltages["n3"]).toBeCloseTo(0, 1);
    // supply side n1 ~12
    expect(res.nodeVoltages["n1"]).toBeGreaterThan(11);
  });

  it("fault removal/replace restores operation", () => {
    const c = buildRuntimeCircuit(scenario.circuit);
    applyFault(c, scenario.fault);
    // replace fuse
    const newComp = { id: "fuse1", type: "fuse", label: "Fuse new", nodes: ["n1", "n2"] as [string, string], params: { resistance: 0.1 }, state: {} };
    replaceComponent(c, "fuse1", newComp as any);
    removeFault(c, scenario.fault);
    const res = solveCircuit(c, { sourcesEnabled: true });
    expect(res.ok).toBe(true);
    // lamp side voltage high
    expect(res.nodeVoltages["n3"]).toBeGreaterThan(10);
  });
});