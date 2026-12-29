// No-kit simulator core: a practice-rig electrical model for learners who
// have a phone but no equipment.
//
// Honesty rules (same discipline as the job packs):
// - Every value here is a labelled PRACTICE assumption, aligned to the
//   job-pack labels (P-01, C-01, B-01, L1/L2, F1) where the packs state
//   them. Nothing here is a manufacturer rating, a Zimbabwe regulation,
//   a price, or a solar-resource figure.
// - Completing the simulator means "ready for supervised practice".
//   It never proves hands-on competence and it never unlocks or claims
//   an assessor rig pass. Progress is stored under its own key, apart
//   from job-pack progress.
// - Unsafe actions stop the bench with a reason. The simulator refuses
//   to reward a dangerous shortcut with a working circuit.
//
// Electrical model (traced, not scripted):
// - Battery B-01: sealed lead-acid practice bank, 12 V nominal, 60 Ah
//   practice capacity. Rested voltage follows a state-of-charge table
//   (practice assumption); terminal voltage sags under load through an
//   internal resistance, and rises while charging.
// - Panel P-01: pack label Voc 24.0 V, Vmp 18.0 V, Imp 2.8 A, Isc 3.0 A
//   (~50 W). Short-circuit and maximum-power current scale with the sun
//   control; Voc falls only slightly in weak light, which is the lesson.
// - Controller C-01: PWM pulls the panel near battery voltage (charge
//   current about panel current); MPPT converts panel power down
//   (charge current about panel watts / battery volts, less a labelled
//   conversion loss). Bulk / absorption / float stages are simplified
//   and labelled as such.
// - Lamps L1/L2: 6 W at 12 V each (pack label), hot resistance from
//   R = V^2 / P. Cable: 1.5 mm2 at 0.0121 ohm/m (pack figure), so an
//   8 m one-way route drops real volts under load.
// - Multimeter: DC volts in parallel, current only in series (a current
//   range across a battery is a near-short through the meter shunt),
//   resistance/continuity only on an isolated, unpowered part.

export const SIMULATOR_CLAIM =
  "Simulator complete means ready for supervised practice on a real rig. It is not hands-on competence, not an installer qualification, and not a licence. Roof work, grid connection and house wiring are outside this course.";

export const PRACTICE_ASSUMPTIONS: readonly string[] = [
  "B-01 is a 12 V sealed lead-acid practice battery, 60 Ah practice capacity. Rested-voltage bands are practice values; the battery manual decides on real kit.",
  "P-01 label (from Job 3): Voc 24.0 V, Vmp 18.0 V, Imp 2.8 A, Isc 3.0 A, about 50 W. Sun control is a practice light level, not Zimbabwe solar data.",
  "L1 and L2 are 6 W at 12 V lamps (Job 2). Cable is 1.5 mm² at 0.0121 Ω/m (Job 2 figure). Lamp-branch fuse F1 is 3 A (Job 2).",
  "Charge stages, absorption/float voltages and conversion loss are simplified practice values. The controller manual decides on real kit.",
  "Meter behaviour is simplified: continuity beeps below about 30 Ω on this practice meter; resistance and continuity are only valid on isolated, unpowered parts.",
];

export const RIG = {
  batteryNominalV: 12,
  batteryCapacityAh: 60,
  batteryInternalOhm: 0.02,
  panelVocV: 24.0,
  panelVmpV: 18.0,
  panelImpA: 2.8,
  panelIscA: 3.0,
  lampWatts: 6,
  lampRatedV: 12,
  cableOhmPerM: 0.0121,
  lampRouteOneWayM: 8,
  lampFuseA: 3,
  controllerMaxPvV: 30,
  controllerRatedA: 20,
  absorptionV: 14.4,
  floatV: 13.6,
  lowVoltageDisconnectV: 11.1,
  mpptEfficiency: 0.95,
  continuityBeepOhm: 30,
  meterCurrentShuntOhm: 0.15,
} as const;

/** Lamp hot resistance from its label: R = V^2 / P = 144 / 6 = 24 ohm. */
export const LAMP_OHM = (RIG.lampRatedV * RIG.lampRatedV) / RIG.lampWatts;

/** Loop resistance of the 8 m one-way lamp route (out and back). */
export const LAMP_LOOP_OHM = 2 * RIG.lampRouteOneWayM * RIG.cableOhmPerM;

