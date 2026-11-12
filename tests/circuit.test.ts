import { describe, it, expect } from "vitest";
import { buildRuntimeCircuit, applyFault, removeFault, replaceComponent, toggleSwitch, findComponent } from "../engine/circuit";
import { solveCircuit } from "../engine/solver";
import scenarioJson from "../content/scenarios/lamp-12v-open-fuse.json";
import { ScenarioSchema } from "../schemas/scenario";
import type { Scenario } from "../engine/types";

const scenario = ScenarioSchema.parse(scenarioJson) as unknown as Scenario;

function baseCircuit() {
  return buildRuntimeCircuit(scenario.circuit);
}

describe("circuit mutation", () => {
  it("applyFault open blows fuse and opens", () => {
    const c = baseCircuit();
    applyFault(c, scenario.fault);
    const fuse = findComponent(c, "fuse1")!;
    expect(fuse.state.blown).toBe(true);
    expect((fuse.state as any).open).toBe(true);
    expect(c.appliedFaults.has(scenario.fault.id)).toBe(true);
  });

  it("applyFault open makes load side ~0 V", () => {
    const c = baseCircuit();
    applyFault(c, scenario.fault);
    const res = solveCircuit(c, { sourcesEnabled: true });
    expect(res.ok).toBe(true);
    expect(res.nodeVoltages["n3"]).toBeCloseTo(0, 1);
  });

  it("removeFault clears blown/open flags", () => {
    const c = baseCircuit();
    applyFault(c, scenario.fault);
    removeFault(c, scenario.fault);
    const fuse = findComponent(c, "fuse1")!;
    expect(fuse.state.blown).toBe(false);
    expect((fuse.state as any).open).toBe(false);
    expect(c.appliedFaults.has(scenario.fault.id)).toBe(false);
  });

  it("replaceComponent swaps component", () => {
    const c = baseCircuit();
    const newComp = { id: "fuse1", type: "fuse", label: "Fuse new", nodes: ["n1", "n2"] as [string, string], params: { resistance: 0.1 }, state: {} };
    const ok = replaceComponent(c, "fuse1", newComp as any);
    expect(ok).toBe(true);
    expect(findComponent(c, "fuse1")?.label).toBe("Fuse new");
  });

  it("replaceComponent returns false for unknown id", () => {
    const c = baseCircuit();
    const newComp = { id: "x", type: "fuse", label: "x", nodes: ["n1", "n2"] as [string, string], params: { resistance: 0.1 }, state: {} };
    expect(replaceComponent(c, "nope", newComp as any)).toBe(false);
  });

  it("toggleSwitch toggles closed state", () => {
    const c = baseCircuit();
    expect(toggleSwitch(c, "sw1", true)).toBe(true);
    expect(findComponent(c, "sw1")?.state.closed).toBe(true);
    expect(toggleSwitch(c, "sw1", false)).toBe(true);
    expect(findComponent(c, "sw1")?.state.closed).toBe(false);
  });

  it("toggleSwitch returns false for non-switch", () => {
    const c = baseCircuit();
    expect(toggleSwitch(c, "fuse1", true)).toBe(false);
  });

  it("toggleSwitch returns false for unknown component", () => {
    const c = baseCircuit();
    expect(toggleSwitch(c, "nope", true)).toBe(false);
  });

  it("applyFault short sets shorted flag", () => {
    const c = baseCircuit();
    applyFault(c, { id: "fshort", type: "short", componentId: "fuse1" });
    expect((findComponent(c, "fuse1")?.state as any).shorted).toBe(true);
  });

  it("applyFault degraded multiplies resistance", () => {
    const c = baseCircuit();
    const baseR = Number(findComponent(c, "fuse1")?.params.resistance);
    applyFault(c, { id: "fdeg", type: "degraded", componentId: "fuse1", params: { factor: 2 } });
    expect(Number(findComponent(c, "fuse1")?.params.resistance)).toBeCloseTo(baseR * 2, 6);
  });

  it("applyFault reversed_polarity sets reversed", () => {
    const c = baseCircuit();
    applyFault(c, { id: "frev", type: "reversed_polarity", componentId: "bat1" });
    expect((findComponent(c, "bat1")?.params as any).reversed).toBe(true);
  });

  it("applyFault extra_resistance adds resistance", () => {
    const c = baseCircuit();
    const baseR = Number(findComponent(c, "fuse1")?.params.resistance);
    applyFault(c, { id: "fextra", type: "extra_resistance", componentId: "fuse1", params: { extraResistance: 5 } });
    expect(Number(findComponent(c, "fuse1")?.params.resistance)).toBeCloseTo(baseR + 5, 6);
  });

  it("buildRuntimeCircuit does not mutate definition", () => {
    const def = scenario.circuit;
    const before = JSON.stringify(def);
    buildRuntimeCircuit(def);
    expect(JSON.stringify(def)).toBe(before);
  });

  it("findComponent returns undefined for missing", () => {
    const c = baseCircuit();
    expect(findComponent(c, "nonexistent")).toBeUndefined();
  });
});
