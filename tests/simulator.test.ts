import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  BENCHES,
  FAULTS,
  LAMP_LOOP_OHM,
  LAMP_OHM,
  SIMULATOR_CLAIM,
  SIMULATOR_PROGRESS_KEY,
  batteryShortAmps,
  chargeResult,
  faultRigNodes,
  fuseBlows,
  lampCircuit,
  meterAmpsAcrossBattery,
  meterOhms,
  meterVolts,
  panelState,
  parseSimulatorProgress,
  restedVoltage,
  simulatorSummary,
  socAfter,
  socBand,
  socFromRestedVoltage,
} from "../src/simulator/rig";
import { isPilotRoute, PILOT_ALLOWED_ROUTES, PILOT_HIDDEN_ROUTES } from "../src/data/pilotScope";
import { bottomTabs, navGroups } from "../src/ui/navigation";

describe("no-kit simulator electrical model", () => {
  it("traces lamp resistance and cable loop from pack labels", () => {
    // L1: 6 W at 12 V -> R = 144/6 = 24 ohm. Cable 1.5 mm2 at
    // 0.0121 ohm/m, 8 m one way -> 16 m loop = 0.1936 ohm.
    expect(LAMP_OHM).toBe(24);
    expect(LAMP_LOOP_OHM).toBeCloseTo(0.1936, 4);
    const circuit = lampCircuit(75);
    // Rested 12.44 V across 24 + 0.1936 + 0.02 ohm.
    expect(circuit.currentA).toBeCloseTo(12.44 / 24.2136, 2);
    expect(circuit.lampV).toBeLessThan(circuit.batteryTerminalV);
    expect(circuit.cableDropV).toBeGreaterThan(0.05);
    expect(circuit.brightnessPct).toBeGreaterThan(90);
  });

  it("rested voltage table is monotonic and bands are honest", () => {
    let previous = 0;
    for (let soc = 0; soc <= 100; soc += 10) {
      const v = restedVoltage(soc);
      expect(v).toBeGreaterThan(previous);
      previous = v;
    }
    expect(restedVoltage(70)).toBeCloseTo(12.37, 2);
    expect(socBand(12.37)).toBe("part-charged");
    expect(socBand(12.65)).toBe("charged");
    expect(socBand(11.7)).toBe("flat-stop");
    expect(socFromRestedVoltage(12.37)).toBeCloseTo(70, 0);
  });

  it("panel current collapses in weak light while Voc stays up", () => {
    const full = panelState(1);
    const weak = panelState(0.15);
    expect(full.vocV).toBeCloseTo(24, 1);
    expect(full.iscA).toBeCloseTo(3, 2);
    expect(weak.iscA).toBeCloseTo(0.45, 2);
    expect(weak.vocV).toBeGreaterThan(18);
    expect(panelState(0).vocV).toBe(0);
  });

  it("PWM charge is about panel current; MPPT converts power", () => {
    const pwm = chargeResult("pwm", 1, 60);
    const mppt = chargeResult("mppt", 1, 60);
    expect(pwm.chargeA).toBeCloseTo(2.8, 1);
    // 50.4 W * 0.95 / 12.24 V = 3.91 A before stage limits.
    expect(mppt.chargeA).toBeGreaterThan(pwm.chargeA);
    expect(mppt.chargeA).toBeCloseTo(3.91, 1);
    expect(chargeResult("pwm", 0, 60).stage).toBe("no-charge");
    expect(chargeResult("pwm", 1, 97).stage).toBe("float");
    expect(chargeResult("pwm", 1, 88).stage).toBe("absorption");
    expect(chargeResult("pwm", 1, 88).batteryTerminalV).toBeCloseTo(14.4, 1);
  });

  it("state of charge moves by amp-hours, not by wishful thinking", () => {
    // 2.8 A for 30 min into 60 Ah = 1.4 Ah = 2.33 points.
    expect(socAfter(60, 2.8, 30)).toBeCloseTo(62.33, 1);
    expect(socAfter(99, 10, 600)).toBe(100);
    expect(socAfter(5, -10, 600)).toBe(0);
  });

  it("corroded terminal drops volts under load and dims the lamp", () => {
    const healthy = lampCircuit(75);
    const corroded = lampCircuit(75, { extraOhm: 6 });
    expect(corroded.lampV).toBeLessThan(healthy.lampV - 2);
    expect(corroded.brightnessPct).toBeLessThan(70);
  });
});