// Rested voltage vs state of charge for the sealed lead-acid practice
// battery. Practice table, interpolated linearly between points.
const SOC_TABLE: ReadonlyArray<readonly [number, number]> = [
  [0, 11.36],
  [10, 11.51],
  [20, 11.66],
  [30, 11.81],
  [40, 11.96],
  [50, 12.1],
  [60, 12.24],
  [70, 12.37],
  [80, 12.5],
  [90, 12.62],
  [100, 12.73],
];

export function restedVoltage(socPct: number): number {
  const soc = clamp(socPct, 0, 100);
  for (let i = 1; i < SOC_TABLE.length; i++) {
    const [s1, v1] = SOC_TABLE[i - 1];
    const [s2, v2] = SOC_TABLE[i];
    if (soc <= s2) return v1 + ((v2 - v1) * (soc - s1)) / (s2 - s1);
  }
  return SOC_TABLE[SOC_TABLE.length - 1][1];
}

export function socFromRestedVoltage(volts: number): number {
  if (volts <= SOC_TABLE[0][1]) return 0;
  for (let i = 1; i < SOC_TABLE.length; i++) {
    const [s1, v1] = SOC_TABLE[i - 1];
    const [s2, v2] = SOC_TABLE[i];
    if (volts <= v2) return s1 + ((s2 - s1) * (volts - v1)) / (v2 - v1);
  }
  return 100;
}

export type SocBand = "charged" | "part-charged" | "low" | "flat-stop";

