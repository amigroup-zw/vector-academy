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
  | "i+" | "i-"
  // Solar pumping practice kit: pump controller, pump motor, float switch.
  | "pcpv+" | "pcpv-" | "pco+" | "pco-"
  | "pump+" | "pump-" | "float-a" | "float-b"
  // Isolated practice house board (NOT grid, NOT house wiring): source,
  // breaker, RCD, socket, house lamp.
  | "src-l" | "src-n" | "src-pe" | "brk-in" | "brk-out"
  | "rcd-l-in" | "rcd-n-in" | "rcd-l-out" | "rcd-n-out"
  | "sock-l" | "sock-n" | "sock-pe" | "hlamp-l" | "hlamp-n"
  // Motor starter practice kit: contactor coil + main contact, overload,
  // motor, start (NO) and stop (NC) buttons.
  | "coil-a" | "coil-b" | "cont-in" | "cont-out" | "ovl-in" | "ovl-out"
  | "motor+" | "motor-" | "start-a" | "start-b" | "stop-a" | "stop-b"
  | "aux-a" | "aux-b"; // contactor seal-in auxiliary contact

export const TERMINALS: TerminalId[] = [
  "p1+", "p1-", "p2+", "p2-", "cpv+", "cpv-", "cb+", "cb-", "cl+", "cl-",
  "b1+", "b1-", "b2+", "b2-", "f1a", "f1b", "s1a", "s1b",
  "l1+", "l1-", "l2+", "l2-", "i+", "i-",
  "pcpv+", "pcpv-", "pco+", "pco-", "pump+", "pump-", "float-a", "float-b",
  "src-l", "src-n", "src-pe", "brk-in", "brk-out",
  "rcd-l-in", "rcd-n-in", "rcd-l-out", "rcd-n-out",
  "sock-l", "sock-n", "sock-pe", "hlamp-l", "hlamp-n",
  "coil-a", "coil-b", "cont-in", "cont-out", "ovl-in", "ovl-out",
  "motor+", "motor-", "start-a", "start-b", "stop-a", "stop-b", "aux-a", "aux-b",
];

export const TERMINAL_LABELS: Record<TerminalId, string> = {
  "p1+": "P-01 +", "p1-": "P-01 −", "p2+": "P-02 +", "p2-": "P-02 −",
  "cpv+": "C-01 PV+", "cpv-": "C-01 PV−", "cb+": "C-01 B+", "cb-": "C-01 B−",
  "cl+": "C-01 L+", "cl-": "C-01 L−",
  "b1+": "B-01 +", "b1-": "B-01 −", "b2+": "B-02 +", "b2-": "B-02 −",
  f1a: "F1 a", f1b: "F1 b", s1a: "S1 a", s1b: "S1 b",
  "l1+": "L1 +", "l1-": "L1 −", "l2+": "L2 +", "l2-": "L2 −",
  "i+": "I-01 DC+", "i-": "I-01 DC−",
  "pcpv+": "Pump ctrl PV+", "pcpv-": "Pump ctrl PV−",
  "pco+": "Pump ctrl OUT+", "pco-": "Pump ctrl OUT−",
  "pump+": "Pump +", "pump-": "Pump −", "float-a": "Float a", "float-b": "Float b",
  "src-l": "Practice source L", "src-n": "Practice source N", "src-pe": "Practice source PE",
  "brk-in": "Breaker in", "brk-out": "Breaker out",
  "rcd-l-in": "RCD L in", "rcd-n-in": "RCD N in", "rcd-l-out": "RCD L out", "rcd-n-out": "RCD N out",
  "sock-l": "Socket L", "sock-n": "Socket N", "sock-pe": "Socket PE",
  "hlamp-l": "House lamp L", "hlamp-n": "House lamp N",
  "coil-a": "Coil a", "coil-b": "Coil b",
  "cont-in": "Contactor in", "cont-out": "Contactor out",
  "ovl-in": "Overload in", "ovl-out": "Overload out",
  "motor+": "Motor +", "motor-": "Motor −",
  "start-a": "Start a", "start-b": "Start b", "stop-a": "Stop a", "stop-b": "Stop b",
  "aux-a": "Seal-in aux a", "aux-b": "Seal-in aux b",
};

