import { describe, it, expect } from "vitest";
import { solveFor } from "../src/ui/circuitBlock";
import { renderBlock } from "../src/ui/lessonBlocks";
import { lessonDocument, assessedObjectives, unassessedObjectives } from "../src/data/lessonContent";
import type { ContentBlock } from "../schemas/content";

type CircuitBlock = Extract<ContentBlock, { type: "circuit" }>;

function dividerBlock(overrides: Partial<CircuitBlock> = {}): CircuitBlock {
  return {
    id: "t1",
    type: "circuit",
    prompt: "Explore",
    instructions: [],
    observationPrompts: [],
    supply: { label: "Supply", voltage: 12 },
    elements: [
      { id: "r1", label: "R upper", role: "upper", resistance: 4000 },
      { id: "r2", label: "R lower", role: "lower", resistance: 8000 },
    ],
    allowOpen: false,
    allowLoad: false,
    showPower: false,
    ...overrides,
  } as CircuitBlock;
}

describe("circuit block solver", () => {
  it("computes an unloaded divider from the MNA solver", () => {
    const s = solveFor(dividerBlock(), 12, false, false);
    expect(s.ok).toBe(true);
    // 12 V across 4 kΩ + 8 kΩ = 1 mA.
    expect(s.sourceCurrent).toBeCloseTo(0.001, 5);
    expect(s.vUpper).toBeCloseTo(4, 4);
    expect(s.vLower).toBeCloseTo(8, 4);
    expect(s.vTap).toBeCloseTo(8, 4);
    // The same current flows through every series element.
    expect(s.iUpper).toBeCloseTo(0.001, 5);
    expect(s.iLower).toBeCloseTo(0.001, 5);
    // Energy conservation: the drops add up to the supply.
    expect(s.vUpper + s.vLower).toBeCloseTo(12, 4);
  });

  it("shows the loaded divider departure", () => {
    const block = dividerBlock({
      elements: [
        { id: "r1", label: "R upper", role: "upper", resistance: 14000 },
        { id: "r2", label: "R lower", role: "lower", resistance: 10000 },
        { id: "rl", label: "R load", role: "load", resistance: 10000 },
      ],
      allowLoad: true,
    });
    const s = solveFor(block, 12, false, true);
    expect(s.ok).toBe(true);
    // Load in parallel with the lower resistor: R_eff = 5 kΩ,
    // V_out = 12 × 5000 / (14000 + 5000) = 3.16 V.
    expect(s.vTap).toBeCloseTo(3.16, 2);
    expect(s.iLoad).toBeCloseTo(3.16 / 10000, 5);
    // The upper element carries the sum of the two branch currents.
    expect(s.iUpper).toBeCloseTo(s.iLower + s.iLoad, 5);
  });

  it("reports zero current and full voltage across an open path", () => {
    const block = dividerBlock({
      allowOpen: true,
      elements: [
        { id: "r1", label: "R1", role: "upper", resistance: 1000 },
        { id: "r2", label: "R2", role: "lower", resistance: 2000 },
      ],
    });
    const s = solveFor(block, 12, true, false);
    expect(s.ok).toBe(true);
    expect(s.sourceCurrent).toBeCloseTo(0, 5);
    // The full supply voltage appears across the open connection.
    expect(s.vAcrossOpen).toBeCloseTo(12, 3);
  });
});

describe("circuit block rendering", () => {
  it("renders a schematic and labels the result as simulated", () => {
    const html = renderBlock(dividerBlock());
    expect(html).toContain("circuit-svg");
    expect(html).toContain("SIMULATED");
    expect(html).toContain("data-circl-input");
  });
});

describe("series circuits lesson", () => {
  const doc = lessonDocument("electrical-fundamentals-ef-l6");

  it("is published and valid", () => {
    expect(doc).toBeTruthy();
  });

  it("uses a solver-backed circuit exploration, not hardcoded readouts", () => {
    const circuits = (doc?.blocks ?? []).filter((b) => b.type === "circuit");
    expect(circuits.length).toBeGreaterThanOrEqual(1);
  });

  it("assesses every objective", () => {
    expect(unassessedObjectives(doc!)).toEqual([]);
    expect(assessedObjectives(doc!).length).toBeGreaterThanOrEqual(doc!.objectives.length);
  });

  it("uses canonical competency identifiers", () => {
    const evidence = doc?.blocks.find((b) => b.type === "competencyEvidence");
    expect(evidence && evidence.type === "competencyEvidence" ? evidence.items.map((i) => i.competencyId) : []).toContain("C1.2");
  });
});

describe("flagship foundation lesson", () => {
  const doc = lessonDocument("electrical-fundamentals-ef-l1");

  it("keeps its authored learning journey", () => {
    expect(doc?.experiences).toBeTruthy();
    expect((doc?.experiences ?? []).length).toBeGreaterThanOrEqual(6);
    for (const exp of doc?.experiences ?? []) {
      expect(exp.blockIds.length).toBeGreaterThan(0);
      expect(exp.title.length).toBeGreaterThan(0);
    }
  });
});