export function socBand(restedV: number): SocBand {
  if (restedV >= 12.55) return "charged";
  if (restedV >= 12.2) return "part-charged";
  if (restedV >= 11.9) return "low";
  return "flat-stop";
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Panel behaviour at a practice light level, 0 (covered/night) to 1. */
export interface PanelState {
  sun: number;
  vocV: number;
  iscA: number;
  impA: number;
  pmpW: number;
}

export function panelState(sun: number): PanelState {
  const s = clamp(sun, 0, 1);
  // Voc falls only slightly in weak light; current falls with light.
  // That difference is why a healthy-looking Voc proves almost nothing
  // about charging power.
  const vocV = s === 0 ? 0 : RIG.panelVocV * (0.78 + 0.22 * Math.pow(s, 0.25));
  const iscA = RIG.panelIscA * s;
  const impA = RIG.panelImpA * s;
  return { sun: s, vocV, iscA, impA, pmpW: RIG.panelVmpV * impA };
}

export type ControllerType = "pwm" | "mppt";
export type ChargeStage = "bulk" | "absorption" | "float" | "no-charge";

export interface ChargeResult {
  stage: ChargeStage;
  chargeA: number;
  batteryTerminalV: number;
  panelOperatingV: number;
  note: string;
}

/**
 * Charge current into B-01 from P-01 through C-01.
 * PWM: panel pulled near battery voltage, current about panel current.
 * MPPT: panel held near Vmp, power converted down to battery voltage.
 * Absorption/float taper is a labelled simplification.
 */
export function chargeResult(
  type: ControllerType,
  sun: number,
  socPct: number,
): ChargeResult {
  const panel = panelState(sun);
  const rested = restedVoltage(socPct);
  if (sun <= 0.01 || panel.impA < 0.02) {
    return {
      stage: "no-charge",
      chargeA: 0,
      batteryTerminalV: rested,
      panelOperatingV: panel.vocV,
      note: "No useful light: P-01 cannot charge. Voc alone is not charging.",
    };
  }
  const bulkA =
    type === "pwm"
      ? panel.impA
      : (panel.pmpW * RIG.mpptEfficiency) / Math.max(rested, 11);
  let stage: ChargeStage = "bulk";
  let chargeA = Math.min(bulkA, RIG.controllerRatedA);
  let terminalV = rested + chargeA * RIG.batteryInternalOhm + 0.35;
  if (socPct >= 95) {
    stage = "float";
    terminalV = RIG.floatV;
    chargeA = Math.min(chargeA, 0.4);
  } else if (socPct >= 80) {
    stage = "absorption";
    terminalV = RIG.absorptionV;
    // Current tapers as the battery fills: 80% -> full bulk, 95% -> 15%.
    const taper = 1 - ((socPct - 80) / 15) * 0.85;
    chargeA = chargeA * taper;
  }
  if (terminalV > RIG.absorptionV && stage === "bulk") {
    terminalV = RIG.absorptionV;
  }
  return {
    stage,
    chargeA: round2(chargeA),
    batteryTerminalV: round2(terminalV),
    panelOperatingV: round2(type === "pwm" ? terminalV + 0.4 : RIG.panelVmpV),
    note:
      type === "pwm"
        ? "PWM pulls P-01 near battery voltage, so charge current is about panel current. The spare panel voltage is not converted."
        : "MPPT holds P-01 near Vmp and converts power down, so charge current can exceed panel current. Losses are included as a practice value.",
  };
}

/** State of charge after charging/discharging for a simulated time. */
export function socAfter(socPct: number, amps: number, minutes: number): number {
  const ah = (amps * minutes) / 60;
  return clamp(socPct + (ah / RIG.batteryCapacityAh) * 100, 0, 100);
}

export interface LampCircuit {
  currentA: number;
  lampV: number;
  lampW: number;
  cableDropV: number;
  batteryTerminalV: number;
  brightnessPct: number;
}

/**
 * One lamp on the 8 m route. Series loop: battery internal resistance,
 * cable loop, any extra fault resistance, lamp. Everything is Ohm's law.
 */
export function lampCircuit(
  socPct: number,
  options: { extraOhm?: number; lamps?: number } = {},
): LampCircuit {
  const lamps = options.lamps ?? 1;
  const rested = restedVoltage(socPct);
  const lampParallelOhm = LAMP_OHM / lamps;
  const totalOhm =
    RIG.batteryInternalOhm + LAMP_LOOP_OHM + (options.extraOhm ?? 0) + lampParallelOhm;
  const currentA = rested / totalOhm;
  const lampV = currentA * lampParallelOhm;
  const lampW = (lampV * lampV) / LAMP_OHM;
  return {
    currentA: round2(currentA),
    lampV: round2(lampV),
    lampW: round2(lampW),
    cableDropV: round2(currentA * LAMP_LOOP_OHM),
    batteryTerminalV: round2(rested - currentA * RIG.batteryInternalOhm),
    brightnessPct: Math.round(clamp((lampW / RIG.lampWatts) * 100, 0, 120)),
  };
}

// ---------------------------------------------------------------------
// Multimeter
// ---------------------------------------------------------------------

export type MeterMode = "off" | "volts" | "amps" | "ohms" | "continuity";

export interface MeterReading {
  display: string;
  value: number | null;
  unit: string;
  beep: boolean;
  stop: string | null;
  explanation: string;
}

/**
 * Voltage between two points. Red probe potential minus black probe
 * potential, so reversed probes read negative — the meter is telling
 * the truth about polarity.
 */
export function meterVolts(redV: number, blackV: number): MeterReading {
  const v = round2(redV - blackV);
  return {
    display: `${v.toFixed(2)} V`,
    value: v,
    unit: "V DC",
    beep: false,
    stop: null,
    explanation:
      v < -0.05
        ? "Negative reading: the red probe is on the lower potential. Polarity is reversed from what you assumed — stop and identify the terminals before connecting anything."
        : Math.abs(v) < 0.05
          ? "Near zero: both probes are at about the same potential. That proves no voltage difference here — it does not prove the whole system is dead."
          : "Voltage is measured in parallel, across the two points. This reading is the difference between your probes, nothing more.",
  };
}

/**
 * Resistance / continuity. Only valid isolated and unpowered. On a live
 * part the meter's own test voltage fights the circuit: reading is
 * meaningless and the meter can be damaged. The bench stops.
 */
export function meterOhms(
  ohms: number | null,
  liveVolts: number,
  mode: "ohms" | "continuity",
): MeterReading {
  if (Math.abs(liveVolts) > 0.5) {
    return {
      display: "STOP",
      value: null,
      unit: mode === "ohms" ? "Ω" : "continuity",
      beep: false,
      stop: `STOP — ${mode === "ohms" ? "resistance" : "continuity"} on a live part (${round2(Math.abs(liveVolts))} V present). Isolate it and prove it dead with DC volts first. The reading would be meaningless and the meter can be damaged.`,
      explanation: "Resistance ranges inject their own test voltage. They are for isolated, unpowered parts only.",
    };
  }
  if (ohms === null || !Number.isFinite(ohms)) {
    return {
      display: "OL",
      value: null,
      unit: "Ω",
      beep: false,
      stop: null,
      explanation: "OL means open circuit / over limit: no complete path between the probes. Check the part, its terminals, and that you are really across it.",
    };
  }
  const beep = ohms < RIG.continuityBeepOhm;
  return {
    display: mode === "continuity" ? (beep ? "BEEP" : "no beep") : `${round2(ohms)} Ω`,
    value: round2(ohms),
    unit: "Ω",
    beep,
    stop: null,
    explanation: beep
      ? `Continuity path of about ${round2(ohms)} Ω. A beep proves a path exists — it does not prove the path can carry load current. A corroded joint can beep and still drop volts under load.`
      : `About ${round2(ohms)} Ω between the probes — too high for a healthy conductor path on this rig. Look for corrosion, a loose terminal, or the wrong test points.`,
  };
}

/**
 * Current range. In series it measures load current. Across a battery
 * it is a near-short: current is limited only by battery internal
 * resistance and the meter shunt, so the meter fuse blows. Stop.
 */
export function meterAmpsAcrossBattery(socPct: number): MeterReading {
  const v = restedVoltage(socPct);
  const faultA = v / (RIG.batteryInternalOhm + RIG.meterCurrentShuntOhm);
  return {
    display: "STOP",
    value: null,
    unit: "A DC",
    beep: false,
    stop: `STOP — current range across B-01 is a near-short. About ${Math.round(faultA)} A would try to flow through the meter (limited only by battery and meter resistance). The meter fuse blows; on real kit this can burn leads and hands. Current is measured in series with a load, never across a battery.`,
    explanation: "The amps socket is a low-resistance shunt. Across a voltage source it behaves like a piece of wire.",
  };
}

export function meterAmpsInSeries(loadA: number): MeterReading {
  return {
    display: `${round2(loadA).toFixed(2)} A`,
    value: round2(loadA),
    unit: "A DC",
    beep: false,
    stop: null,
    explanation:
      "Current measured in series: the meter is part of the circuit and the load current flows through it. Break the circuit, insert the meter, then re-energise.",
  };
}

/** Short-circuit current of B-01 through a stated fault resistance. */
export function batteryShortAmps(socPct: number, faultOhm: number): number {
  return round2(restedVoltage(socPct) / (RIG.batteryInternalOhm + faultOhm));
}

export function fuseBlows(currentA: number, fuseA: number): boolean {
  return currentA > fuseA;
}

// ---------------------------------------------------------------------
// Benches, theory gates and fault scenarios
// ---------------------------------------------------------------------

export type BenchId = "meter-battery" | "dc-lighting" | "panel-controller" | "fault-find";

export interface TheoryQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  why: string;
}

