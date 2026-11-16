// engine/pvDesign.ts
// Transparent engineering calculations for the Solar PV programme.
//
// Every function here is a documented model, not a lookup table. The formula,
// the units and the assumptions are stated in the doc comment, and the
// interactive design studio (src/views/labPvDesign.ts) exposes the same inputs
// to the learner so that changing an input changes the computed result.
//
// DESIGN PHILOSOPHY
//   These are sizing checks, not a substitute for a full design. Each returns
//   the governing number plus the intermediate values needed to explain it, so
//   a learner can show their working and an instructor can audit it.
//
// References for the relationships (not for any numeric limit):
//   - IEC 62548, Photovoltaic (PV) arrays - Design requirements.
//   - IEC 60364-7-712, Solar photovoltaic (PV) power supply systems.
//   - IEC 60364-5-52, Selection and erection of wiring systems (voltage drop).
//   - Messenger & Abtahi, Photovoltaic Systems Engineering, 4th ed.
//   - Häberlin, Photovoltaics: System Design and Practice.
// Numeric limits (e.g. a 3 % DC voltage-drop target) are engineering practice,
// not a quoted clause, and are labelled as such.

export interface EnergyDemandInput {
  /** Daily energy demand at the load, Wh/day. */
  dailyWh: number;
  /** Average daily peak sun hours on the array plane, h/day. */
  peakSunHours: number;
  /** Overall DC-to-AC system performance ratio, 0-1. */
  performanceRatio: number;
}

export interface ArraySizingResult {
  /** Required DC array rating at STC, W. */
  arrayW: number;
  /** Energy the array must generate before losses, Wh/day. */
  grossDcWh: number;
  /** Energy delivered after losses, Wh/day. */
  deliveredWh: number;
  /** Specific yield implied by the design, kWh/kWp/day. */
  specificYield: number;
}

/**
 * Array sizing from a daily energy demand.
 *
 *   E_dc,gross = E_load / PR
 *   P_array    = E_dc,gross / PSH
 *
 * PR bundles temperature, soiling, mismatch, cable, inverter and availability
 * losses. It is an assumption and must be stated; a value near 1.0 is not a
 * conservative design.
 */
export function sizeArray(input: EnergyDemandInput): ArraySizingResult {
  const pr = clamp(input.performanceRatio, 0.3, 1);
  const psh = Math.max(input.peakSunHours, 0.1);
  const grossDcWh = input.dailyWh / pr;
  const arrayW = grossDcWh / psh;
  return {
    arrayW,
    grossDcWh,
    deliveredWh: arrayW * psh * pr,
    specificYield: (arrayW * psh * pr) / 1000 / Math.max(arrayW / 1000, 1e-9),
  };
}

export interface BatterySizingInput {
  /** Daily energy demand at the load, Wh/day. */
  dailyWh: number;
  /** Days of autonomy required without solar input. */
  autonomyDays: number;
  /** Nominal battery bank voltage, V. */
  bankVoltage: number;
  /** Usable depth of discharge, 0-1 (e.g. 0.5 for 50 %). */
  depthOfDischarge: number;
  /** Round-trip / path efficiency from battery to load, 0-1. */
  pathEfficiency: number;
  /** Low-temperature capacity derating, 0-1 (1 = no derating). */
  temperatureDerating: number;
}

export interface BatterySizingResult {
  /** Required nominal capacity, Ah. */
  capacityAh: number;
  /** Required stored energy, Wh. */
  storedWh: number;
  /** Series cells/modules for the bank voltage. */
  seriesCount: number;
  /** Parallel strings (rounded up). */
  parallelCount: number;
  /** Installed capacity after rounding, Ah. */
  installedAh: number;
}

/**
 * Battery bank sizing.
 *
 *   E_stored = (E_load × autonomy) / (DOD × η_path × f_temp)
 *   C_Ah     = E_stored / V_bank
 *
 * The result is rounded UP to whole series/parallel elements; the returned
 * installed capacity is what the selected configuration actually provides,
 * which is normally larger than the minimum.
 */
