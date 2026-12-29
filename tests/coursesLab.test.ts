import { describe, expect, it } from "vitest";
import { DEFAULT_LAB, LAB_PRESETS, solveLab, type LabWire } from "../src/simulator/lab";

let seq = 0;
const w = (a: LabWire["a"], b: LabWire["b"]): LabWire => ({ id: `w${seq++}`, a, b, colour: "red" });
const preset = (id: string) => {
  const p = LAB_PRESETS.find((x) => x.id === id)!;
  return { wires: p.wires.map(([a, b, colour]) => ({ id: `w${seq++}`, a, b, colour })), settings: { ...DEFAULT_LAB, ...p.settings } };
};

describe("solar pumping lab", () => {
  it("pump preset flows from P-01 through controller and float", () => {
    const { wires, settings } = preset("pump");
    const r = solveLab(wires, settings);
    expect(r.pump.running).toBe(true);
    expect(r.pump.dryRun).toBe(false);
    expect(r.pump.volts).toBeGreaterThan(4);
    expect(r.pump.amps).toBeGreaterThan(1);
    expect(r.pump.flowLMin).toBeGreaterThan(0.5);
    expect(r.tankFull).toBe(false);
  });
  it("flow drops as head rises, pump still turning", () => {
    const { wires, settings } = preset("pump");
    const low = solveLab(wires, { ...settings, headM: 10 });
    const high = solveLab(wires, { ...settings, headM: 55 });
    expect(high.pump.flowLMin).toBeLessThan(low.pump.flowLMin);
    expect(high.pump.running).toBe(true);
  });
  it("dry source while powered is a dry-run stop with no flow", () => {
    const { wires, settings } = preset("pump");
    const r = solveLab(wires, { ...settings, sourceDry: true });
    expect(r.pump.dryRun).toBe(true);
    expect(r.pump.flowLMin).toBe(0);
    expect(r.events.some((e) => e.kind === "stop" && e.message.includes("dry-run"))).toBe(true);
  });
  it("reversed pump polarity: no flow, stop event", () => {
    const { wires, settings } = preset("pump");
    const reversed = wires.map((x) =>
      x.b === "pump+" ? { ...x, b: "pump-" as const } : x.b === "pump-" ? { ...x, b: "pump+" as const } : x);
    const r = solveLab(reversed, settings);
    expect(r.pump.flowLMin).toBe(0);
    expect(r.pump.running).toBe(false);
    expect(Math.abs(r.pump.amps)).toBeLessThan(0.05);
    expect(r.events.some((e) => e.message.includes("pump polarity reversed"))).toBe(true);
  });
  it("float stops the pump at a full tank", () => {
    const { wires, settings } = preset("pump");
    const r = solveLab(wires, { ...settings, tankLevelPct: 95 });
    expect(r.tankFull).toBe(true);
    expect(r.pump.flowLMin).toBe(0);
    expect(r.pump.running).toBe(false);
    expect(Math.abs(r.pump.amps)).toBeLessThan(0.05);
    expect(r.events.some((e) => e.kind === "info" && e.message.includes("Tank full"))).toBe(true);
  });
  it("undersized pump cable starves motor volts and flow", () => {
    const { wires, settings } = preset("pump");
    const good = solveLab(wires, settings);
    const thin = solveLab(wires, { ...settings, pumpCableOhm: 8 });
    expect(thin.pump.volts).toBeLessThan(good.pump.volts - 0.5);
    expect(thin.pump.flowLMin).toBeLessThan(good.pump.flowLMin);
  });
  it("weak sun: controller may see Voc but pump does not run", () => {
    const { wires, settings } = preset("pump");
    const r = solveLab(wires, { ...settings, sun: 0.1 });
    expect(r.pump.flowLMin).toBe(0);
    expect(r.pump.running).toBe(false);
  });
});