export interface Bench {
  id: BenchId;
  jobLabel: string;
  title: string;
  outcome: string;
  theory: TheoryQuestion[];
  safetyGate: string;
}

export const BENCHES: Bench[] = [
  {
    id: "meter-battery",
    jobLabel: "Job 1 · No kit",
    title: "Multimeter and battery checks",
    outcome: "Probe B-01 correctly, read rested and loaded voltage, and say what each reading proves — and what it does not.",
    theory: [
      {
        id: "mb-t1",
        question: "You want B-01 voltage. Meter on DC volts, probes where?",
        options: [
          "Red on B-01 +, black on B-01 − (in parallel)",
          "Break the cable and put the meter in series",
          "Red lead in the amps socket, across the battery",
        ],
        correctIndex: 0,
        why: "Voltage is a difference between two points, measured in parallel. Series is for current. The amps socket across a battery is a near-short.",
      },
      {
        id: "mb-t2",
        question: "B-01 rested reads 12.37 V. What does that prove?",
        options: [
          "The battery is fully charged and healthy",
          "About 70% charged on the practice table — capacity and health are not proven",
          "Nothing at all",
        ],
        correctIndex: 1,
        why: "Rested voltage estimates state of charge. It does not prove capacity, cranking/load health, or that the battery will hold up under load.",
      },
      {
        id: "mb-t3",
        question: "Before a resistance or continuity test, the part must be…",
        options: [
          "Switched on so the meter can see it work",
          "Isolated and proved dead with DC volts first",
          "Connected to the battery so readings are realistic",
        ],
        correctIndex: 1,
        why: "Resistance ranges inject their own test voltage. On a live part the reading is meaningless and the meter can be damaged.",
      },
    ],
    safetyGate: "I will check the meter mode and lead sockets before probing, and stop on any unexpected reading.",
  },
  {
    id: "dc-lighting",
    jobLabel: "Job 2 · No kit",
    title: "Wire DC lighting",
    outcome: "Build the L1 circuit on the practice board: fuse in the positive near B-01, switch, lamp, return — then prove it unpowered before energising.",
    theory: [
      {
        id: "dc-t1",
        question: "L1 is 6 W at 12 V. About how much current does it draw?",
        options: ["0.05 A", "0.5 A", "5 A"],
        correctIndex: 1,
        why: "I = P / V = 6 / 12 = 0.5 A. That is why a 3 A branch fuse protects the cable without nuisance blowing.",
      },
      {
        id: "dc-t2",
        question: "Where does fuse F1 belong?",
        options: [
          "In the negative return, anywhere",
          "In the positive lead, close to B-01",
          "Fuses are optional on 12 V",
        ],
        correctIndex: 1,
        why: "The fuse protects the cable from battery short-circuit energy. It sits in the positive lead close to the battery so almost no cable is unprotected.",
      },
      {
        id: "dc-t3",
        question: "The lamp is dim but the battery reads well. First suspicion?",
        options: [
          "Voltage is being lost on the way — cable, terminals or a bad joint under load",
          "The battery voltage reading must be wrong",
          "Fit a bigger fuse",
        ],
        correctIndex: 0,
        why: "Compare volts at B-01 and at the lamp under load. The difference is being dropped in the path. A bigger fuse fixes nothing and removes protection.",
      },
    ],
    safetyGate: "I will prove the circuit unpowered and check polarity before energising, and never bypass or upsize the fuse.",
  },
  {
    id: "panel-controller",
    jobLabel: "Job 3 · No kit",
    title: "Panel, controller and battery",
    outcome: "Match P-01 to C-01, connect R-01 in the safe order, and prove charging as sun and state of charge change.",
    theory: [
      {
        id: "pc-t1",
        question: "P-01 label: Voc 24.0 V, Vmp 18.0 V. Which voltage must C-01 withstand?",
        options: ["18.0 V — the working voltage", "24.0 V — open-circuit, and more when cold", "12 V — the battery voltage"],
        correctIndex: 1,
        why: "With nothing connected the panel sits at Voc, and cold bright light raises it further. C-01's maximum PV voltage must clear corrected Voc with margin.",
      },
      {
        id: "pc-t2",
        question: "Safe connection order on this practice rig?",
        options: [
          "Panel first, then battery, then load",
          "Battery to C-01 first, then panel, then load",
          "Load first so you can see it work",
        ],
        correctIndex: 1,
        why: "C-01 needs the battery connected first so it knows the system voltage (practice-rig rule; the manual decides on real kit). Disconnect in reverse: panel first.",
      },
      {
        id: "pc-t3",
        question: "Weak light: P-01 still shows about 20 V open-circuit. Charging power?",
        options: [
          "Almost full — voltage is healthy",
          "Small — current falls with light even though Voc stays up",
          "Zero until Voc reaches 24 V",
        ],
        correctIndex: 1,
        why: "Panel current scales with light; Voc barely moves. A good-looking Voc in weak light proves almost nothing about charging.",
      },
    ],
    safetyGate: "I will cover P-01 while wiring, check polarity at every terminal, and stop if Voc could exceed C-01's limit.",
  },
  {
    id: "fault-find",
    jobLabel: "Job 7 core · No kit",
    title: "Fault-find a dead system",
    outcome: "Mrs Ncube's light is dead or dim. Half-split the chain with the meter, prove the cause with readings, repair, and retest under load.",
    theory: [
      {
        id: "ff-t1",
        question: "First move on a dead system?",
        options: [
          "Replace parts until it works",
          "Interview, look, then measure — battery first, then half-split the chain",
          "Fit a bigger fuse and try again",
        ],
        correctIndex: 1,
        why: "Symptoms are not causes. Measure at the source, then split the chain in half with each reading until the fault is cornered.",
      },
      {
        id: "ff-t2",
        question: "A joint beeps on continuity but the lamp is dim. Possible?",
        options: [
          "No — a beep proves the joint is good",
          "Yes — a corroded joint can pass the meter's tiny test current and still drop volts under load",
          "Only if the battery is flat",
        ],
        correctIndex: 1,
        why: "Continuity proves a path exists. Only voltage-drop testing under load proves the path can carry current.",
      },
      {
        id: "ff-t3",
        question: "You found and repaired the fault. Job done?",
        options: [
          "Yes, if the lamp lights",
          "Retest under load, record readings, and explain the cause — then hand over",
          "Yes, and remove the fuse so it cannot blow again",
        ],
        correctIndex: 1,
        why: "Prove the repair under load and leave evidence. Removing protection is never a repair.",
      },
    ],
    safetyGate: "I will isolate before resistance tests, prove dead first, and never bypass protection to make a symptom disappear.",
  },
];

