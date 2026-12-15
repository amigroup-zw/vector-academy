import { describe, expect, it } from "vitest";
import { invalidJobPacks, jobPack, jobPacks, nextJobPack } from "../src/data/jobPacks";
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
});
