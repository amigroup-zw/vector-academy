// Free-connect lab core: learner places real wires terminal-to-terminal
// and the circuit behaves from those connections — nothing is scripted
// per task. Nodal solver (damped Newton, numeric Jacobian) over
// practice elements. All values are labelled practice assumptions
// aligned to job-pack labels; see rig.ts honesty rules.

import { RIG, LAMP_OHM, clamp, panelState, restedVoltage, round2, type ControllerType } from "./rig";

export type TerminalId =
  | "p1+" | "p1-" | "p2+" | "p2-"
  | "cpv+" | "cpv-" | "cb+" | "cb-" | "cl+" | "cl-"
  | "b1+" | "b1-" | "b2+" | "b2-"
  | "f1a" | "f1b" | "s1a" | "s1b"
  | "l1+" | "l1-" | "l2+" | "l2-"
  | "i+" | "i-";

export const TERMINALS: TerminalId[] = [
  "p1+", "p1-", "p2+", "p2-", "cpv+", "cpv-", "cb+", "cb-", "cl+", "cl-",
  "b1+", "b1-", "b2+", "b2-", "f1a", "f1b", "s1a", "s1b",
  "l1+", "l1-", "l2+", "l2-", "i+", "i-",
];

export const TERMINAL_LABELS: Record<TerminalId, string> = {
  "p1+": "P-01 +", "p1-": "P-01 −", "p2+": "P-02 +", "p2-": "P-02 −",
  "cpv+": "C-01 PV+", "cpv-": "C-01 PV−", "cb+": "C-01 B+", "cb-": "C-01 B−",
  "cl+": "C-01 L+", "cl-": "C-01 L−",
  "b1+": "B-01 +", "b1-": "B-01 −", "b2+": "B-02 +", "b2-": "B-02 −",
  f1a: "F1 a", f1b: "F1 b", s1a: "S1 a", s1b: "S1 b",
  "l1+": "L1 +", "l1-": "L1 −", "l2+": "L2 +", "l2-": "L2 −",
  "i+": "I-01 DC+", "i-": "I-01 DC−",
};

export type WireColour = "red" | "black" | "blue" | "yellow";
export interface LabWire { id: string; a: TerminalId; b: TerminalId; colour: WireColour }

export interface LabSettings {
  sun: number; // 0..1 practice light
  soc1: number; soc2: number;
  controller: ControllerType;
  fuseRatingA: number; // 0 = no fuse fitted (open holder)
  fuseBlown: boolean;
  switchClosed: boolean;
  panelCovered: boolean;
  inverterLoadW: number; // AC watts, isolated load only
  corrodedOhm: number; // seeded fault: extra resistance in F1 path
  shaded: boolean; // seeded fault: sun effectively 0.15
}

export const DEFAULT_LAB: LabSettings = {
  sun: 0.8, soc1: 70, soc2: 70, controller: "pwm",
  fuseRatingA: 3, fuseBlown: false, switchClosed: false,
  panelCovered: false, inverterLoadW: 0, corrodedOhm: 0, shaded: false,
};

export interface LabEvent { kind: "stop" | "warn" | "info"; message: string }

export interface LabResult {
  volts: Record<TerminalId, number>; // vs B-01 − reference net (0 if floating ref absent)
  wireAmps: Record<string, number>;
  fuseAmps: number;
  lamp1: { volts: number; amps: number; watts: number; lit: boolean; brightnessPct: number };
  lamp2: { volts: number; amps: number; watts: number; lit: boolean; brightnessPct: number };
  panel1Amps: number; panel2Amps: number;
  battery1Amps: number; // + charging, − discharging
  battery2Amps: number;
  chargeAmps: number;
  inverterDcAmps: number; inverterOn: boolean;
  events: LabEvent[];
  shortCircuit: boolean;
}

const WIRE_OHM = 0.004; // short practice lead incl. terminal resistance
const REF: TerminalId = "b1-";

