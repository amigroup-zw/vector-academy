import { describe, it, expect } from "vitest";
import { ScenarioSchema } from "../schemas/scenario";
import scenarioJson from "../content/scenarios/lamp-12v-open-fuse.json";
import { buildRuntimeCircuit, applyFault, replaceComponent } from "../engine/circuit";
import { solveCircuit } from "../engine/solver";
import { measureVoltageDC } from "../engine/multimeter";

describe("scenario self-test", () => {
  it("schema valid", () => {
    const r = ScenarioSchema.safeParse(scenarioJson);
    expect(r.success).toBe(true);
  });

  it("fault produces expected symptoms", () => {
    const scenario = ScenarioSchema.parse(scenarioJson);
    const c = buildRuntimeCircuit(scenario.circuit);
    applyFault(c, scenario.fault);
    const vBat = measureVoltageDC(c, "n1", "n0", true);
    const vLoad = measureVoltageDC(c, "n3", "n0", true);
    expect(vBat.value).toBeGreaterThan(11);
    expect(Math.abs(vLoad.value as number)).toBeLessThan(0.5);
  });

  it("post-repair lamp operates", () => {
    const scenario = ScenarioSchema.parse(scenarioJson);
    const c = buildRuntimeCircuit(scenario.circuit);
    applyFault(c, scenario.fault);
    const newComp = { id: "fuse1", type: "fuse", label: "Fuse new", nodes: ["n1", "n2"] as [string, string], params: { resistance: 0.1 }, state: {} };
    replaceComponent(c, "fuse1", newComp as any);
    const res = solveCircuit(c, { sourcesEnabled: true });
    expect(res.nodeVoltages["n3"]).toBeGreaterThan(10);
  });
});