export function benchById(id: string): Bench | undefined {
  return BENCHES.find((b) => b.id === id);
}

export type FaultId =
  | "blown-fuse"
  | "corroded-terminal"
  | "flat-battery"
  | "open-return"
  | "reversed-panel"
  | "shaded-panel";

export interface FaultScenario {
  id: FaultId;
  symptom: string;
  cause: string;
  repair: string;
  /** Test points whose readings discriminate this fault. */
  evidencePoints: string[];
  socPct: number;
  sun: number;
}

export const FAULTS: FaultScenario[] = [
  {
    id: "blown-fuse",
    symptom: "L1 is completely dead. It worked yesterday.",
    cause: "Lamp-branch fuse F1 is blown (open circuit)",
    repair: "Find why it blew, then replace F1 with the same 3 A rating",
    evidencePoints: ["fuse-load-side", "battery"],
    socPct: 75,
    sun: 0.8,
  },
  {
    id: "corroded-terminal",
    symptom: "L1 glows dim and gets worse in the evening.",
    cause: "Corroded terminal dropping volts under load",
    repair: "Isolate, clean/replace the terminal, retest voltage drop under load",
    evidencePoints: ["lamp", "battery"],
    socPct: 75,
    sun: 0.8,
  },
  {
    id: "flat-battery",
    symptom: "L1 is dead and C-01 shows a low-battery warning.",
    cause: "B-01 is flat — low-voltage disconnect has cut the load",
    repair: "Charge B-01, find why it went flat, do not bypass the disconnect",
    evidencePoints: ["battery"],
    socPct: 12,
    sun: 0.15,
  },
  {
    id: "open-return",
    symptom: "L1 is dead. F1 looks fine.",
    cause: "Open circuit in the negative return lead",
    repair: "Isolate, repair the return connection, prove continuity then retest under load",
    evidencePoints: ["lamp", "fuse-load-side"],
    socPct: 75,
    sun: 0.8,
  },
  {
    id: "reversed-panel",
    symptom: "L1 works, but B-01 never charges in good sun.",
    cause: "P-01 polarity reversed at C-01 PV terminals",
    repair: "Cover P-01, correct PV polarity, prove charging current",
    evidencePoints: ["panel", "controller-battery"],
    socPct: 55,
    sun: 0.9,
  },
  {
    id: "shaded-panel",
    symptom: "Charging is weak at midday and B-01 slowly goes down.",
    cause: "P-01 is shaded/dirty — current collapsed while Voc looks healthy",
    repair: "Clear the shade/clean P-01, prove charge current recovery",
    evidencePoints: ["panel", "controller-battery"],
    socPct: 55,
    sun: 0.18,
  },
];