describe("practice house board lab", () => {
  it("house preset: socket about 230 V, load draws, lamp lit, no stops", () => {
    const { wires, settings } = preset("house");
    const r = solveLab(wires, settings);
    expect(r.house.socketVolts).toBeGreaterThan(205);
    expect(r.house.socketVolts).toBeLessThan(240);
    expect(r.house.socketAmps).toBeGreaterThan(1.5);
    expect(r.house.socketAmps).toBeLessThan(3);
    expect(r.house.lampLit).toBe(true);
    expect(r.house.breakerAmps).toBeGreaterThan(r.house.socketAmps); // lamp adds
    expect(r.house.breakerAmps).toBeLessThan(16);
    expect(r.events.some((e) => e.kind === "stop")).toBe(false);
  });
  it("missing PE is a stop while socket is powered", () => {
    const { wires, settings } = preset("house");
    const noPe = wires.filter((x) => x.a !== "src-pe" && x.b !== "sock-pe");
    const r = solveLab(noPe, settings);
    expect(Math.abs(r.house.socketVolts)).toBeGreaterThan(50);
    expect(r.events.some((e) => e.kind === "stop" && e.message.includes("PE is not connected"))).toBe(true);
  });
  it("breaker tripped opens the socket circuit", () => {
    const { wires, settings } = preset("house");
    const r = solveLab(wires, { ...settings, breakerTripped: true });
    expect(Math.abs(r.house.socketVolts)).toBeLessThan(50);
    expect(r.house.socketAmps).toBeLessThan(0.05);
    expect(r.house.lampLit).toBe(false);
    expect(r.house.breakerAmps).toBe(0);
  });
  it("RCD tripped opens L and N to the socket", () => {
    const { wires, settings } = preset("house");
    const r = solveLab(wires, { ...settings, rcdTripped: true });
    expect(Math.abs(r.house.socketVolts)).toBeLessThan(50);
    expect(r.house.socketAmps).toBeLessThan(0.05);
    expect(r.house.lampLit).toBe(false);
  });
  it("earth fault at a powered socket raises the RCD trip stop", () => {
    const { wires, settings } = preset("house");
    const r = solveLab(wires, { ...settings, earthFault: true });
    expect(r.events.some((e) => e.kind === "stop" && e.message.includes("earth fault") && e.message.includes("RCD"))).toBe(true);
  });
  it("reversed socket L/N reads negative and stops", () => {
    const wires = [
      w("src-l", "brk-in"), w("brk-out", "rcd-l-in"), w("rcd-l-out", "sock-n"),
      w("src-n", "rcd-n-in"), w("rcd-n-out", "sock-l"), w("src-pe", "sock-pe"),
    ];
    const r = solveLab(wires, DEFAULT_LAB);
    expect(r.house.socketVolts).toBeLessThan(-200);
    expect(r.events.some((e) => e.message.includes("L/N reversed"))).toBe(true);
  });
  it("heavy socket load overloads the 16 A practice breaker", () => {
    const { wires, settings } = preset("house");
    const r = solveLab(wires, { ...settings, houseLoadW: 4000 });
    expect(r.house.breakerAmps).toBeGreaterThan(16);
    expect(r.events.some((e) => e.message.includes("Breaker overload"))).toBe(true);
  });
});