// Element current leaving node a toward b as f(Va, Vb); injections handled
// as elements to a virtual source node is avoided by Thevenin conductance
// plus constant injection terms in the residual builder below.
interface Element {
  a: TerminalId; b: TerminalId;
  current: (va: number, vb: number) => number; // a -> b
}

function panelElement(plus: TerminalId, minus: TerminalId, sun: number): Element {
  const p = panelState(sun);
  return {
    a: plus, b: minus,
    current: (va, vb) => {
      const v = va - vb;
      if (sun <= 0.01) return v > 0 ? v / 5000 : v / 50; // dark: near open, slight load
      // I delivered = Isc*(1-(V/Voc)^10); element current a->b is negative of delivered
      const delivered = v <= 0 ? p.iscA + Math.min(2, -v * 0.5) : p.iscA * (1 - Math.pow(Math.min(v / p.vocV, 1.6), 10));
      return -delivered;
    },
  };
}

function batteryElement(plus: TerminalId, minus: TerminalId, soc: number): Element {
  const v0 = restedVoltage(soc);
  return { a: plus, b: minus, current: (va, vb) => ((va - vb) - v0) / RIG.batteryInternalOhm };
}

function resistor(a: TerminalId, b: TerminalId, ohm: number): Element {
  return { a, b, current: (va, vb) => (va - vb) / ohm };
}

function lampElement(plus: TerminalId, minus: TerminalId): Element {
  // LED practice lamp: conducts forward through hot resistance, open reversed.
  return {
    a: plus, b: minus,
    current: (va, vb) => {
      const v = va - vb;
      return v > 0.3 ? (v - 0.3) / LAMP_OHM : v / 100000;
    },
  };
}