export type WireColour = "red" | "black" | "blue" | "yellow" | "brown" | "greenyellow";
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
  // Solar pumping (all practice assumptions, not manufacturer data):
  headM: number; // total pumping head, metres
  tankLevelPct: number; // float opens at >= 90 (tank full)
  sourceDry: boolean; // borehole/well run dry while pump is powered
  pumpCableOhm: number; // resistance in the pump lead (undersized/long cable)
  // Isolated practice house board:
  earthFault: boolean; // seeded L-to-PE fault at the socket
  houseLoadW: number; // constant-power socket load, watts
  breakerTripped: boolean;
  rcdTripped: boolean;
  // Motor starter:
  overloadTripped: boolean;
  motorLoadPct: number; // 100 = practice full-load amps
  startPressed: boolean; // NO start button held
  contactorHeld?: boolean; // seal-in latch state from previous solve (view-maintained)
  stopPressed: boolean; // NC stop button pressed (opens control circuit)
}

export const DEFAULT_LAB: LabSettings = {
  sun: 0.8, soc1: 70, soc2: 70, controller: "pwm",
  fuseRatingA: 3, fuseBlown: false, switchClosed: false,
  panelCovered: false, inverterLoadW: 0, corrodedOhm: 0, shaded: false,
  headM: 20, tankLevelPct: 40, sourceDry: false, pumpCableOhm: 0.2,
  earthFault: false, houseLoadW: 500, breakerTripped: false, rcdTripped: false,
  overloadTripped: false, motorLoadPct: 70, startPressed: false, stopPressed: false,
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
  // Solar pumping: volts are motor-side (after pump-cable drop).
  pump: { volts: number; amps: number; flowLMin: number; running: boolean; dryRun: boolean };
  tankFull: boolean;
  // Isolated practice house board: socketVolts is signed (L − N), so a
  // reversed L/N reads about −230 V.
  house: { socketVolts: number; socketAmps: number; lampLit: boolean; breakerAmps: number };
  // Motor starter.
  motor: { coilVolts: number; contactorClosed: boolean; motorAmps: number; running: boolean };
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
  // a -> b; vOf reads any terminal's current node volts for elements whose
  // behaviour depends on a differential elsewhere (e.g. pump controller).
  current: (va: number, vb: number, vOf: (t: TerminalId) => number) => number;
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

interface SolveOpts { controllerOpen: boolean; contactorClosed: boolean; pumpCtrlOn: boolean }

export function solveLab(wires: LabWire[], s: LabSettings): LabResult {
  // Two-pass (multi-pass) solve for stateful practice devices:
  // - Pump controller enables when its open-circuit input exceeds 10 V
  //   (practice assumption), then passes PV to OUT through 0.05 ohm. It
  //   latches on for the solve, so panel voltage sagging under pump load
  //   does not chatter it off — real controllers have hysteresis/manuals.
  // - Contactor main contact is closed iff coil volts exceed 9 V
  //   (practice pull-in), re-evaluated each pass until stable.
  let contactorClosed = Boolean(s.contactorHeld);
  let pumpCtrlOn = false;
  let result = solveLabInternal(wires, s, { controllerOpen: false, contactorClosed, pumpCtrlOn });
  for (let pass = 0; pass < 3; pass++) {
    const nextPump: boolean = pumpCtrlOn || result.volts["pcpv+"] - result.volts["pcpv-"] > 10;
    const nextContactor: boolean = Math.abs(result.motor.coilVolts) > 9;
    if (nextPump === pumpCtrlOn && nextContactor === contactorClosed) break;
    pumpCtrlOn = nextPump;
    contactorClosed = nextContactor;
    result = solveLabInternal(wires, s, { controllerOpen: false, contactorClosed, pumpCtrlOn });
  }
  return result;
}
function solveLabInternal(wires: LabWire[], sIn: LabSettings, opts: SolveOpts): LabResult {
  const controllerOpen = opts.controllerOpen;
  // Tolerate settings objects built before newer fields existed.
  const s: LabSettings = { ...DEFAULT_LAB, ...sIn };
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
      // MPPT: draw at panel max-power current (Imp x sun); battery-side
      // injection below converts panel max power, never creates energy.
      return head > 1 ? Math.min(panelState(sun).impA, RIG.controllerRatedA) * taper : va / 100000;
    },
  };
  if (!controllerOpen) elements.push(ctrlEl);
  if (s.controller === "mppt") {
    // Battery-side injection: negative current cb+ -> cpv+ means into battery.
    elements.push({
      a: "cb+", b: "cpv+",
      current: (vb, va) => {
        if (vb < 8 || vb > 16.5 || va - vb <= 1) return 0;
        const pvW = panelState(sun).pmpW * taper;
        const chargeA = Math.min((pvW * RIG.mpptEfficiency) / Math.max(vb, 10), RIG.controllerRatedA);
        // subtract the PV draw already counted in ctrlEl to net correctly:
        return -(chargeA - Math.min(panelState(sun).impA, RIG.controllerRatedA) * taper);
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

  // ---- Solar pumping (practice assumptions, not manufacturer data) ----
  // Pump controller: common negative; PV+ passes to OUT+ through 0.05 ohm
  // once enabled (open-circuit input > 10 V, latched in solveLab above).
  elements.push(resistor("pcpv-", "pco-", 0.01));
  elements.push(opts.pumpCtrlOn ? resistor("pcpv+", "pco+", 0.05) : resistor("pcpv+", "pco+", 100000));
  // Pump motor: forward load about 2.5 ohm plus pump-cable resistance in
  // series in its lead; reversed polarity is near-open (electronic pump
  // practice model) and raises an event below.
  const pumpEl: Element = {
    a: "pump+", b: "pump-",
    current: (va, vb) => {
      const v = va - vb;
      return v > 0 ? v / (2.5 + Math.max(0, s.pumpCableOhm)) : v / 100000;
    },
  };
  elements.push(pumpEl);
  // Float switch: contact closed while tank is below full (practice:
  // opens at 90% level), open when full.
  const tankFull = s.tankLevelPct >= 90;
  if (!tankFull) elements.push(resistor("float-a", "float-b", 0.01));

  // ---- Isolated practice house board (practice assumptions) ----
  // Source is a Thevenin 230 V / 0.5 ohm L-N practice supply (stiff, so a loaded socket still reads about 230 V). PE is tied to
  // N at the source on this isolated board only — never grid, never real
  // house wiring. N is weakly bonded to the lab reference so absolute
  // node volts read sensibly (L about 230, N/PE about 0).
  elements.push({ a: "src-l", b: "src-n", current: (va, vb) => ((va - vb) - 230) / 0.5 });
  elements.push(resistor("src-pe", "src-n", 0.01));
  elements.push(resistor("src-n", REF, 10));
  // Breaker: contact unless tripped. Practice rating 16 A (event below).
  let breakerEl: Element | null = null;
  if (!s.breakerTripped) { breakerEl = resistor("brk-in", "brk-out", 0.01); elements.push(breakerEl); }
  // RCD: L and N contacts unless tripped.
  if (!s.rcdTripped) {
    elements.push(resistor("rcd-l-in", "rcd-l-out", 0.01));
    elements.push(resistor("rcd-n-in", "rcd-n-out", 0.01));
  }
  // Socket load: constant-power houseLoadW while |V| is in a practice
  // window; near-open outside it (appliance dropped out / no supply).
  const socketEl: Element = {
    a: "sock-l", b: "sock-n",
    current: (va, vb) => {
      const v = va - vb;
      if (s.houseLoadW <= 0 || Math.abs(v) < 150 || Math.abs(v) > 280) return v / 100000;
      return s.houseLoadW / v; // signed: reversed L/N still draws power
    },
  };
  elements.push(socketEl);
  // House lamp: 100 W resistive at 230 V practice (R = V^2/P = 529 ohm).
  const hlampEl = resistor("hlamp-l", "hlamp-n", (230 * 230) / 100);
  elements.push(hlampEl);
  // Seeded earth fault: practice 47 ohm L-to-PE fault at the socket.
  const earthFaultEl: Element | null = s.earthFault ? resistor("sock-l", "sock-pe", 47) : null;
  if (earthFaultEl) elements.push(earthFaultEl);

  // ---- Motor starter (practice assumptions) ----
  // Contactor coil 40 ohm; main contact state comes from the two-pass
  // solve (closed iff coil volts > 9 V practice pull-in).
  const coilEl = resistor("coil-a", "coil-b", 40);
  elements.push(coilEl);
  if (opts.contactorClosed) { elements.push(resistor("cont-in", "cont-out", 0.01)); elements.push(resistor("aux-a", "aux-b", 0.01)); }
  // Overload contact unless tripped; start NO contact while pressed;
  // stop NC contact closed unless pressed.
  if (!s.overloadTripped) elements.push(resistor("ovl-in", "ovl-out", 0.01));
  if (s.startPressed) elements.push(resistor("start-a", "start-b", 0.01));
  if (!s.stopPressed) elements.push(resistor("stop-a", "stop-b", 0.01));
  // Motor load resistance from load %: practice FLA 8 A at 12 V / 100%
  // load, so R = 1.5 ohm at 100%, scaling inversely with load.
  const motorOhm = 150 / clamp(s.motorLoadPct, 5, 200);
  const motorEl = resistor("motor+", "motor-", motorOhm);
  elements.push(motorEl);

  // Weak leakage to reference so floating nets solve to ~0, not singular.
  for (const t of TERMINALS) if (t !== REF) elements.push(resistor(t, REF, 1_000_000));

  const nodes = TERMINALS.filter((t) => t !== REF);
  const idx = new Map(nodes.map((t, i) => [t, i]));
  const n = nodes.length;
  const x = new Array<number>(n).fill(0);
  // Seed battery nets near rested voltage for fast convergence.
  const wired = new Set<TerminalId>(wires.flatMap((w) => [w.a, w.b]));
  const seed: Partial<Record<TerminalId, number>> = { "b1+": restedVoltage(s.soc1), "b2+": restedVoltage(s.soc2), "src-l": 230 };
  // Seed new-kit nets near their expected rail only when wired, so the
  // 230 V practice board converges fast without disturbing DC benches.
  // (i+ deliberately not seeded: a constant-power load must not
  // phantom-sustain itself on a floating inverter input.)
  for (const t of ["pcpv+", "pco+", "pump+", "float-a", "float-b", "coil-a", "cont-in", "cont-out", "ovl-in", "ovl-out", "motor+", "start-a", "start-b", "stop-a", "stop-b", "cpv+", "cb+", "cl+", "l1+", "l2+", "f1a", "f1b", "s1a", "s1b"] as TerminalId[]) {
    if (wired.has(t)) seed[t] = 12;
  }
  for (const t of ["p1+", "p2+"] as TerminalId[]) if (wired.has(t)) seed[t] = 18;
  if (wired.has("i+") && s.inverterLoadW > 0 && s.fuseRatingA > 0 && !s.fuseBlown) { seed["i+"] = 12; if (wired.has("f1b")) seed["f1b"] = 12; }
  // House L-side seeding only where a real path back to src-l exists
  // (wires + closed breaker/RCD contacts). Seeding a floating socket at
  // 230 V would let its constant-power load phantom-sustain itself.
  const houseAdj = new Map<TerminalId, TerminalId[]>();
  const link = (u: TerminalId, v: TerminalId) => { houseAdj.set(u, [...(houseAdj.get(u) ?? []), v]); houseAdj.set(v, [...(houseAdj.get(v) ?? []), u]); };
  for (const w of wires) link(w.a, w.b);
  if (!s.breakerTripped) link("brk-in", "brk-out");
  if (!s.rcdTripped) { link("rcd-l-in", "rcd-l-out"); link("rcd-n-in", "rcd-n-out"); }
  const houseSeen = new Set<TerminalId>(["src-l"]); const houseQueue: TerminalId[] = ["src-l"];
  while (houseQueue.length) { const t = houseQueue.pop()!; for (const nb of houseAdj.get(t) ?? []) if (!houseSeen.has(nb)) { houseSeen.add(nb); houseQueue.push(nb); } }
  for (const t of ["brk-in", "brk-out", "rcd-l-in", "rcd-l-out", "sock-l", "hlamp-l", "rcd-n-in", "rcd-n-out", "sock-n", "hlamp-n"] as TerminalId[]) {
    if (houseSeen.has(t)) seed[t] = 230;
  }
  for (const [t, v] of Object.entries(seed)) x[idx.get(t as TerminalId)!] = v!;
  const voltsOf = (t: TerminalId, xx: number[]) => (t === REF ? 0 : xx[idx.get(t)!]);
  const residual = (xx: number[]): number[] => {
    const r = new Array<number>(n).fill(0);
    for (const e of elements) {
      const i = e.current(voltsOf(e.a, xx), voltsOf(e.b, xx), (t) => voltsOf(t, xx));
      if (e.a !== REF) r[idx.get(e.a)!] += i;
      if (e.b !== REF) r[idx.get(e.b)!] -= i;
    }
    return r;
  };
  for (let iter = 0; iter < 120; iter++) {
    const r = residual(x);
    const norm = Math.max(...r.map(Math.abs));
    if (norm < 1e-7) break;
    // Numeric Jacobian, built element-by-element: every element current
    // depends only on its two terminal volts, so J is sparse and this is
    // O(elements) instead of O(nodes x elements) residual evaluations.
    const J: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0));
    const h = 1e-6;
    for (const e of elements) {
      const va = voltsOf(e.a, x); const vb = voltsOf(e.b, x);
      const vOf = (t: TerminalId) => voltsOf(t, x);
      const i0 = e.current(va, vb, vOf);
      const dVa = (e.current(va + h, vb, vOf) - i0) / h;
      const dVb = (e.current(va, vb + h, vOf) - i0) / h;
      const ia = e.a === REF ? -1 : idx.get(e.a)!;
      const ib = e.b === REF ? -1 : idx.get(e.b)!;
      if (ia >= 0) { J[ia][ia] += dVa; if (ib >= 0) J[ia][ib] += dVb; }
      if (ib >= 0) { J[ib][ib] -= dVb; if (ia >= 0) J[ib][ia] -= dVa; }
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
    // Per-node damped step: clamp each node move to 6 V. A single global
    // step scale stalls the whole solve when one floating node wants a
    // huge move (that hid inverter current: KCL violated at 47 A).
    for (let i = 0; i < n; i++) {
      const dx = A[i][n] / (A[i][i] || 1e-12);
      x[i] += clamp(dx, -6, 6);
    }
    for (let i = 0; i < n; i++) x[i] = clamp(x[i], -320, 320);
  }

  const volts = {} as Record<TerminalId, number>;
  for (const t of TERMINALS) volts[t] = round2(voltsOf(t, x));
  const elAmps = (e: Element) => e.current(voltsOf(e.a, x), voltsOf(e.b, x), (t) => voltsOf(t, x));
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

  // ---- Solar pumping results/events (practice model) ----
  const pumpTermV = voltsOf("pump+", x) - voltsOf("pump-", x);
  const pumpAmpsRaw = elAmps(pumpEl);
  // Motor-side volts: terminal volts less the pump-cable drop, so an
  // undersized/long cable visibly starves the motor even from a panel
  // (a current source would otherwise hide the drop at the terminals).
  const pumpVoltsRaw = pumpAmpsRaw > 0 ? pumpAmpsRaw * 2.5 : pumpTermV;
  const pumpPowered = pumpVoltsRaw > 4 && pumpAmpsRaw > 0.4;
  const dryRun = pumpPowered && s.sourceDry;
  const pumpRunning = pumpPowered && !s.sourceDry;
  // Practice flow curve: 14 L/min ceiling, rising with motor volts above
  // a 3 V start threshold and falling linearly to zero at 70 m head.
  // Wire-to-water efficiency practice cap 40%: hydraulic power
  // rho*g*Q*H can never exceed 40% of electrical power left after
  // pump-cable loss, so a long thin cable visibly starves flow.
  const cableLossW = pumpAmpsRaw * pumpAmpsRaw * Math.max(0, s.pumpCableOhm);
  const usableW = Math.max(0, pumpVoltsRaw * pumpAmpsRaw - cableLossW);
  const efficiencyFlow = s.headM > 0.5 ? (0.4 * usableW * 60000) / (9810 * s.headM) : 14;
  const flowLMin = pumpRunning && !tankFull
    ? Math.min(14 * clamp((pumpVoltsRaw - 3) / 9, 0, 1) * clamp(1 - s.headM / 70, 0, 1), efficiencyFlow)
    : 0;
  const pumpWired = wires.some((w) => ["pump+", "pump-", "pco+", "pco-", "float-a", "float-b"].includes(w.a) || ["pump+", "pump-", "pco+", "pco-", "float-a", "float-b"].includes(w.b));
  const pumpCtrlInV = voltsOf("pcpv+", x) - voltsOf("pcpv-", x);
  const pumpCtrlWired = wires.some((w) => [w.a, w.b].includes("pcpv+") || [w.a, w.b].includes("pcpv-"));
  if (pumpWired && pumpTermV < -1) {
    events.push({ kind: "stop", message: `STOP — pump polarity reversed (${round2(pumpTermV)} V at the pump): no flow, and reversed DC can damage an electronic pump. Isolate, identify + and − with the meter, correct, then retest.` });
  }
  if (pumpCtrlWired && pumpCtrlInV < -1) {
    events.push({ kind: "warn", message: `PV polarity reversed at the pump controller (${round2(pumpCtrlInV)} V): controller will not pass power. Cover the panel, isolate, correct polarity.` });
  }
  if (dryRun) {
    events.push({ kind: "stop", message: `STOP — dry-run: the pump is powered (about ${round2(pumpVoltsRaw)} V, ${round2(pumpAmpsRaw)} A) but the source is dry. Running dry overheats and destroys pump seals. Stop the pump and prove water level before restarting.` });
  }
  if (tankFull && pumpWired) {
    events.push({ kind: "info", message: `Tank full (${Math.round(s.tankLevelPct)}%): the float contact is open, so the pump stops. That is the float doing its job — check it drops and restarts the pump as the level falls.` });
  }
  if (pumpRunning && !tankFull && flowLMin <= 0.01) {
    events.push({ kind: "warn", message: `Pump is turning but delivering no flow at ${Math.round(s.headM)} m head (practice curve): head too high or volts too low for this pump. Reduce head or raise supply volts — do not just leave it stalled.` });
  }

  // ---- Practice house board results/events ----
  const socketVoltsRaw = voltsOf("sock-l", x) - voltsOf("sock-n", x);
  const socketAmpsRaw = Math.abs(elAmps(socketEl));
  const socketPowered = Math.abs(socketVoltsRaw) > 50;
  const hlampV = voltsOf("hlamp-l", x) - voltsOf("hlamp-n", x);
  const hlampW = (hlampV * hlampV) / ((230 * 230) / 100);
  const breakerAmpsRaw = breakerEl ? Math.abs(elAmps(breakerEl)) : 0;
  // Is socket PE wired back to source PE (through learner wires only)?
  const peAdj = new Map<TerminalId, TerminalId[]>();
  for (const w of wires) { peAdj.set(w.a, [...(peAdj.get(w.a) ?? []), w.b]); peAdj.set(w.b, [...(peAdj.get(w.b) ?? []), w.a]); }
  const peSeen = new Set<TerminalId>(["sock-pe"]); const peQueue: TerminalId[] = ["sock-pe"];
  while (peQueue.length) { const t = peQueue.pop()!; for (const nb of peAdj.get(t) ?? []) if (!peSeen.has(nb)) { peSeen.add(nb); peQueue.push(nb); } }
  const peConnected = peSeen.has("src-pe");
  if (socketPowered && socketVoltsRaw < -50) {
    events.push({ kind: "stop", message: `STOP — socket L/N reversed (${round2(socketVoltsRaw)} V L−N on the practice board). Appliances may still run, but switches and fuses end up in the neutral and parts stay live when "off". Isolate, correct L and N, prove polarity.` });
  }
  if (socketPowered && !peConnected) {
    events.push({ kind: "stop", message: `STOP — socket PE is not connected back to source PE. Without an earth path a fault can leave metalwork live with nothing to trip protection. Wire PE through and prove continuity before energising.` });
  }
  if (breakerAmpsRaw > 16) {
    events.push({ kind: "stop", message: `Breaker overload: about ${round2(breakerAmpsRaw)} A through the 16 A practice breaker. It trips to protect the cable — reduce the load or split circuits, never fit a bigger breaker to stop trips.` });
  }
  if (s.earthFault && socketPowered) {
    const faultA = earthFaultEl ? Math.abs(elAmps(earthFaultEl)) : 0;
    events.push({ kind: "stop", message: `STOP — earth fault at the socket (about ${round2(faultA)} A leaking L-to-PE on the practice board): a healthy RCD trips on this. Isolate, find and repair the fault, prove insulation/continuity, only then reset the RCD — never reset into a fault.` });
  }

  // ---- Motor starter results/events ----
  const coilVoltsRaw = voltsOf("coil-a", x) - voltsOf("coil-b", x);
  const motorVoltsRaw = voltsOf("motor+", x) - voltsOf("motor-", x);
  const motorAmpsRaw = Math.abs(elAmps(motorEl));
  const motorRunning = Math.abs(motorVoltsRaw) > 6 && motorAmpsRaw > 1;
  if (motorAmpsRaw > 8) {
    events.push({ kind: "stop", message: `Motor overload: about ${round2(motorAmpsRaw)} A against the 8 A practice full-load amps. The overload trips to save the motor — find the mechanical/electrical cause, let it cool, reset once, and retest. Repeated resets cook windings.` });
  }
  if (Math.abs(coilVoltsRaw) > 5 && Math.abs(coilVoltsRaw) <= 9) {
    events.push({ kind: "warn", message: `Contactor coil undervoltage: about ${round2(Math.abs(coilVoltsRaw))} V is below the 9 V practice pull-in. A contactor here chatters, burns its contacts and may drop the motor. Fix the control supply/drop — do not hold it in by hand.` });
  }
  if (s.overloadTripped && opts.contactorClosed && !motorRunning) {
    events.push({ kind: "info", message: `Overload is tripped: the contactor can pull in but the motor circuit stays open. That separation is the lesson — control healthy does not prove the power circuit healthy.` });
  }

  const pvV = voltsOf("cpv+", x) - voltsOf("cpv-", x);
  const cbV = voltsOf("cb+", x) - voltsOf("cb-", x);
  const pvWired = wires.some((w) => [w.a, w.b].includes("cpv+") || [w.a, w.b].includes("cpv-"));
  const battWired = wires.some((w) => [w.a, w.b].includes("cb+") || [w.a, w.b].includes("cb-"));
  const pvVoc = pvWired && !controllerOpen
    ? (() => { const o = solveLabInternal(wires, s, { ...opts, controllerOpen: true }); return o.volts["cpv+"] - o.volts["cpv-"]; })()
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
  const fuseProtecting = s.fuseRatingA > 0 && !s.fuseBlown && fuseAmps > 0.1 && fuseAmps <= s.fuseRatingA;
  const shortCircuit = !fuseProtecting && (maxWireA > 40 || Math.abs(batt1A) > 60 || Math.abs(batt2A) > 60);
  if (s.fuseRatingA > 0 && !s.fuseBlown && fuseAmps > s.fuseRatingA) {
    events.push({ kind: "stop", message: `F1 blew: about ${round2(fuseAmps)} A through a ${s.fuseRatingA} A fuse. That is the fuse doing its job. Find the fault first, then replace with the same rating — never bigger.` });
  } else if (shortCircuit) {
    events.push({ kind: "stop", message: `STOP — short circuit: about ${Math.round(Math.max(maxWireA, Math.abs(batt1A)))} A is flowing with no fuse interrupting it. On real kit cables heat, insulation melts and batteries can vent. Remove the fault wire and put F1 in the positive lead close to B-01.` });
  }
  if (s.fuseRatingA >= 20 && s.inverterLoadW <= 0 && (lamp(lamp1El, "l1+", "l1-").lit || fuseAmps > 0.1)) {
    events.push({ kind: "warn", message: `F1 is ${s.fuseRatingA} A on a lamp branch that draws about 0.5 A. The cable would burn before that fuse opened. Fit the 3 A practice spec.` });
  }
  const lamp1V = voltsOf("l1+", x) - voltsOf("l1-", x);
  const lamp2V = voltsOf("l2+", x) - voltsOf("l2-", x);
  if (lamp1V > 15 || lamp2V > 15) {
    events.push({ kind: "stop", message: `STOP — lamp overvoltage: about ${round2(Math.max(lamp1V, lamp2V))} V on a 12 V practice lamp. Series batteries add volts; a 12 V load on 24 V overheats and fails. Disconnect and match load voltage to bank voltage.` });
  }
  if (battWired && cbV > 16.5) {
    events.push({ kind: "stop", message: `STOP — battery voltage at C-01 is about ${round2(cbV)} V, above this 12 V practice controller's window. A series bank is a 24 V bank: it needs a controller matched to it. Disconnect before damage.` });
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
    pump: {
      volts: round2(pumpVoltsRaw), amps: round2(pumpAmpsRaw),
      flowLMin: round2(flowLMin), running: pumpRunning, dryRun,
    },
    tankFull,
    house: {
      socketVolts: round2(socketVoltsRaw), socketAmps: round2(socketAmpsRaw),
      lampLit: hlampW > 15, breakerAmps: round2(breakerAmpsRaw),
    },
    motor: {
      coilVolts: round2(coilVoltsRaw), contactorClosed: opts.contactorClosed,
      motorAmps: round2(motorAmpsRaw), running: motorRunning,
    },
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
  const st: LabSettings = { ...DEFAULT_LAB, ...s };
  const edges: Array<[TerminalId, TerminalId, number]> = wires.map((w) => [w.a, w.b, WIRE_OHM]);
  if (st.fuseRatingA > 0 && !st.fuseBlown) edges.push(["f1a", "f1b", 0.01 + st.corrodedOhm]);
  if (st.switchClosed) edges.push(["s1a", "s1b", 0.01]);
  edges.push(["l1+", "l1-", LAMP_OHM], ["l2+", "l2-", LAMP_OHM]);
  // New-kit isolated parts (sources/controllers/socket load excluded:
  // they are not passive resistances to probe).
  if (st.tankLevelPct < 90) edges.push(["float-a", "float-b", 0.01]);
  edges.push(["pump+", "pump-", 2.5 + Math.max(0, st.pumpCableOhm)]);
  if (!st.breakerTripped) edges.push(["brk-in", "brk-out", 0.01]);
  if (!st.rcdTripped) edges.push(["rcd-l-in", "rcd-l-out", 0.01], ["rcd-n-in", "rcd-n-out", 0.01]);
  edges.push(["hlamp-l", "hlamp-n", (230 * 230) / 100]);
  edges.push(["coil-a", "coil-b", 40]);
  if (st.startPressed) edges.push(["aux-a", "aux-b", 0.01]);
  if (!st.overloadTripped) edges.push(["ovl-in", "ovl-out", 0.01]);
  edges.push(["motor+", "motor-", 150 / clamp(st.motorLoadPct, 5, 200)]);
  if (st.startPressed) edges.push(["start-a", "start-b", 0.01]);
  if (!st.stopPressed) edges.push(["stop-a", "stop-b", 0.01]);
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
    settings: { fuseRatingA: 63, inverterLoadW: 0 },
    task: "Set the isolated AC load to 500 W and read DC amps: about 50 A, through a 63 A practice fuse. That is why inverter cable and fuse are serious — a 30 A fuse here blows, correctly. Never grid, never house wiring — isolated load only.",
  },
  {
    id: "fault", title: "Job 7 — Seeded fault", job: "Diagnose by probing",
    wires: [["b1+", "cb+", "red"], ["b1-", "cb-", "black"], ["p1+", "cpv+", "red"], ["p1-", "cpv-", "black"], ["b1+", "f1a", "red"], ["f1b", "s1a", "red"], ["s1b", "l1+", "red"], ["l1-", "b1-", "black"]],
    settings: { switchClosed: true, fuseBlown: true, sun: 0.8 },
    task: "Customer: L1 dead, worked yesterday. Half-split with the meter: B-01, F1 load side, L1. Prove the cause, find why, replace F1 same rating, retest under load.",
  },
  {
    id: "pump", title: "Solar pumping — panel, controller, float, pump", job: "Flow is the lesson",
    wires: [["p1+", "pcpv+", "red"], ["p1-", "pcpv-", "black"], ["pco+", "float-a", "red"], ["float-b", "pump+", "red"], ["pco-", "pump-", "black"]],
    settings: { sun: 0.8, headM: 20, tankLevelPct: 40, sourceDry: false, pumpCableOhm: 0.2 },
    task: "Prove flow, then raise the head and watch flow fall while the pump still turns. Fill the tank past 90% — the float stops the pump. Make the source dry, reverse the pump, and fit a long thin pump cable: each failure has a different signature. Practice model only — real pump curves and controller manuals decide on site.",
  },
  {
    id: "house", title: "Practice house board — breaker, RCD, socket", job: "Isolated board, never grid",
    wires: [["src-l", "brk-in", "brown"], ["brk-out", "rcd-l-in", "brown"], ["rcd-l-out", "sock-l", "brown"], ["src-n", "rcd-n-in", "blue"], ["rcd-n-out", "sock-n", "blue"], ["src-pe", "sock-pe", "greenyellow"], ["sock-l", "hlamp-l", "brown"], ["sock-n", "hlamp-n", "blue"]],
    settings: { houseLoadW: 500, breakerTripped: false, rcdTripped: false, earthFault: false },
    task: "Isolated practice board only — not grid, not real house wiring. Prove about 230 V L-N at the socket, L-PE and N-PE readings, then trip the breaker and the RCD in turn. Remove PE, reverse L/N, seed an earth fault and overload the socket: read each stop before resetting anything.",
  },
  {
    id: "motor", title: "Motor starter — stop, start, contactor, overload", job: "Control vs power circuit",
    wires: [["b1+", "stop-a", "red"], ["stop-b", "start-a", "red"], ["start-b", "coil-a", "red"], ["stop-b", "aux-a", "red"], ["aux-b", "coil-a", "red"], ["coil-b", "b1-", "black"], ["b1+", "f1a", "red"], ["f1b", "cont-in", "red"], ["cont-out", "ovl-in", "red"], ["ovl-out", "motor+", "red"], ["motor-", "b1-", "black"]],
    settings: { startPressed: false, stopPressed: false, overloadTripped: false, motorLoadPct: 70, fuseRatingA: 10 },
    task: "Press START, then release it: the seal-in aux contact (wired across START) holds the coil in — that latch is the starter. STOP breaks it. Power runs B-01 → F1 10 A → contactor → overload → motor. Remove the seal-in wire and the motor stops when START is released. Trip the overload and raise load past FLA: each stop has a different cause.",
  },
  {
    id: "service-fault", title: "Service fault — inverter dead", job: "Diagnose by probing",
    wires: [["b1+", "cb+", "red"], ["b1-", "cb-", "black"], ["p1+", "cpv+", "red"], ["p1-", "cpv-", "black"], ["b1+", "f1a", "red"], ["f1b", "i+", "red"], ["i-", "b1-", "black"]],
    settings: { sun: 0.8, fuseRatingA: 30, fuseBlown: true, inverterLoadW: 500 },
    task: "Customer: inverter dead, panel and battery look fine. Half-split: B-01, F1 load side, inverter DC input. Prove the cause, find why the fuse opened before replacing it same rating, then retest under the 500 W isolated load.",
  },
];
