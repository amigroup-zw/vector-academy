// engine/pv.ts
// Photovoltaic device model for Vector's Solar PV programme.
//
// MODEL (single-diode, per IEC 60904-5 style formulation)
//
//   I = Iph - I0 * (exp((V + I*Rs) / (n * Ns * Vt)) - 1) - (V + I*Rs) / Rsh
//
// with Vt = k*T/q (thermal voltage), Ns = cell count in series, n = ideality factor.
//
// CALIBRATION
//   I0 and Rs are DERIVED from the datasheet so the model reproduces the
//   datasheet exactly at STC:
//     I0   = Isc_stc / (exp(Voc_stc / (n*Ns*Vt(25))) - 1)
//     Rs   = (Vmp_stc - V_ideal(Imp_stc)) / Imp_stc
//   Rsh is an ASSUMPTION (datasheet rarely published for budget modules).
//
// TEMPERATURE
//   Iph(T) = Isc_stc * (G/1000) * (1 + alphaIsc/100 * (T - 25))
//   Voc(T) = Voc_stc * (1 + betaVoc/100  * (T - 25))
//   I0(T)  = Isc(T) / (exp(Voc(T) / (n*Ns*Vt(T))) - 1)
//   => the model reproduces datasheet Isc(T) and Voc(T) behaviour.
//
// ASSUMPTIONS (explicit, not hidden)
//   - Single-diode lumped model; no optical/thermal/lateral effects.
//   - Uniform cell temperature across the module (no hotspot modelling).
//   - Rs constant with temperature (real Rs rises slightly with T).
//   - Non-uniform partial shading is modelled per module with an optional
//     bypass-diode behaviour; intra-string current sharing is NOT modelled.
//   - No AC, no inverter dynamics, no MPPT control loop (max-power point is
//     found numerically from the I-V curve, not by simulating a tracker).
//
// OPERATING LIMITS
//   G in [1, 1600] W/m², T in [-40, 120] °C, Rs >= 0, Rsh in (0, 1e6] Ω.
//   Outside these ranges results are clamped/rejected rather than extrapolated.
//
// See docs/VIRTUAL_LAB_ARCHITECTURE.md and docs/ENGINE_MODEL.md.

export const PV_STC_IRRADIANCE = 1000; // W/m²
export const PV_STC_TEMPERATURE = 25; // °C
const BOLTZMANN = 1.380649e-23; // J/K
const CHARGE = 1.602176634e-19; // C

export interface PvModuleParams {
  id: string;
  label: string;
  cellCount: number;
  iscStc: number; // A, at STC
  vocStc: number; // V, at STC
  vmpStc: number; // V, at STC
  impStc: number; // A, at STC
  ideality: number; // n
  rsh: number; // Ω (assumption)
  alphaIsc: number; // %/°C
  betaVoc: number; // %/°C
  noctC: number; // °C (nominal operating cell temperature)
}

export interface PvModuleCalibration {
  params: PvModuleParams;
  i0Stc: number; // A
  rs: number; // Ω
  pmpStc: number; // W
}

export interface PvOperatingPoint {
  voltage: number; // V
  current: number; // A
  power: number; // W
}

export interface PvCurvePoint {
  voltage: number;
  current: number;
  power: number;
}

export interface PvStringConfig {
  /** Modules in series per string. */
  series: number;
  /** Parallel strings. */
  parallel: number;
}

export interface PvStringResult {
  point: PvOperatingPoint;
  voc: number;
  isc: number;
  /** Per-module shading fraction (0 = fully lit, 1 = fully shaded). */
  shading: number[];
  bypassActive: boolean[];
}