export function solveLab(wires: LabWire[], s: LabSettings): LabResult { return solveLabInternal(wires, s, false); }
function solveLabInternal(wires: LabWire[], s: LabSettings, controllerOpen: boolean): LabResult {
  const sun = s.panelCovered ? 0 : s.shaded ? Math.min(s.sun, 0.15) : s.sun;
  const elements: Element[] = [];
  const wireElements = new Map<string, Element>();
  for (const w of wires) {
    const e = resistor(w.a, w.b, WIRE_OHM);
    elements.push(e); wireElements.set(w.id, e);
  }
  const panel1 = panelElement("p1+", "p1-", sun);
  const panel2 = panelElement("p2+", "p2-", sun);
  const batt1 = batteryElement("b1+", "b1-", s.soc1);
  const batt2 = batteryElement("b2+", "b2-", s.soc2);
  elements.push(panel1, panel2, batt1, batt2);
  const lamp1El = lampElement("l1+", "l1-");
  const lamp2El = lampElement("l2+", "l2-");
  elements.push(lamp1El, lamp2El);
  // Fuse holder F1 (+ seeded corrosion in its path)
  let fuseEl: Element | null = null;
  if (s.fuseRatingA > 0 && !s.fuseBlown) {
    fuseEl = resistor("f1a", "f1b", 0.002 + s.corrodedOhm);
    elements.push(fuseEl);
  }
  if (s.switchClosed) elements.push(resistor("s1a", "s1b", 0.01));
  // Controller C-01: common negative; PWM switch PV+->B+, MPPT power
  // conversion; load output B+->L+ above LVD; absorption taper by SoC.
  elements.push(resistor("cpv-", "cb-", 0.01));
  elements.push(resistor("cl-", "cb-", 0.01));
  const socAvg = (s.soc1 + s.soc2) / 2;
  const taper = socAvg >= 95 ? 0.08 : socAvg >= 80 ? 1 - ((socAvg - 80) / 15) * 0.85 : 1;
  const ctrlEl: Element = {
    a: "cpv+", b: "cb+",
    current: (va, vb) => {
      // va/vb are absolute (ref b1-); use differentials via closure-free approx:
      // caller passes node volts; PV- and B- nets are tied inside controller,
      // so va-vb is the PV-to-battery headroom.
      const head = va - vb;
      if (vb < 8 || vb > 16.5) return va / 100000; // no sane battery: no charge path
      if (s.controller === "pwm") {
        return head > 0.3 ? Math.min((head - 0.3) * 3, RIG.controllerRatedA) * taper : va / 100000;
      }
      // MPPT: draw panel power, inject converted power at battery side.
      // Modelled as PV-side draw here; battery-side injection added below
      // as a second element whose current depends on PV draw estimate.
      return head > 1 ? Math.min(2.9 * sun * 2, RIG.controllerRatedA) * taper : va / 100000;
    },
  };
  if (!controllerOpen) elements.push(ctrlEl);
  if (s.controller === "mppt") {
    // Battery-side injection: negative current cb+ -> cpv+ means into battery.
    elements.push({
      a: "cb+", b: "cpv+",
      current: (vb, va) => {
        if (vb < 8 || vb > 16.5 || va - vb <= 1) return 0;
        const pvW = Math.max(0, va) * Math.min(2.9 * sun * 2, RIG.controllerRatedA) * taper;
        const chargeA = Math.min((pvW * RIG.mpptEfficiency) / Math.max(vb, 10), RIG.controllerRatedA);
        // subtract the PV draw already counted in ctrlEl to net correctly:
        return -(chargeA - Math.min(2.9 * sun * 2, RIG.controllerRatedA) * taper);
      },
    });
  }
  // Load output with low-voltage disconnect (practice value)
  elements.push({
    a: "cb+", b: "cl+",
    current: (va, vb) => (va > RIG.lowVoltageDisconnectV + 0.6 ? (va - vb) / 0.02 : (va - vb) / 100000),
  });
  // Inverter I-01: constant-power DC load when input in practice window.
  const invEl: Element = {
    a: "i+", b: "i-",
    current: (va, vb) => {
      const v = va - vb;
      if (s.inverterLoadW <= 0) return v / 100000;
      if (v < 10.5 || v > 15.5) return v / 100000; // shut down outside window
      return s.inverterLoadW / (0.85 * Math.max(v, 10.5));
    },
  };
  elements.push(invEl);
  // Weak leakage to reference so floating nets solve to ~0, not singular.
  for (const t of TERMINALS) if (t !== REF) elements.push(resistor(t, REF, 1_000_000));

  const nodes = TERMINALS.filter((t) => t !== REF);
  const idx = new Map(nodes.map((t, i) => [t, i]));
  const n = nodes.length;
  const x = new Array<number>(n).fill(0);
  // Seed battery nets near rested voltage for fast convergence.
  const seed: Partial<Record<TerminalId, number>> = { "b1+": restedVoltage(s.soc1), "b2+": restedVoltage(s.soc2) };
  for (const [t, v] of Object.entries(seed)) x[idx.get(t as TerminalId)!] = v!;
  const voltsOf = (t: TerminalId, xx: number[]) => (t === REF ? 0 : xx[idx.get(t)!]);
  const residual = (xx: number[]): number[] => {
    const r = new Array<number>(n).fill(0);
    for (const e of elements) {
      const i = e.current(voltsOf(e.a, xx), voltsOf(e.b, xx));
      if (e.a !== REF) r[idx.get(e.a)!] += i;
      if (e.b !== REF) r[idx.get(e.b)!] -= i;
    }
    return r;
  };
  for (let iter = 0; iter < 60; iter++) {
    const r = residual(x);
    const norm = Math.max(...r.map(Math.abs));
    if (norm < 1e-7) break;
    // Numeric Jacobian
    const J: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0));
    for (let j = 0; j < n; j++) {
      const h = 1e-6;
      const xp = [...x]; xp[j] += h;
      const rp = residual(xp);
      for (let i = 0; i < n; i++) J[i][j] = (rp[i] - r[i]) / h;
    }
    // Gaussian elimination J dx = -r
    const A = J.map((row, i) => [...row, -r[i]]);
    for (let col = 0; col < n; col++) {
      let piv = col;
      for (let row = col + 1; row < n; row++) if (Math.abs(A[row][col]) > Math.abs(A[piv][col])) piv = row;
      [A[col], A[piv]] = [A[piv], A[col]];
      const d = A[col][col] || 1e-12;
      for (let row = 0; row < n; row++) {
        if (row === col) continue;
        const f = A[row][col] / d;
        for (let k = col; k <= n; k++) A[row][k] -= f * A[col][k];
      }
    }
    let step = 1;
    for (let i = 0; i < n; i++) {
      const dx = A[i][n] / (A[i][i] || 1e-12);
      if (Math.abs(dx) > 8) step = Math.min(step, 8 / Math.abs(dx));
    }
    for (let i = 0; i < n; i++) x[i] += step * (A[i][n] / (A[i][i] || 1e-12));
    for (let i = 0; i < n; i++) x[i] = clamp(x[i], -60, 80);
  }

  const volts = {} as Record<TerminalId, number>;
  for (const t of TERMINALS) volts[t] = round2(voltsOf(t, x));
  const elAmps = (e: Element) => e.current(voltsOf(e.a, x), voltsOf(e.b, x));
  const wireAmps: Record<string, number> = {};
  for (const w of wires) wireAmps[w.id] = round2(elAmps(wireElements.get(w.id)!));
  const lamp = (el: Element, plus: TerminalId, minus: TerminalId) => {
    const v = voltsOf(plus, x) - voltsOf(minus, x);
    const a = Math.max(0, elAmps(el));
    const w = Math.max(0, v * a);
    return { volts: round2(v), amps: round2(a), watts: round2(w), lit: w > 0.3, brightnessPct: Math.round(clamp((w / RIG.lampWatts) * 100, 0, 120)) };
  };
  const fuseAmps = fuseEl ? Math.abs(elAmps(fuseEl)) : 0;
  const batt1A = elAmps(batt1); // + = into battery element = charging
  const batt2A = elAmps(batt2);
  const events: LabEvent[] = [];
  const pvV = voltsOf("cpv+", x) - voltsOf("cpv-", x);
  const cbV = voltsOf("cb+", x) - voltsOf("cb-", x);
  const pvWired = wires.some((w) => [w.a, w.b].includes("cpv+") || [w.a, w.b].includes("cpv-"));
  const battWired = wires.some((w) => [w.a, w.b].includes("cb+") || [w.a, w.b].includes("cb-"));
  const pvVoc = pvWired && !controllerOpen
    ? (() => { const o = solveLabInternal(wires, s, true); return o.volts["cpv+"] - o.volts["cpv-"]; })()
    : pvV;
  if (pvWired && pvVoc > RIG.controllerMaxPvV + 0.5) {
    events.push({ kind: "stop", message: `STOP — PV open-circuit voltage at C-01 is about ${round2(pvVoc)} V, above its ${RIG.controllerMaxPvV} V practice limit. Series Voc adds up, and cold bright light raises it further. Cover the panels, disconnect PV first, and re-match before reconnecting.` });
  }
  if (battWired && cbV < -1) {
    events.push({ kind: "stop", message: `STOP — B-01 polarity reversed at C-01 (${round2(cbV)} V). Reverse polarity can destroy a controller instantly. Disconnect and identify + and − with the meter.` });
  }
  if (pvWired && pvV < -1) {
    events.push({ kind: "warn", message: `P-01 polarity reversed at C-01 (${round2(pvV)} V): no charging. Cover the panel, isolate, correct polarity, then prove charge current.` });
  }
  const maxWireA = Math.max(0, ...Object.values(wireAmps).map(Math.abs));
  const shortCircuit = maxWireA > 40 || Math.abs(batt1A) > 60 || Math.abs(batt2A) > 60;
  if (s.fuseRatingA > 0 && !s.fuseBlown && fuseAmps > s.fuseRatingA) {
    events.push({ kind: "stop", message: `F1 blew: about ${round2(fuseAmps)} A through a ${s.fuseRatingA} A fuse. That is the fuse doing its job. Find the fault first, then replace with the same rating — never bigger.` });
  } else if (shortCircuit) {
    events.push({ kind: "stop", message: `STOP — short circuit: about ${Math.round(Math.max(maxWireA, Math.abs(batt1A)))} A is flowing with no fuse interrupting it. On real kit cables heat, insulation melts and batteries can vent. Remove the fault wire and put F1 in the positive lead close to B-01.` });
  }
  if (s.fuseRatingA >= 20 && (lamp(lamp1El, "l1+", "l1-").lit || fuseAmps > 0.1)) {
    events.push({ kind: "warn", message: `F1 is ${s.fuseRatingA} A on a lamp branch that draws about 0.5 A. The cable would burn before that fuse opened. Fit the 3 A practice spec.` });
  }
  const chargeAmps = Math.max(0, round2(batt1A + batt2A > 0 && pvWired ? batt1A + batt2A : 0));
  return {
    volts, wireAmps, fuseAmps: round2(fuseAmps),
    lamp1: lamp(lamp1El, "l1+", "l1-"), lamp2: lamp(lamp2El, "l2+", "l2-"),
    panel1Amps: round2(Math.max(0, -elAmps(panel1))), panel2Amps: round2(Math.max(0, -elAmps(panel2))),
    battery1Amps: round2(batt1A), battery2Amps: round2(batt2A),
    chargeAmps,
    inverterDcAmps: round2(Math.max(0, elAmps(invEl))),
    inverterOn: s.inverterLoadW > 0 && elAmps(invEl) > 0.05,
    events, shortCircuit,
  };
}