export function faultById(id: string): FaultScenario | undefined {
  return FAULTS.find((f) => f.id === id);
}

/**
 * Node potentials (volts vs battery negative) for the fault-find rig:
 * P-01 -> C-01 -> B-01 -> F1 -> switch -> L1 -> return.
 * Computed from the same model as the benches, per seeded fault.
 */
export interface RigNodes {
  batteryV: number;
  fuseLoadSideV: number;
  lampV: number;
  lampCurrentA: number;
  lampLit: boolean;
  panelVocV: number;
  panelPolarityOk: boolean;
  chargeA: number;
  controllerBatteryV: number;
}

export function faultRigNodes(fault: FaultScenario): RigNodes {
  const rested = restedVoltage(fault.socPct);
  const panel = panelState(fault.sun);
  const charge = chargeResult("pwm", fault.sun, fault.socPct);
  const base: RigNodes = {
    batteryV: round2(rested),
    fuseLoadSideV: round2(rested),
    lampV: 0,
    lampCurrentA: 0,
    lampLit: false,
    panelVocV: round2(panel.vocV),
    panelPolarityOk: true,
    chargeA: charge.chargeA,
    controllerBatteryV: charge.batteryTerminalV,
  };
  switch (fault.id) {
    case "blown-fuse":
      // Battery healthy, nothing past the fuse, lamp dead.
      return { ...base, fuseLoadSideV: 0, lampV: 0 };
    case "open-return":
      // Positive side live all the way to the lamp, but no return path:
      // lamp terminal floats up to battery volts, no current.
      return { ...base, fuseLoadSideV: round2(rested), lampV: round2(rested) };
    case "corroded-terminal": {
      const c = lampCircuit(fault.socPct, { extraOhm: 6 });
      return {
        ...base,
        batteryV: c.batteryTerminalV,
        fuseLoadSideV: round2(c.batteryTerminalV - c.currentA * 6),
        lampV: c.lampV,
        lampCurrentA: c.currentA,
        lampLit: c.brightnessPct > 5,
      };
    }
    case "flat-battery": {
      const c = lampCircuit(fault.socPct);
      const lvd = rested < RIG.lowVoltageDisconnectV + 0.9;
      return {
        ...base,
        fuseLoadSideV: lvd ? 0 : c.batteryTerminalV,
        lampV: lvd ? 0 : c.lampV,
        lampCurrentA: lvd ? 0 : c.currentA,
        lampLit: !lvd && c.brightnessPct > 5,
        chargeA: charge.chargeA,
      };
    }
    case "reversed-panel": {
      const c = lampCircuit(fault.socPct);
      return {
        ...base,
        batteryV: c.batteryTerminalV,
        fuseLoadSideV: c.batteryTerminalV,
        lampV: c.lampV,
        lampCurrentA: c.currentA,
        lampLit: true,
        panelPolarityOk: false,
        chargeA: 0,
        controllerBatteryV: round2(rested),
      };
    }
    case "shaded-panel": {
      const c = lampCircuit(fault.socPct);
      return {
        ...base,
        batteryV: c.batteryTerminalV,
        fuseLoadSideV: c.batteryTerminalV,
        lampV: c.lampV,
        lampCurrentA: c.currentA,
        lampLit: true,
        chargeA: charge.chargeA,
      };
    }
  }
}

