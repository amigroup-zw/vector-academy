import { describe, expect, it } from "vitest";
import { jobPacks } from "../src/data/jobPacks";

/**
 * Material quality gates for v0.4.0: the packs are the template every
 * future pack copies, so the craft rules are tests, not hopes.
 */

const BANNED = [
  "in order to",
  "it is important to note",
  "delve",
  "furthermore",
  "utilise",
  "competency",
  "provenance",
  "comfortably above",
  "careful touch",
];

const REQUIRED_TERMS: Record<string, string[]> = {
  "job-01-multimeter-battery-checks": [
    "multimeter",
    "com",
    "polarity",
    "resting voltage",
    "surface charge",
    "state of charge",
    "state of health",
    "continuity",
    "open circuit",
    "short circuit",
  ],
  "job-02-dc-lighting": [
    "parallel",
    "voltage drop",
    "fuse",
    "interrupt rating",
    "open circuit",
    "short circuit",
    "continuity",
    "polarity",
    "conductor",
    "load current",
  ],
  "job-04-size-it-before-you-sell-it": [
    "load audit",
    "watt-hour",
    "depth of discharge",
    "autonomy",
    "peak sun hours",
    "diversity",
    "efficiency",
    "surge",
    "amp-hour",
    "usable capacity",
  ],
  "job-05-bigger-dc-system-rig": [
    "series",
    "parallel",
    "string",
    "mismatch",
    "mc4",
    "busbar",
    "voltage drop",
    "voc",
    "isc",
    "fuse coordination",
  ],
  "job-06-inverter-practice-rig": [
    "inverter",
    "surge",
    "pure sine",
    "modified sine",
    "efficiency",
    "low-voltage cut-off",
    "backfeed",
    "earthing",
    "neutral",
    "overload",
  ],
  "job-03-panel-controller-battery-rig": [
    "voc",
    "vmp",
    "imp",
    "isc",
    "pwm",
    "mppt",
    "operating voltage",
    "voltage drop",
    "interrupt rating",
    "polarity",
  ],
};

function learnerText(pack: (typeof jobPacks)[number]): string {
  return JSON.stringify(pack);
}

