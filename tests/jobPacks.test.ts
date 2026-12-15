import { describe, expect, it } from "vitest";
import { invalidJobPacks, jobPack, jobPackGraphIssues, jobPacks, nextJobPack } from "../src/data/jobPacks";
import { JobPackSchema } from "../schemas/jobPack";

describe("job packs", () => {
  it("publishes the first three job packs with none quarantined", () => {
    expect(invalidJobPacks).toEqual([]);
    expect(jobPacks.map((pack) => pack.id)).toEqual([
      "job-01-multimeter-battery-checks",
      "job-02-dc-lighting",
      "job-03-panel-controller-battery-rig",
    ]);
  });

  it("keeps the packs in pathway sequence with earlier packs as prerequisites", () => {
    expect(jobPacks.map((pack) => pack.sequence)).toEqual([1, 2, 3]);
    expect(jobPacks[0]?.prerequisites).toEqual([]);
    expect(jobPacks[1]?.prerequisites).toContain(jobPacks[0]?.id);
    expect(jobPacks[2]?.prerequisites).toContain(jobPacks[0]?.id);
    expect(jobPacks[2]?.prerequisites).toContain(jobPacks[1]?.id);
    for (const pack of jobPacks) {
      for (const prerequisite of pack.prerequisites) {
        const earlier = jobPack(prerequisite);
        expect(earlier, `${pack.id} prerequisite ${prerequisite}`).not.toBeNull();
        expect(earlier!.sequence).toBeLessThan(pack.sequence);
      }
    }
    expect(nextJobPack(jobPacks[0]!.id)?.id).toBe(jobPacks[1]?.id);
    expect(nextJobPack(jobPacks[2]!.id)).toBeNull();
  });

  it("gives every pack a safety gate, stop rules and protective equipment", () => {
    for (const pack of jobPacks) {
      expect(pack.safety.gate.length, pack.id).toBeGreaterThanOrEqual(4);
      expect(pack.safety.stopRules.length, pack.id).toBeGreaterThanOrEqual(4);
      expect(pack.safety.ppe.length, pack.id).toBeGreaterThanOrEqual(2);
    }
  });

  it("makes every pack a job to do: steps, checkpoints, fault branches, evidence", () => {
    for (const pack of jobPacks) {
      expect(pack.steps.length, pack.id).toBeGreaterThanOrEqual(10);
      expect(pack.checkpoints.length, pack.id).toBeGreaterThanOrEqual(4);
      expect(pack.commonMistakes.length, pack.id).toBeGreaterThanOrEqual(5);
      expect(pack.evidence.length, pack.id).toBeGreaterThanOrEqual(4);
      expect(pack.canDoAfter.length, pack.id).toBeGreaterThanOrEqual(3);
      for (const checkpoint of pack.checkpoints) {
        expect(checkpoint.branches.length, `${pack.id}/${checkpoint.id}`).toBeGreaterThanOrEqual(3);
        // Every checkpoint is reached from a step, so the learner is
        // actually told to take the measurement.
        expect(
          pack.steps.some((step) => step.checkpointId === checkpoint.id),
          `${pack.id}/${checkpoint.id} referenced by a step`,
        ).toBe(true);
      }
    }
  });

  it("keeps ids unique within and across packs", () => {
    expect(new Set(jobPacks.map((pack) => pack.id)).size).toBe(jobPacks.length);
    for (const pack of jobPacks) {
      for (const ids of [
        pack.steps.map((step) => step.id),
        pack.checkpoints.map((checkpoint) => checkpoint.id),
        pack.evidence.map((item) => item.id),
      ]) {
        expect(new Set(ids).size, pack.id).toBe(ids.length);
      }
    }
  });

  it("states review status honestly: prototype packs are not approved", () => {
    for (const pack of jobPacks) {
      expect(pack.review.status, pack.id).toBe("needs-practitioner-review");
      expect(pack.review.note.length, pack.id).toBeGreaterThan(20);
    }
  });

  it("keeps learner-facing content free of competency-code jargon", () => {
    for (const pack of jobPacks) {
      const learnerText = JSON.stringify(pack);
      expect(learnerText, pack.id).not.toMatch(/\bC\d\.\d\b/);
      expect(learnerText.toLowerCase(), pack.id).not.toContain("competency");
      expect(learnerText.toLowerCase(), pack.id).not.toContain("provenance");
    }
  });

  it("rejects a pack with no safety gate or an unreferenced checkpoint", () => {
    const [first] = jobPacks;
    expect(first).toBeDefined();

    const noSafety = structuredClone(first!) as Record<string, unknown>;
    noSafety.safety = { gate: [], stopRules: [], ppe: [] };
    expect(JobPackSchema.safeParse(noSafety).success).toBe(false);

    const orphanCheckpoint = structuredClone(first!);
    orphanCheckpoint.steps = orphanCheckpoint.steps.map((step) => {
      const { checkpointId: _checkpointId, ...rest } = step;
      return rest;
    });
    expect(JobPackSchema.safeParse(orphanCheckpoint).success).toBe(false);
  });

  it("declares scope, kit tier, glossary and diagrams on every pack", () => {
    for (const pack of jobPacks) {
      expect(pack.scope.inScope.length, pack.id).toBeGreaterThanOrEqual(2);
      expect(pack.scope.outOfScope.length, pack.id).toBeGreaterThanOrEqual(2);
      expect(pack.kitTier, pack.id).toBeTruthy();
      expect(pack.glossary.length, pack.id).toBeGreaterThanOrEqual(3);
      expect(pack.diagrams.length, pack.id).toBeGreaterThanOrEqual(1);
    }
    // Sizing is taught where cable/protection choices are made; matching
    // where panel/controller/battery are matched.
    expect(jobPacks[1]?.sizingGuide?.workedExample.join(" ")).toContain("round trip");
    expect(jobPacks[2]?.sizingGuide?.workedExample.join(" ")).toContain("20 A");
    expect(jobPacks[2]?.matchingGuide?.title).toMatch(/PWM versus MPPT/);
  });

  it("regression: pack 2 short test measures load side of the fuse holder", () => {
    const pack = jobPacks[1]!;
    const s14 = pack.steps.find((step) => step.id === "s14")!;
    const c3 = pack.checkpoints.find((checkpoint) => checkpoint.id === "c3")!;
    // The old, invalid method measured at the battery-end leads with the
    // fuse removed, which opens the positive path and hides a short.
    expect(s14.detail).toContain("LOAD side terminal of the fuse holder");
    expect(s14.detail).toContain("measuring between the battery-end leads proves nothing");
    expect(c3.howToMeasure).toContain("load-side terminal of the fuse holder");
    expect(c3.howToMeasure).not.toMatch(/measure resistance between positive and negative leads at the battery end/i);
    const s15 = pack.steps.find((step) => step.id === "s15")!;
    expect(s15.detail).toContain("battery-side terminal of the fuse holder");
  });

  it("regression: no touch-to-test-heat, no connected Voc, matching covers PWM/MPPT", () => {
    const all = JSON.stringify(jobPacks).toLowerCase();
    expect(all).not.toContain("careful touch");
    expect(all).not.toContain("touch of insulated");
    const pack3 = jobPacks[2]!;
    expect(pack3.practiceVariation.task).toContain("operating voltage");
    expect(pack3.practiceVariation.task).toContain("this is not Voc");
    const matching = JSON.stringify(pack3.matchingGuide);
    expect(matching).toContain("PWM");
    expect(matching).toContain("MPPT");
    expect(matching.toLowerCase()).toContain("temperature-corrected");
  });

  it("rejects reviewed status without reviewer/date and missing scope", () => {
    const [first] = jobPacks;
    const claimed = structuredClone(first!) as Record<string, unknown>;
    claimed.review = { status: "approved", note: "Trust me, it is fine." };
    expect(JobPackSchema.safeParse(claimed).success).toBe(false);
    const noScope = structuredClone(first!) as Record<string, unknown>;
    delete noScope.scope;
    expect(JobPackSchema.safeParse(noScope).success).toBe(false);
    const noKit = structuredClone(first!) as Record<string, unknown>;
    delete noKit.kitTier;
    expect(JobPackSchema.safeParse(noKit).success).toBe(false);
  });

  it("validates the cross-pack graph: sequence, prerequisites, cycles", () => {
    expect(jobPackGraphIssues(jobPacks).size).toBe(0);
    const dup = structuredClone(jobPacks);
    dup[1]!.sequence = dup[0]!.sequence;
    expect(jobPackGraphIssues(dup).size).toBeGreaterThan(0);
    const unknown = structuredClone(jobPacks);
    unknown[1]!.prerequisites = ["job-99-does-not-exist"];
    expect([...jobPackGraphIssues(unknown).values()].flat().join(" ")).toContain("unknown prerequisite");
    const cyclic = structuredClone(jobPacks);
    cyclic[0]!.prerequisites = [cyclic[1]!.id];
    expect([...jobPackGraphIssues(cyclic).values()].flat().join(" ")).toMatch(/cycle|does not come earlier/);
  });
});