// ---------------------------------------------------------------------
// Progress — stored apart from job-pack progress, on purpose.
// ---------------------------------------------------------------------

export const SIMULATOR_PROGRESS_KEY = "vector-simulator-progress-v1";

export interface BenchProgress {
  theoryPassed: boolean;
  safetyConfirmed: boolean;
  completed: boolean;
  stops: number;
  attempts: number;
  completedAt: string | null;
}

export interface SimulatorProgress {
  version: 1;
  benches: Record<string, BenchProgress>;
  faultsSolved: string[];
}

export function emptySimulatorProgress(): SimulatorProgress {
  return { version: 1, benches: {}, faultsSolved: [] };
}

export function parseSimulatorProgress(raw: string | null): SimulatorProgress {
  if (!raw) return emptySimulatorProgress();
  try {
    const parsed = JSON.parse(raw) as Partial<SimulatorProgress>;
    if (parsed.version !== 1 || typeof parsed.benches !== "object" || !parsed.benches) {
      return emptySimulatorProgress();
    }
    return {
      version: 1,
      benches: parsed.benches as Record<string, BenchProgress>,
      faultsSolved: Array.isArray(parsed.faultsSolved)
        ? parsed.faultsSolved.filter((x): x is string => typeof x === "string")
        : [],
    };
  } catch {
    return emptySimulatorProgress();
  }
}

export function loadSimulatorProgress(): SimulatorProgress {
  try {
    return parseSimulatorProgress(window.localStorage.getItem(SIMULATOR_PROGRESS_KEY));
  } catch {
    return emptySimulatorProgress();
  }
}

export function saveSimulatorProgress(progress: SimulatorProgress): boolean {
  try {
    window.localStorage.setItem(SIMULATOR_PROGRESS_KEY, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}

export function benchProgress(progress: SimulatorProgress, id: BenchId): BenchProgress {
  return (
    progress.benches[id] ?? {
      theoryPassed: false,
      safetyConfirmed: false,
      completed: false,
      stops: 0,
      attempts: 0,
      completedAt: null,
    }
  );
}

export function simulatorSummary(progress: SimulatorProgress): {
  completedBenches: number;
  totalBenches: number;
  readyForSupervisedPractice: boolean;
} {
  const completedBenches = BENCHES.filter((b) => benchProgress(progress, b.id).completed).length;
  return {
    completedBenches,
    totalBenches: BENCHES.length,
    readyForSupervisedPractice: completedBenches === BENCHES.length,
  };
}