export function sizeBattery(input: BatterySizingInput, moduleAh = 100): BatterySizingResult {
  const dod = clamp(input.depthOfDischarge, 0.05, 1);
  const eff = clamp(input.pathEfficiency, 0.3, 1);
  const temp = clamp(input.temperatureDerating, 0.3, 1);
  const storedWh = (input.dailyWh * Math.max(input.autonomyDays, 0)) / (dod * eff * temp);
  const capacityAh = storedWh / Math.max(input.bankVoltage, 1);
  const seriesCount = Math.max(1, Math.round(input.bankVoltage / 12));
  const parallelCount = Math.max(1, Math.ceil(capacityAh / Math.max(moduleAh, 1)));
  return {
    capacityAh,
    storedWh,
    seriesCount,
    parallelCount,
    installedAh: parallelCount * moduleAh,
  };
}

export interface StringWindowInput {
  /** Module Voc at STC, V. */
  vocStc: number;
  /** Module Vmp at STC, V. */
  vmpStc: number;
  /** Voc temperature coefficient, %/°C (negative). */
  betaVoc: number;
  /** Minimum expected cell temperature, °C. */
  minCellC: number;
  /** Maximum expected cell temperature, °C. */
  maxCellC: number;
  /** Inverter maximum DC input voltage, V. */
  maxDcVoltage: number;
  /** Inverter minimum MPPT voltage, V. */
  minMppVoltage: number;
}

export interface StringWindowResult {
  /** Cold-temperature module Voc, V. */
  vocColdModule: number;
  /** Hot-temperature module Vmp, V. */
  vmpHotModule: number;
  /** Maximum modules in series from the voltage limit. */
  maxModules: number;
  /** Minimum modules in series to stay inside the MPPT window. */
  minModules: number;
  /** Whether at least one valid series count exists. */
  feasible: boolean;
}

/**
 * String length window.
 *
 *   Voc,module(cold) = Voc,STC × (1 + β/100 × (T_min − 25))
 *   Vmp,module(hot)  = Vmp,STC × (1 + β/100 × (T_max − 25))
 *   N_max = floor(V_dc,max / Voc,module(cold))
 *   N_min = ceil(V_mppt,min / Vmp,module(hot))
 *
 * Both module voltages use the Voc coefficient as a teaching simplification;
 * a real design uses the module's Vmp coefficient where the manufacturer
 * publishes one. Manufacturing tolerance and voltage rise across the string
 * are not included here and must be added by the designer.
 */
export function stringWindow(input: StringWindowInput): StringWindowResult {
  const vocColdModule = input.vocStc * (1 + (input.betaVoc / 100) * (input.minCellC - 25));
  const vmpHotModule = input.vmpStc * (1 + (input.betaVoc / 100) * (input.maxCellC - 25));
  const maxModules = Math.floor(input.maxDcVoltage / Math.max(vocColdModule, 1e-9));
  const minModules = Math.ceil(input.minMppVoltage / Math.max(vmpHotModule, 1e-9));
  return {
    vocColdModule,
    vmpHotModule,
    maxModules,
    minModules,
    feasible: maxModules >= minModules,
  };
}

export interface VoltageDropInput {
  /** One-way cable length, m. */
  lengthM: number;
  /** Conductor current, A. */
  currentA: number;
  /** Conductor cross-sectional area, mm². */
  areaMm2: number;
  /** Conductor resistivity at operating temperature, Ω·mm²/m (copper ≈ 0.0225 at 70 °C). */
  resistivity: number;
  /** System nominal voltage, V. */
  systemVoltage: number;
}

export interface VoltageDropResult {
  /** Voltage drop, V. */
  dropV: number;
  /** Voltage drop as a percentage of nominal voltage, %. */
  dropPercent: number;
  /** Power lost in the cable, W. */
  lossW: number;
  /** Resistance of the go-and-return path, Ω. */
  loopResistance: number;
}

/**
 * Two-wire DC voltage drop.
 *
 *   R_loop = 2 × ρ × L / A
 *   ΔV     = I × R_loop
 *   ΔV%    = 100 × ΔV / V_system
 *
 * The factor 2 accounts for the outgoing and return conductors. For a
 * three-phase AC circuit the corresponding expression uses √3 and the line
 * current; that is deliberately a separate calculation because substituting
 * the wrong factor is a common design error.
 */
export function voltageDrop(input: VoltageDropInput): VoltageDropResult {
  const loopResistance = (2 * input.resistivity * input.lengthM) / Math.max(input.areaMm2, 1e-9);
  const dropV = input.currentA * loopResistance;
  return {
    dropV,
    dropPercent: (100 * dropV) / Math.max(input.systemVoltage, 1e-9),
    lossW: input.currentA * input.currentA * loopResistance,
    loopResistance,
  };
}