/** Resistance between two terminals with sources made safe (panel covered,
 *  batteries treated as removed): for ohms/continuity on isolated parts. */
export function labResistance(wires: LabWire[], s: LabSettings, a: TerminalId, b: TerminalId): number | null {
  // Inject 1 A test current via a stiff source element between a and b by
  // solving with a huge conductance to a 1 V source is complex; instead
  // reuse solver with batteries at 0 SoC is wrong. Do graph resistance:
  // build conductance network of wires + fuse + switch + lamps, solve
  // nodal with a=1V fixed, b=0, current = sum leaving a.
  const edges: Array<[TerminalId, TerminalId, number]> = wires.map((w) => [w.a, w.b, WIRE_OHM]);
  if (s.fuseRatingA > 0 && !s.fuseBlown) edges.push(["f1a", "f1b", 0.01 + s.corrodedOhm]);
  if (s.switchClosed) edges.push(["s1a", "s1b", 0.01]);
  edges.push(["l1+", "l1-", LAMP_OHM], ["l2+", "l2-", LAMP_OHM]);
  const adj = new Map<TerminalId, TerminalId[]>();
  for (const [u, v] of edges) { adj.set(u, [...(adj.get(u) ?? []), v]); adj.set(v, [...(adj.get(v) ?? []), u]); }
  const seen = new Set<TerminalId>([a]); const queue = [a];
  while (queue.length) { const t = queue.pop()!; for (const nb of adj.get(t) ?? []) if (!seen.has(nb)) { seen.add(nb); queue.push(nb); } }
  if (!seen.has(b)) return null;
  const nodes = TERMINALS.filter((t) => t !== a && t !== b && seen.has(t));
  const idx = new Map(nodes.map((t, i) => [t, i]));
  const n = nodes.length;
  const A: number[][] = Array.from({ length: n }, () => new Array<number>(n + 1).fill(0));
  const vOf = (t: TerminalId) => (t === a ? 1 : 0);
  for (const [u, v, ohm] of edges) {
    if (!seen.has(u) || !seen.has(v)) continue;
    const g = 1 / ohm;
    for (const [p, q] of [[u, v], [v, u]] as const) {
      if (p === a || p === b) continue;
      const i = idx.get(p)!;
      A[i][i] += g;
      if (q === a || q === b) A[i][n] -= g * vOf(q);
      else A[i][idx.get(q)!] -= g;
    }
  }
  for (let i = 0; i < n; i++) A[i][i] += 1e-9;
  for (let col = 0; col < n; col++) {
    let piv = col;
    for (let row = col + 1; row < n; row++) if (Math.abs(A[row][col]) > Math.abs(A[piv][col])) piv = row;
    [A[col], A[piv]] = [A[piv], A[col]];
    const d = A[col][col] || 1e-12;
    for (let row = 0; row < n; row++) {
      if (row === col) continue;
      const f = A[row][col] / d;
      for (let k = col; k <= n; k++) A[row][k] -= f * A[col][k];
    }
  }
  const volts = new Map<TerminalId, number>([[a, 1], [b, 0]]);
  nodes.forEach((t, i) => volts.set(t, A[i][n] / (A[i][i] || 1e-12)));
  let amps = 0;
  for (const [u, v, ohm] of edges) {
    if (u === a) amps += (1 - (volts.get(v) ?? 0)) / ohm;
    if (v === a) amps += (1 - (volts.get(u) ?? 0)) / ohm;
  }
  if (amps < 1e-6) return null;
  return round2(1 / amps);
}