describe("motor starter lab", () => {
  it("start+stop control circuit pulls contactor in and motor runs", () => {
    const { wires, settings } = preset("motor");
    const r = solveLab(wires, { ...settings, startPressed: true });
    expect(r.motor.coilVolts).toBeGreaterThan(9);
    expect(r.motor.contactorClosed).toBe(true);
    expect(r.motor.running).toBe(true);
    expect(r.motor.motorAmps).toBeGreaterThan(3);
    expect(r.motor.motorAmps).toBeLessThan(8);
  });
  it("seal-in aux holds the latch after start is released; removing it drops the contactor", () => {
    const { wires, settings } = preset("motor");
    const latched = solveLab(wires, { ...settings, startPressed: false, contactorHeld: true });
    expect(latched.motor.contactorClosed).toBe(true);
    expect(latched.motor.running).toBe(true);
    const noAux = wires.filter((w) => ![w.a, w.b].includes("aux-a") && ![w.a, w.b].includes("aux-b"));
    const dropped = solveLab(noAux, { ...settings, startPressed: false, contactorHeld: true });
    expect(Math.abs(dropped.motor.coilVolts)).toBeLessThan(1);
    expect(dropped.motor.contactorClosed).toBe(false);
    expect(dropped.motor.running).toBe(false);
  });
  it("stop pressed drops the coil even with start held", () => {
    const { wires, settings } = preset("motor");
    const r = solveLab(wires, { ...settings, startPressed: true, stopPressed: true });
    expect(Math.abs(r.motor.coilVolts)).toBeLessThan(1);
    expect(r.motor.contactorClosed).toBe(false);
    expect(r.motor.running).toBe(false);
  });
  it("overload tripped stops the motor while control still pulls in", () => {
    const { wires, settings } = preset("motor");
    const r = solveLab(wires, { ...settings, startPressed: true, overloadTripped: true });
    expect(r.motor.contactorClosed).toBe(true);
    expect(r.motor.running).toBe(false);
    expect(r.motor.motorAmps).toBeLessThan(0.05);
  });
  it("motor load past practice FLA raises the overload trip stop", () => {
    const { wires, settings } = preset("motor");
    const r = solveLab(wires, { ...settings, startPressed: true, motorLoadPct: 160 });
    expect(r.motor.motorAmps).toBeGreaterThan(8);
    expect(r.events.some((e) => e.message.includes("Motor overload"))).toBe(true);
  });
  it("service-fault preset: battery live, inverter dead through blown fuse", () => {
    const { wires, settings } = preset("service-fault");
    const r = solveLab(wires, settings);
    expect(r.volts["b1+"]).toBeGreaterThan(12);
    expect(r.inverterOn).toBe(false);
    const repaired = solveLab(wires, { ...settings, fuseBlown: false });
    expect(repaired.inverterOn).toBe(true);
  });
});

describe("top-quality audit regressions", () => {
  it("MPPT never creates energy: charge power <= panel max power", () => {
    const { wires, settings } = preset("job3");
    const r = solveLab(wires, { ...settings, controller: "mppt", sun: 0.8 });
    const panelMaxW = 18 * 2.8 * 0.8; // Vmp x Imp x sun, practice label
    const outW = r.volts["b1+"] * Math.max(0, r.battery1Amps) + r.lamp1.watts;
    expect(outW).toBeLessThanOrEqual(panelMaxW + 1);
    expect(r.chargeAmps).toBeGreaterThan(0.5);
  });
  it("inverter 500 W: DC amps flow in the wire and fuse (KCL)", () => {
    const { wires, settings } = preset("job6");
    const r = solveLab(wires, { ...settings, inverterLoadW: 500 });
    expect(r.inverterOn).toBe(true);
    expect(r.inverterDcAmps).toBeGreaterThan(40);
    expect(r.fuseAmps).toBeGreaterThan(40);
    expect(Math.abs(r.battery1Amps)).toBeGreaterThan(40);
  });
  it("pump flow respects 40% wire-to-water cap and thin cable starves it", () => {
    const { wires, settings } = preset("pump");
    const good = solveLab(wires, settings);
    const hydraulicW = (9810 * (good.pump.flowLMin / 60000) * settings.headM);
    expect(hydraulicW).toBeLessThanOrEqual(0.41 * good.pump.volts * good.pump.amps + 0.1);
    const thin = solveLab(wires, { ...settings, pumpCableOhm: 4 });
    expect(thin.pump.flowLMin).toBeLessThan(good.pump.flowLMin * 0.5);
  });
  it("house socket reads about 230 V loaded", () => {
    const { wires, settings } = preset("house");
    const r = solveLab(wires, settings);
    expect(r.house.socketVolts).toBeGreaterThan(224);
    expect(r.house.socketVolts).toBeLessThan(232);
  });
  it("series batteries into 12 V lamp is an overvoltage stop", () => {
    const wires = [w("b1+", "b2-"), w("b2+", "l1+"), w("l1-", "b1-")];
    const r = solveLab(wires, { ...DEFAULT_LAB });
    expect(r.events.some((e) => e.kind === "stop" && e.message.includes("overvoltage"))).toBe(true);
  });
});