describe("job pack material quality (v0.4.0)", () => {
  it("is version 0.4.0, still prototype, one story across packs", () => {
    for (const pack of jobPacks) {
      expect(pack.version, pack.id).toBe("0.4.0");
      expect(pack.review.status, pack.id).toBe("needs-practitioner-review");
      const text = learnerText(pack);
      expect(text, pack.id).toContain("Mrs Ncube");
      expect(text, pack.id).toContain("B-01");
      expect(pack.review.confirmItems.length, pack.id).toBeGreaterThanOrEqual(4);
      expect(pack.review.note.toLowerCase(), pack.id).toContain("translation");
    }
    expect(learnerText(jobPacks[1]!)).toContain("L1");
    expect(learnerText(jobPacks[2]!)).toContain("P-01");
    expect(learnerText(jobPacks[2]!)).toContain("C-01");
    expect(learnerText(jobPacks[4]!)).toContain("P-02");
    expect(learnerText(jobPacks[4]!)).toContain("B-02");
    expect(learnerText(jobPacks[5]!)).toContain("I-01");
  });

  it("every step: one short action, expected result, if-not branch, hazard stop rule", () => {
    for (const pack of jobPacks) {
      for (const step of pack.steps) {
        const label = `${pack.id}/${step.id}`;
        expect(step.action.split(/\s+/).length, label).toBeLessThanOrEqual(32);
        expect(step.title.split(/\s+/).length, label).toBeLessThanOrEqual(12);
        expect(step.expected.length, label).toBeGreaterThan(10);
        expect(step.ifNot.length, label).toBeGreaterThan(10);
        if (step.hazard) {
          expect(step.stopRule, label).toBeTruthy();
          expect(step.stopRule!.length, label).toBeGreaterThan(20);
        }
      }
      expect(pack.steps.some((s) => s.hazard), pack.id).toBe(true);
    }
  });

  it("every checkpoint has an observable pass mark and remediation loop", () => {
    for (const pack of jobPacks) {
      for (const checkpoint of pack.checkpoints) {
        const label = `${pack.id}/${checkpoint.id}`;
        expect(checkpoint.passCriteria.length, label).toBeGreaterThanOrEqual(3);
        expect(checkpoint.commonFailures.length, label).toBeGreaterThanOrEqual(2);
        expect(checkpoint.remediation.toLowerCase(), label).toContain("practise");
        expect(checkpoint.evidenceRecord.length, label).toBeGreaterThan(15);
      }
    }
  });

  it("fault-finding practice: structured, safe order, ranked causes", () => {
    for (const pack of jobPacks) {
      expect(pack.faultScenarios.length, pack.id).toBeGreaterThanOrEqual(4);
      for (const fault of pack.faultScenarios) {
        const label = `${pack.id}/${fault.id}`;
        expect(fault.testOrder.length, label).toBeGreaterThanOrEqual(4);
        expect(fault.likelyCauses.length, label).toBeGreaterThanOrEqual(3);
        expect(fault.safetyFirst.length, label).toBeGreaterThan(15);
        expect(fault.proveFixed.length, label).toBeGreaterThan(15);
        expect(fault.escalateIf.length, label).toBeGreaterThan(15);
      }
    }
    const all = jobPacks.map(learnerText).join(" ").toLowerCase();
    for (const trap of [
      "surface charge",
      "looks fine",
      "negative lead",
      "pwm",
      "mppt",
      "wrong battery type",
      "loose terminal",
      "shaded",
      "surge",
      "mismatched",
      "backfeed",
      "modified sine",
    ]) {
      expect(all, trap).toContain(trap);
    }
  });

  it("decision guide with worked example and your-turn calculation", () => {
    for (const pack of jobPacks) {
      expect(pack.decisionGuide.rows.length, pack.id).toBeGreaterThanOrEqual(5);
      expect(pack.decisionGuide.workedExample.length, pack.id).toBeGreaterThanOrEqual(4);
      expect(pack.decisionGuide.yourTurn.question, pack.id).toMatch(/\d/);
      expect(pack.decisionGuide.yourTurn.answer, pack.id).toMatch(/\d/);
      for (const row of pack.decisionGuide.rows) {
        expect(row.evidence.length, pack.id).toBeGreaterThan(10);
      }
    }
    // Pinned arithmetic: re-derived, not asserted.
    const job2 = JSON.stringify(jobPacks[1]!.decisionGuide);
    expect(job2).toContain("1.25 A");
    expect(job2).toContain("0.18 V");
    const job3 = JSON.stringify(jobPacks[2]!.decisionGuide);
    expect(job3).toContain("25.8 V");
    expect(job3).toContain("4.2 V");
    const job4 = JSON.stringify(jobPacks[3]!.decisionGuide);
    for (const n of ["600 Wh", "800 Wh", "720 Wh", "280 W", "23.3 A"]) expect(job4).toContain(n);
    const job5 = JSON.stringify(jobPacks[4]!.decisionGuide);
    for (const n of ["51.6 V", "23.4 V", "120 Ah", "1440 Wh", "0.07 V"]) expect(job5).toContain(n);
    const job6 = JSON.stringify(jobPacks[5]!.decisionGuide);
    for (const n of ["470 W", "49 A", "78 A", "0.11 V", "612 Wh"]) expect(job6).toContain(n);
  });

  it("customer scripts, record sheet, kit check and time plan", () => {
    for (const pack of jobPacks) {
      const scripts = JSON.stringify(pack.customerScripts).toLowerCase();
      expect(scripts, pack.id).toContain("cannot prove");
      expect(pack.customerScripts.escalate.length, pack.id).toBeGreaterThanOrEqual(2);
      expect(pack.recordSheet.length, pack.id).toBeGreaterThanOrEqual(6);
      expect(pack.kitCheck.checkOut.length, pack.id).toBeGreaterThanOrEqual(4);
      expect(pack.kitCheck.checkIn.length, pack.id).toBeGreaterThanOrEqual(4);
      expect(
        pack.timePlan.reduce((sum, p) => sum + p.minutes, 0),
        pack.id,
      ).toBe(pack.estimatedMinutes);
      for (const tool of pack.tools) expect(tool.ifMissing.length).toBeGreaterThan(10);
      for (const material of pack.materials)
        expect(material.ifMissing.length).toBeGreaterThan(10);
      for (const item of pack.evidence) {
        expect(item.artefact.length).toBeGreaterThan(10);
        expect(item.withoutCamera.length).toBeGreaterThan(10);
      }
    }
  });

  it("glossary covers the technical terms and awaits translation review", () => {
    for (const pack of jobPacks) {
      expect(pack.glossary.length, pack.id).toBeGreaterThanOrEqual(12);
      const terms = pack.glossary.map((g) => g.term.toLowerCase()).join(" | ");
      for (const required of REQUIRED_TERMS[pack.id] ?? []) {
        expect(terms, `${pack.id}: ${required}`).toContain(required);
      }
      for (const entry of pack.glossary) {
        expect(entry.localLanguageNote.toLowerCase()).toContain("translation review");
        expect(entry.plainMeaning.split(/\s+/).length).toBeLessThanOrEqual(40);
      }
    }
  });

  it("theory before touch: sections, misconceptions, scenario checks, ready gate", () => {
    for (const pack of jobPacks) {
      const theory = pack.theoryPhase;
      expect(theory.sections.length, pack.id).toBeGreaterThanOrEqual(6);
      expect(theory.readyGate.length, pack.id).toBeGreaterThanOrEqual(4);
      let questions = 0;
      for (const section of theory.sections) {
        expect(section.concept.length, section.id).toBeGreaterThan(80);
        expect(section.example.length, section.id).toBeGreaterThan(40);
        expect(section.misconception.length, section.id).toBeGreaterThan(40);
        // Only the theory that makes you do the job well: named payoff.
        expect(section.paysOffAt.toLowerCase(), section.id).toMatch(/step|checkpoint|fault/);
        const theoryWords =
          section.concept.split(/\s+/).length + section.example.split(/\s+/).length;
        expect(theoryWords, `${section.id} lean theory`).toBeLessThanOrEqual(260);
        expect(section.checkQuestions.length, section.id).toBeGreaterThanOrEqual(2);
        questions += section.checkQuestions.length;
        for (const q of section.checkQuestions) {
          expect(q.question, section.id).toContain("?");
          expect(q.explanation.length, section.id).toBeGreaterThan(30);
        }
      }
      expect(questions, pack.id).toBeGreaterThanOrEqual(12);
    }
    const j1 = JSON.stringify(jobPacks[0]!.theoryPhase).toLowerCase();
    for (const t of ["water", "surface charge", "series", "high-resistance"]) expect(j1).toContain(t);
    const j2 = JSON.stringify(jobPacks[1]!.theoryPhase).toLowerCase();
    for (const t of ["parallel", "ohm", "voltage drop", "negative lead"]) expect(j2).toContain(t);
    const j3 = JSON.stringify(jobPacks[2]!.theoryPhase).toLowerCase();
    for (const t of ["voc", "pwm", "mppt", "wh", "earthing"]) expect(j3).toContain(t);
    const j4 = JSON.stringify(jobPacks[3]!.theoryPhase).toLowerCase();
    for (const t of ["wh", "autonomy", "peak sun", "depth of discharge"]) expect(j4).toContain(t);
    const j5 = JSON.stringify(jobPacks[4]!.theoryPhase).toLowerCase();
    for (const t of ["series", "parallel", "mismatch", "mc4"]) expect(j5).toContain(t);
    const j6 = JSON.stringify(jobPacks[5]!.theoryPhase).toLowerCase();
    for (const t of ["surge", "pure sine", "backfeed", "cut-off"]) expect(j6).toContain(t);
  });

  it("plain language: no filler, consistent units, sentence discipline", () => {
    for (const pack of jobPacks) {
      const text = learnerText(pack);
      const lower = text.toLowerCase();
      for (const banned of BANNED) {
        expect(lower, `${pack.id}: ${banned}`).not.toContain(banned);
      }
      // Units always spaced: "12 V", never "12V"; area is mm², never mm2.
      expect(text, pack.id).not.toMatch(/\dV\b/);
      expect(text, pack.id).not.toContain("mm2");
      const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0);
      const words = text.split(/\s+/).length;
      expect(words / sentences.length, `${pack.id} avg sentence`).toBeLessThanOrEqual(24);
    }
  });
});