describe("multimeter consequences", () => {
  it("reversed probes read negative", () => {
    expect(meterVolts(0, 12.37).value).toBeCloseTo(-12.37, 2);
    expect(meterVolts(0, 12.37).explanation).toContain("reversed");
    expect(meterVolts(12.37, 0).value).toBeCloseTo(12.37, 2);
  });

  it("resistance and continuity on a live part stop the bench", () => {
    expect(meterOhms(0.1, 12.4, "continuity").stop).toContain("STOP");
    expect(meterOhms(24, 12.4, "ohms").stop).toContain("Isolate");
    expect(meterOhms(0.1, 0, "continuity").beep).toBe(true);
    expect(meterOhms(null, 0, "continuity").display).toBe("OL");
    // A beep does not prove load capacity — wording must say so.
    expect(meterOhms(0.1, 0, "continuity").explanation).toContain("does not prove");
  });

  it("amps range across a battery is a near-short stop", () => {
    const reading = meterAmpsAcrossBattery(70);
    expect(reading.stop).toContain("STOP");
    expect(reading.stop).toContain("in series");
    // 12.37 V / (0.02 + 0.15) ohm = about 73 A.
    expect(batteryShortAmps(70, 0.15)).toBeGreaterThan(70);
    expect(fuseBlows(73, 3)).toBe(true);
    expect(fuseBlows(0.51, 3)).toBe(false);
  });
});

describe("seeded faults are diagnosable from readings", () => {
  it("every fault has discriminating evidence points and a repair", () => {
    for (const fault of FAULTS) {
      expect(fault.evidencePoints.length).toBeGreaterThan(0);
      expect(fault.cause.length).toBeGreaterThan(10);
      expect(fault.repair.length).toBeGreaterThan(10);
    }
  });

  it("blown fuse: battery healthy, nothing past F1", () => {
    const nodes = faultRigNodes(FAULTS.find((f) => f.id === "blown-fuse")!);
    expect(nodes.batteryV).toBeGreaterThan(12.2);
    expect(nodes.fuseLoadSideV).toBe(0);
    expect(nodes.lampLit).toBe(false);
  });

  it("open return: positive side live to the lamp, no current", () => {
    const nodes = faultRigNodes(FAULTS.find((f) => f.id === "open-return")!);
    expect(nodes.fuseLoadSideV).toBeGreaterThan(12.2);
    expect(nodes.lampCurrentA).toBe(0);
    expect(nodes.lampLit).toBe(false);
  });

  it("corroded terminal: battery fine, lamp starved", () => {
    const nodes = faultRigNodes(FAULTS.find((f) => f.id === "corroded-terminal")!);
    expect(nodes.batteryV).toBeGreaterThan(12.2);
    expect(nodes.lampV).toBeLessThan(nodes.batteryV - 2);
  });

  it("flat battery: low rested volts and load cut", () => {
    const nodes = faultRigNodes(FAULTS.find((f) => f.id === "flat-battery")!);
    expect(nodes.batteryV).toBeLessThan(11.9);
    expect(nodes.lampLit).toBe(false);
  });

  it("reversed panel: lamp works, no charging, negative polarity evidence", () => {
    const nodes = faultRigNodes(FAULTS.find((f) => f.id === "reversed-panel")!);
    expect(nodes.lampLit).toBe(true);
    expect(nodes.chargeA).toBe(0);
    expect(nodes.panelPolarityOk).toBe(false);
  });

  it("shaded panel: Voc healthy, charge current collapsed", () => {
    const nodes = faultRigNodes(FAULTS.find((f) => f.id === "shaded-panel")!);
    expect(nodes.panelVocV).toBeGreaterThan(18);
    expect(nodes.chargeA).toBeLessThan(0.6);
  });
});