export interface ChargeControllerInput {
  /** Array short-circuit current at STC, A. */
  arrayIsc: number;
  /** Number of parallel strings. */
  parallelStrings: number;
  /** Controller safety factor (e.g. 1.25). */
  safetyFactor: number;
  /** Controller nominal current rating, A. */
  controllerRating: number;
}

export interface ChargeControllerResult {
  /** Design current including the safety factor, A. */
  designCurrentA: number;
  /** Whether the selected controller is adequate. */
  adequate: boolean;
}

/**
 * Charge-controller current check.
 *
 *   I_design = 1.25 × Isc,array × N_parallel
 *
 * The 1.25 factor is an engineering margin for irradiance enhancement and
 * manufacturer tolerances, not a quoted standard clause. A controller must
 * also be rated for the array's maximum voltage and the battery chemistry.
 */
export function chargeControllerCurrent(input: ChargeControllerInput): ChargeControllerResult {
  const designCurrentA = input.safetyFactor * input.arrayIsc * Math.max(input.parallelStrings, 1);
  return { designCurrentA, adequate: designCurrentA <= input.controllerRating };
}

export interface PumpingInput {
  /** Static lift, m. */
  headM: number;
  /** Required daily water volume, m³/day. */
  volumeM3: number;
  /** Pump system efficiency (motor + pump + controller), 0-1. */
  efficiency: number;
  /** Daily peak sun hours, h/day. */
  peakSunHours: number;
  /** Water density, kg/m³ (≈1000). */
  density?: number;
  /** Gravitational acceleration, m/s² (≈9.81). */
  gravity?: number;
}

export interface PumpingResult {
  /** Hydraulic energy required, Wh/day. */
  hydraulicWh: number;
  /** Array energy input required, Wh/day. */
  arrayWh: number;
  /** Array power required, W. */
  arrayW: number;
  /** Flow rate averaged over the pumping period, m³/h. */
  flowM3h: number;
}

/**
 * Solar pumping energy requirement.
 *
 *   E_hydraulic = ρ g h V / 3.6e6   [kWh/day, V in m³]
 *   E_array     = E_hydraulic / η
 *   P_array     = E_array / PSH
 *
 * Friction head and drawdown are additional to the static lift and must be
 * included by the designer; this function takes the total head as an input.
 */
export function sizePumping(input: PumpingInput): PumpingResult {
  const density = input.density ?? 1000;
  const gravity = input.gravity ?? 9.81;
  const hydraulicKWh = (density * gravity * input.headM * input.volumeM3) / 3.6e6;
  const arrayWh = (hydraulicKWh * 1000) / clamp(input.efficiency, 0.05, 1);
  return {
    hydraulicWh: hydraulicKWh * 1000,
    arrayWh,
    arrayW: arrayWh / Math.max(input.peakSunHours, 0.1),
    flowM3h: input.volumeM3 / Math.max(input.peakSunHours, 0.1),
  };
}

export interface InverterSizingInput {
  /** Array DC rating at STC, W. */
  arrayW: number;
  /** Inverter AC continuous rating, W. */
  inverterW: number;
  /** Expected simultaneous AC load, W. */
  loadW: number;
  /** Largest motor starting surge, W. */
  surgeW?: number;
}

export interface InverterSizingResult {
  /** DC/AC ratio (array STC rating divided by inverter AC rating). */
  dcAcRatio: number;
  /** Whether the inverter covers the continuous load. */
  coversLoad: boolean;
  /** Whether the inverter covers the stated surge. */
  coversSurge: boolean;
}

/**
 * Inverter sizing check.
 *
 *   DC/AC ratio = P_array(STC) / P_inverter(AC)
 *
 * A ratio above 1 is normal for grid-tied systems (it improves utilisation of
 * the inverter and accepts some clipping). For a battery-based system the
 * inverter must also cover the continuous load and the motor starting surge.
 * These are different constraints and must be checked separately.
 */
export function checkInverter(input: InverterSizingInput): InverterSizingResult {
  return {
    dcAcRatio: input.arrayW / Math.max(input.inverterW, 1),
    coversLoad: input.inverterW >= input.loadW,
    coversSurge: input.surgeW === undefined ? true : input.inverterW >= input.surgeW,
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