export function thermalVoltage(tempC: number): number {
  return (BOLTZMANN * (tempC + 273.15)) / CHARGE;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

// Raw single-diode evaluation used by both the model and the calibration.
function rawCurrentAtVoltage(
  iph: number,
  i0: number,
  rs: number,
  rsh: number,
  nNsVt: number,
  voltage: number,
): number {
  let current = iph;
  for (let i = 0; i < 80; i++) {
    const vTerm = voltage + current * rs;
    const expTerm = Math.exp(clamp(vTerm / nNsVt, -700, 700));
    const next = iph - i0 * (expTerm - 1) - vTerm / rsh;
    if (!Number.isFinite(next)) return 0;
    if (Math.abs(next - current) < 1e-12) {
      current = next;
      break;
    }
    current = next;
  }
  return Math.max(0, Math.min(iph, current));
}

function rawVoltageAtCurrent(
  iph: number,
  i0: number,
  rs: number,
  rsh: number,
  nNsVt: number,
  current: number,
): number {
  let voltage = 0;
  for (let i = 0; i < 80; i++) {
    const arg = (iph - current + voltage / rsh) / i0;
    const next = nNsVt * Math.log(Math.max(arg, 1e-12) + 1) - current * rs;
    if (!Number.isFinite(next)) return 0;
    if (Math.abs(next - voltage) < 1e-10) {
      voltage = next;
      break;
    }
    voltage = next;
  }
  return Math.max(0, voltage);
}

/**
 * Calibrate I0 and Rs so the model reproduces the datasheet exactly at STC:
 *   V(I = 0)    = Voc_stc
 *   V(I = Imp)  = Vmp_stc
 * Rsh remains an explicit assumption.
 */
export function calibrateModule(params: PvModuleParams): PvModuleCalibration {
  const vt = thermalVoltage(PV_STC_TEMPERATURE);
  const nNsVt = params.ideality * params.cellCount * vt;
  const iph = params.iscStc;
  const rsh = params.rsh;

  // Inner: find Rs that matches Vmp at Imp for a given I0.
  const solveRs = (i0: number): number => {
    let lo = 0;
    let hi = 50;
    const err = (rs: number) => rawVoltageAtCurrent(iph, i0, rs, rsh, nNsVt, params.impStc) - params.vmpStc;
    if (err(lo) < 0) return lo; // already below target at Rs = 0
    for (let i = 0; i < 80; i++) {
      const mid = (lo + hi) / 2;
      if (err(mid) > 0) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  };

  // Outer: find I0 that reproduces Voc at I = 0 (Voc rises as I0 falls).
  let logI0Low = Math.log(1e-12);
  let logI0High = Math.log(Math.max(1e-3, iph * 1e-2));
  for (let i = 0; i < 80; i++) {
    const mid = (logI0Low + logI0High) / 2;
    const i0 = Math.exp(mid);
    const v = rawVoltageAtCurrent(iph, i0, solveRs(i0), rsh, nNsVt, 0);
    if (v > params.vocStc) logI0Low = mid; else logI0High = mid;
  }
  const i0Stc = Math.exp((logI0Low + logI0High) / 2);
  const rs = solveRs(i0Stc);
  return { params, i0Stc, rs, pmpStc: params.vmpStc * params.impStc };
}

function iphOf(params: PvModuleParams, irradiance: number, tempC: number): number {
  const g = clamp(irradiance, 1, 1600);
  const t = clamp(tempC, -40, 120);
  return params.iscStc * (g / PV_STC_IRRADIANCE) * (1 + (params.alphaIsc / 100) * (t - PV_STC_TEMPERATURE));
}

function vocOf(params: PvModuleParams, tempC: number): number {
  const t = clamp(tempC, -40, 120);
  return params.vocStc * (1 + (params.betaVoc / 100) * (t - PV_STC_TEMPERATURE));
}

/** Model state at a given irradiance and cell temperature. */
export interface PvOperating {
  iph: number;
  i0: number;
  rs: number;
  rsh: number;
  nNsVt: number;
  /** Maximum current the module can deliver (short-circuit current approx). */
  isc: number;
  /** Open-circuit voltage of the module. */
  voc: number;
}

export function operatingPointParams(
  cal: PvModuleCalibration,
  irradiance: number,
  tempC: number,
): PvOperating {
  const p = cal.params;
  const vt = thermalVoltage(tempC);
  const nNsVt = p.ideality * p.cellCount * vt;
  const iph = iphOf(p, irradiance, tempC);
  const voc = vocOf(p, tempC);
  const isc = iph;
  // I0(T) scaled from the calibrated STC value so that the datasheet Voc and
  // Isc behaviour is reproduced exactly at every operating point.
  const vtStc = thermalVoltage(PV_STC_TEMPERATURE);
  const nNsVtStc = p.ideality * p.cellCount * vtStc;
  const vocFactorStc = Math.exp(p.vocStc / nNsVtStc) - 1;
  const vocFactorNow = Math.exp(voc / nNsVt) - 1;
  const i0 = (cal.i0Stc * (isc / p.iscStc) * vocFactorStc) / Math.max(vocFactorNow, 1e-12);
  return { iph, i0, rs: cal.rs, rsh: p.rsh, nNsVt, isc, voc };
}

/** Solve the single-diode equation for current at a given terminal voltage. */
export function currentAtVoltage(op: PvOperating, voltage: number): number {
  return rawCurrentAtVoltage(op.iph, op.i0, op.rs, op.rsh, op.nNsVt, voltage);
}

/** Solve for terminal voltage at a given current (implicit; iterated). */
export function voltageAtCurrent(op: PvOperating, current: number): number {
  return rawVoltageAtCurrent(op.iph, op.i0, op.rs, op.rsh, op.nNsVt, current);
}

/** Build an I-V / P-V sweep by parameterising on current. */
export function sweepCurve(op: PvOperating, points = 120): PvCurvePoint[] {
  const out: PvCurvePoint[] = [];
  const steps = Math.max(10, points);
  for (let i = 0; i <= steps; i++) {
    const current = (op.iph * i) / steps;
    const voltage = voltageAtCurrent(op, current);
    out.push({ voltage, current, power: voltage * current });
  }
  return out;
}

/** Maximum power point found numerically from the I-V curve. */
export function maximumPowerPoint(op: PvOperating): PvOperatingPoint {
  let best: PvOperatingPoint = { voltage: 0, current: 0, power: 0 };
  const steps = 600;
  for (let i = 0; i <= steps; i++) {
    const current = (op.iph * i) / steps;
    const voltage = voltageAtCurrent(op, current);
    const power = voltage * current;
    if (power > best.power) best = { voltage, current, power };
  }
  return best;
}

/** Operating point for a resistive load (M = V/R at the load). */
export function loadOperatingPoint(op: PvOperating, loadOhms: number): PvOperatingPoint {
  const r = Math.max(loadOhms, 1e-6);
  let voltage = op.voc;
  for (let i = 0; i < 80; i++) {
    const current = voltage / r;
    const vNext = voltageAtCurrent(op, current);
    if (!Number.isFinite(vNext)) break;
    if (Math.abs(vNext - voltage) < 1e-9) {
      voltage = vNext;
      break;
    }
    voltage = vNext;
  }
  const current = voltage / r;
  return { voltage, current, power: voltage * current };
}

/**
 * Series/parallel string evaluation with optional per-module shading and
 * bypass-diode behaviour.
 *
 * Without bypass diodes the string current is limited by the weakest module.
 * With bypass diodes a module whose current falls below the bypass threshold
 * is bypassed, and the remaining modules carry the string current.
 */
export function evaluateString(
  cal: PvModuleCalibration,
  config: PvStringConfig,
  irradiance: number,
  tempC: number,
  shading: number[] = [],
  useBypassDiodes = true,
): PvStringResult {
  const series = Math.max(1, Math.round(config.series));
  const parallel = Math.max(1, Math.round(config.parallel));
  const p = cal.params;

  const moduleOps: PvOperating[] = [];
  for (let s = 0; s < series; s++) {
    const shade = clamp(shading[s] ?? 0, 0, 1);
    const g = irradiance * (1 - shade);
    moduleOps.push(operatingPointParams(cal, g, tempC));
  }

  const iscList = moduleOps.map((op) => currentAtVoltage(op, 0));
  // Without bypass diodes the string current cannot exceed the weakest module.
  // With bypass diodes, modules that cannot sustain the current are bypassed
  // and contribute no voltage to the string.
  const iMax = useBypassDiodes ? Math.max(...iscList) : Math.min(...iscList);

  let bestVoltage = 0;
  let bestCurrent = 0;
  let bestPower = 0;
  let bestBypass: boolean[] = moduleOps.map(() => false);

  const steps = 400;
  for (let i = 0; i <= steps; i++) {
    const current = (iMax * i) / steps;
    let voltageSum = 0;
    const bypass: boolean[] = [];
    for (let m = 0; m < moduleOps.length; m++) {
      const v = voltageAtCurrent(moduleOps[m], current);
      const isBypassed = useBypassDiodes && v <= 0;
      bypass.push(isBypassed);
      if (!isBypassed) voltageSum += Math.max(0, v);
    }
    const power = voltageSum * current;
    if (power > bestPower) {
      bestPower = power;
      bestVoltage = voltageSum;
      bestCurrent = current;
      bestBypass = bypass;
    }
  }

  const isc = Math.max(...iscList) * parallel;
  return {
    point: {
      voltage: bestVoltage,
      current: bestCurrent * parallel,
      power: bestPower * parallel,
    },
    voc: moduleOps.reduce((sum, op) => sum + op.voc, 0),
    isc,
    shading: moduleOps.map((_, i) => clamp(shading[i] ?? 0, 0, 1)),
    bypassActive: bestBypass,
  };
}

/** Inverter DC input window check for a string. */
export interface PvInverterWindow {
  maxDcVoltage: number;
  minMppVoltage: number;
  maxDcCurrent: number;
}

export interface PvInverterCheck {
  ok: boolean;
  reasons: string[];
}

export function checkInverterWindow(
  result: PvStringResult,
  window: PvInverterWindow,
): PvInverterCheck {
  const reasons: string[] = [];
  if (result.voc > window.maxDcVoltage) {
    reasons.push(`String Voc ${result.voc.toFixed(1)} V exceeds inverter maximum ${window.maxDcVoltage} V.`);
  }
  if (result.point.voltage < window.minMppVoltage) {
    reasons.push(`String Vmp ${result.point.voltage.toFixed(1)} V is below inverter minimum MPPT ${window.minMppVoltage} V.`);
  }
  if (result.point.current > window.maxDcCurrent) {
    reasons.push(`String current ${result.point.current.toFixed(1)} A exceeds inverter maximum ${window.maxDcCurrent} A.`);
  }
  return { ok: reasons.length === 0, reasons };
}

/** Illustrative module used in Vector's Solar PV programme (not a manufacturer datasheet). */
export const ILLUSTRATIVE_PV_MODULE: PvModuleParams = {
  id: "pv-mod-illustrative",
  label: "Illustrative 300 W module (values are illustrative, not manufacturer data)",
  cellCount: 60,
  iscStc: 9.5,
  vocStc: 41.0,
  vmpStc: 34.0,
  impStc: 9.0,
  ideality: 1.2,
  rsh: 250,
  alphaIsc: 0.05,
  betaVoc: -0.29,
  noctC: 45,
};

/** Cell temperature estimate for a mounted module (NOCT model). */
export function estimateCellTemperature(
  ambientC: number,
  irradiance: number,
  noctC: number,
  windSpeedMs = 1.0,
): number {
  const g = clamp(irradiance, 0, 1600);
  const windFactor = 1 / Math.max(0.5, windSpeedMs);
  return ambientC + (noctC - 20) * (g / 800) * windFactor * 0.5 + (g / 800) * 12;
}
