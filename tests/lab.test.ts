import { describe, expect, it } from "vitest";
import { DEFAULT_LAB, LAB_PRESETS, labResistance, solveLab, type LabWire } from "../src/simulator/lab";

let seq = 0;
const w = (a: LabWire["a"], b: LabWire["b"]): LabWire => ({ id: `w${seq++}`, a, b, colour: "red" });
const preset = (id: string) => {
  const p = LAB_PRESETS.find((x) => x.id === id)!;
  return { wires: p.wires.map(([a, b, colour]) => ({ id: `w${seq++}`, a, b, colour })), settings: { ...DEFAULT_LAB, ...p.settings } };
};

describe("free-connect lab solver", () => {
  it("learner-wired lamp circuit lights with traced current", () => {
    const { wires, settings } = preset("job2");
    const r = solveLab(wires, { ...settings, switchClosed: true });
    expect(r.lamp1.lit).toBe(true);
    expect(r.lamp1.amps).toBeGreaterThan(0.4);
    expect(r.lamp1.amps).toBeLessThan(0.6);
    expect(r.lamp1.volts).toBeGreaterThan(11.5);
  });
  it("open switch / missing return = dark, no current", () => {
    const { wires, settings } = preset("job2");
    expect(solveLab(wires, settings).lamp1.lit).toBe(false);
    const noReturn = wires.filter((x) => x.a !== "l1-");
    expect(solveLab(noReturn, { ...settings, switchClosed: true }).lamp1.amps).toBeLessThan(0.01);
  });
  it("reversed LED lamp stays dark", () => {
    const wires = [w("b1+", "f1a"), w("f1b", "l1-"), w("l1+", "b1-")];
    const r = solveLab(wires, DEFAULT_LAB);
    expect(r.lamp1.lit).toBe(false);
    expect(r.lamp1.volts).toBeLessThan(0);
  });
  it("short through fuse blows it; unfused short is a stop", () => {
    const fused = solveLab([w("b1+", "f1a"), w("f1b", "b1-")], DEFAULT_LAB);
    expect(fused.fuseAmps).toBeGreaterThan(3);
    expect(fused.events.some((e) => e.message.includes("F1 blew"))).toBe(true);
    const unfused = solveLab([w("b1+", "b1-")], DEFAULT_LAB);
    expect(unfused.shortCircuit).toBe(true);
    expect(unfused.events.some((e) => e.kind === "stop")).toBe(true);
  });
  it("panel-controller-battery charges; weak sun collapses current not Voc", () => {
    const { wires, settings } = preset("job3");
    const good = solveLab(wires, settings);
    expect(good.chargeAmps).toBeGreaterThan(1.5);
    expect(good.lamp1.lit).toBe(true);
    const weak = solveLab(wires, { ...settings, sun: 0.15 });
    expect(weak.chargeAmps).toBeLessThan(good.chargeAmps * 0.4);
    const voc = solveLab([], { ...DEFAULT_LAB, sun: 0.15 });
    expect(voc.volts["p1+"] - voc.volts["p1-"]).toBeGreaterThan(15);
  });
  it("MPPT charges more than PWM from same panel", () => {
    const { wires, settings } = preset("job3");
    const pwm = solveLab(wires, settings).chargeAmps;
    const mppt = solveLab(wires, { ...settings, controller: "mppt" }).chargeAmps;
    expect(mppt).toBeGreaterThan(pwm);
  });
  it("series panels exceed controller Voc limit = stop; parallel adds current", () => {
    const series = [w("b1+", "cb+"), w("b1-", "cb-"), w("p1+", "cpv+"), w("p1-", "p2+"), w("p2-", "cpv-")];
    const r = solveLab(series, DEFAULT_LAB);
    // operating voltage is clamped by controller; Voc stop must fire
    expect(r.events.some((e) => e.message.includes("above its 30 V"))).toBe(true);
    const { wires, settings } = preset("job3");
    const one = solveLab(wires, settings).chargeAmps;
    const par = solveLab([...wires, w("p2+", "cpv+"), w("p2-", "cpv-")], settings).chargeAmps;
    expect(par).toBeGreaterThan(one * 1.5);
  });
  it("reversed battery at controller and reversed panel are caught", () => {
    const revBatt = solveLab([w("b1-", "cb+"), w("b1+", "cb-")], DEFAULT_LAB);
    expect(revBatt.events.some((e) => e.message.includes("reversed at C-01"))).toBe(true);
    const { wires, settings } = preset("job3");
    const revPanel = wires.map((x) => x.a === "p1+" ? { ...x, b: "cpv-" as const } : x.a === "p1-" ? { ...x, b: "cpv+" as const } : x);
    const r = solveLab(revPanel, settings);
    expect(r.chargeAmps).toBeLessThan(0.2);
    expect(r.events.some((e) => e.message.includes("polarity reversed"))).toBe(true);
  });
  it("parallel batteries stay 12 V class; series adds volts", () => {
    const par = solveLab([w("b1+", "b2+"), w("b1-", "b2-")], DEFAULT_LAB);
    expect(par.volts["b1+"]).toBeGreaterThan(12);
    expect(par.volts["b1+"]).toBeLessThan(13);
    const ser = solveLab([w("b1-", "b2+")], DEFAULT_LAB);
    expect(ser.volts["b2-"]).toBeLessThan(-11); // b2- sits ~12 V below b1- reference
    expect(ser.volts["b1+"] - ser.volts["b2-"]).toBeGreaterThan(23);
  });
  it("inverter 500 W isolated load draws about 49 A DC", () => {
    const { wires, settings } = preset("job6");
    const r = solveLab(wires, { ...settings, inverterLoadW: 500 });
    expect(r.inverterOn).toBe(true);
    expect(r.inverterDcAmps).toBeGreaterThan(42);
    expect(r.inverterDcAmps).toBeLessThan(56);
  });
  it("seeded blown fuse: battery live, lamp dead; resistance proves lamp", () => {
    const { wires, settings } = preset("fault");
    const r = solveLab(wires, settings);
    expect(r.volts["b1+"]).toBeGreaterThan(12);
    expect(r.lamp1.lit).toBe(false);
    expect(labResistance([], DEFAULT_LAB, "l1+", "l1-")).toBeCloseTo(24, 0);
    expect(labResistance([], DEFAULT_LAB, "l1+", "b1+")).toBeNull();
  });
  it("corroded path dims lamp and drops volts", () => {
    const { wires, settings } = preset("job2");
    const clean = solveLab(wires, { ...settings, switchClosed: true });
    const dirty = solveLab(wires, { ...settings, switchClosed: true, corrodedOhm: 6 });
    expect(dirty.lamp1.volts).toBeLessThan(clean.lamp1.volts - 1);
    expect(dirty.lamp1.brightnessPct).toBeLessThan(clean.lamp1.brightnessPct);
  });
});