export interface LabPreset { id: string; title: string; job: string; wires: Array<[TerminalId, TerminalId, WireColour]>; settings: Partial<LabSettings>; task: string }

export const LAB_PRESETS: LabPreset[] = [
  {
    id: "job2", title: "Job 2 — DC lighting", job: "Guided start, then change it",
    wires: [["b1+", "f1a", "red"], ["f1b", "s1a", "red"], ["s1b", "l1+", "red"], ["l1-", "b1-", "black"]],
    settings: { switchClosed: false, fuseRatingA: 3 },
    task: "Close S1. Measure volts at B-01 and at L1, then current in the red wire. Reverse L1 and see what an LED does. Remove F1 and short L1+ to B-01− — watch what protection was for.",
  },
  {
    id: "job3", title: "Job 3 — Panel, controller, battery", job: "Guided start, then change it",
    wires: [["b1+", "cb+", "red"], ["b1-", "cb-", "black"], ["p1+", "cpv+", "red"], ["p1-", "cpv-", "black"], ["cl+", "s1a", "red"], ["s1b", "l1+", "red"], ["l1-", "cl-", "black"]],
    settings: { sun: 0.8, switchClosed: true },
    task: "Prove charging current. Drop the sun — current collapses, Voc stays. Try MPPT. Wire P-02 in series with P-01 into C-01 and read the stop before you energise.",
  },
  {
    id: "job5", title: "Job 5 — Bigger DC system", job: "Series / parallel sums",
    wires: [["b1+", "b2+", "red"], ["b1-", "b2-", "black"], ["b1+", "f1a", "red"], ["f1b", "l1+", "red"], ["l1-", "b1-", "black"], ["f1b", "l2+", "red"], ["l2-", "b1-", "black"]],
    settings: { fuseRatingA: 3 },
    task: "B-01 and B-02 in parallel: volts stay 12 V class, capacity adds. Now rewire them in series and measure — volts add. Which one does C-01 (12 V practice) accept?",
  },
  {
    id: "job6", title: "Job 6 — Inverter, isolated load", job: "DC current is the lesson",
    wires: [["b1+", "f1a", "red"], ["f1b", "i+", "red"], ["i-", "b1-", "black"]],
    settings: { fuseRatingA: 30, inverterLoadW: 0 },
    task: "Set the isolated AC load to 500 W and read DC amps: about 49 A. That is why inverter cable and fuse are serious. Never grid, never house wiring — isolated load only.",
  },
  {
    id: "fault", title: "Job 7 — Seeded fault", job: "Diagnose by probing",
    wires: [["b1+", "cb+", "red"], ["b1-", "cb-", "black"], ["p1+", "cpv+", "red"], ["p1-", "cpv-", "black"], ["b1+", "f1a", "red"], ["f1b", "s1a", "red"], ["s1b", "l1+", "red"], ["l1-", "b1-", "black"]],
    settings: { switchClosed: true, fuseBlown: true, sun: 0.8 },
    task: "Customer: L1 dead, worked yesterday. Half-split with the meter: B-01, F1 load side, L1. Prove the cause, find why, replace F1 same rating, retest under load.",
  },
];