describe("honest claim and separate progress", () => {
  it("claim says ready for supervised practice, never competence or licence", () => {
    expect(SIMULATOR_CLAIM).toContain("ready for supervised practice");
    expect(SIMULATOR_CLAIM).toContain("not hands-on competence");
    expect(SIMULATOR_CLAIM).toContain("not a licence");
    expect(SIMULATOR_CLAIM).toContain("Roof work, grid connection and house wiring are outside");
  });

  it("simulator progress key is apart from job-pack progress", () => {
    expect(SIMULATOR_PROGRESS_KEY).toBe("vector-simulator-progress-v1");
    expect(SIMULATOR_PROGRESS_KEY).not.toContain("job-progress");
    const view = readFileSync("src/views/simulator.ts", "utf8");
    expect(view).not.toContain("vector-job-progress");
    expect(view).toContain("never unlocks or claims an");
    expect(view).toContain("does not sign off");
  });

  it("corrupt progress parses to empty, summary needs all benches", () => {
    expect(parseSimulatorProgress("not json").benches).toEqual({});
    expect(parseSimulatorProgress(null).faultsSolved).toEqual([]);
    const progress = parseSimulatorProgress(null);
    expect(simulatorSummary(progress).readyForSupervisedPractice).toBe(false);
    for (const bench of BENCHES) {
      progress.benches[bench.id] = {
        theoryPassed: true, safetyConfirmed: true, completed: true,
        stops: 0, attempts: 1, completedAt: "2026-12-29T00:00:00.000Z",
      };
    }
    expect(simulatorSummary(progress).readyForSupervisedPractice).toBe(true);
  });

  it("every bench has theory before touch and a safety gate", () => {
    for (const bench of BENCHES) {
      expect(bench.theory.length).toBeGreaterThanOrEqual(3);
      expect(bench.safetyGate.length).toBeGreaterThan(20);
      for (const q of bench.theory) {
        expect(q.options[q.correctIndex]).toBeTruthy();
        expect(q.why.length).toBeGreaterThan(20);
      }
    }
  });
});

describe("navigation and pilot scope", () => {
  it("simulator route is pilot-visible; legacy labs stay hidden", () => {
    expect(PILOT_ALLOWED_ROUTES).toContain("#/simulator");
    expect(isPilotRoute("#/simulator")).toBe(true);
    for (const hidden of PILOT_HIDDEN_ROUTES) expect(isPilotRoute(hidden)).toBe(false);
    expect(isPilotRoute("#/lab")).toBe(false);
  });

  it("nav exposes simulator in More/sidebar; bottom tabs unchanged", () => {
    const routes = navGroups.flatMap((g) => g.items.map((i) => i.route));
    expect(routes).toContain("#/simulator");
    expect(bottomTabs.map((t) => t.label)).toEqual(["Home", "Jobs", "Explore", "Offline"]);
  });

  it("landscape lab keeps instructions beside the rig; portrait stacks", () => {
    const css = readFileSync("src/styles/simulator.css", "utf8");
    expect(css).toContain("@media (orientation: landscape)");
    expect(css).toContain("grid-template-columns: minmax(300px, 380px) minmax(0, 1fr)");
    expect(css).toContain("@media (orientation: portrait)");
    expect(css).toContain("sim-rotate-hint");
  });

  it("router, home, jobs and explore link the simulator lane", () => {
    const main = readFileSync("src/main.ts", "utf8");
    expect(main).toContain('path === "#/simulator"');
    expect(main).toContain("renderSimulator(view");
    expect(main).toContain("Open no-kit simulator");
    const jobs = readFileSync("src/views/jobs.ts", "utf8");
    expect(jobs).toContain("No equipment to try it out?");
    expect(jobs).toContain("never counts as assessor sign-off");
  });
});
