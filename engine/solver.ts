import type { RuntimeCircuit } from "./circuit";
import type { NodeId } from "./types";

export interface SolveOptions {
  sourcesEnabled: boolean;
  meterLoad?: { nodeA: NodeId; nodeB: NodeId; resistance: number };
  testSource?: { nodeA: NodeId; nodeB: NodeId; voltage: number };
}

export interface SolveResult {
  ok: boolean;
  error?: string;
  nodeVoltages: Record<string, number>;
  sourceCurrents: Record<string, number>;
  resistorCurrents: Record<string, number>;
  totalNodes: number;
  singular: boolean;
}

const EPS = 1e-12;

class UF {
  parent: Map<string, string> = new Map();
  find(x: string): string {
    if (!this.parent.has(x)) this.parent.set(x, x);
    let root = x;
    while (this.parent.get(root) !== root) root = this.parent.get(root)!;
    let cur = x;
    while (this.parent.get(cur) !== root) {
      const next = this.parent.get(cur)!;
      this.parent.set(cur, root);
      cur = next;
    }
    return root;
  }
  union(a: string, b: string): void {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra !== rb) this.parent.set(ra, rb);
  }
}

function isNum(x: unknown): x is number {
  return typeof x === "number" && Number.isFinite(x);
}

function isOpen(comp: { type: string; state: Record<string, unknown> }): boolean {
  const s = comp.state;
  if (s.open === true) return true;
  if (s.blown === true) return true;
  if (comp.type === "switch" && s.closed !== true) return true;
  return false;
}

function isShorted(comp: { state: Record<string, unknown> }): boolean {
  return comp.state.shorted === true;
}

interface ResistorEntry { id: string; a: string; b: string; r: number; }
interface VSrcEntry { id: string; a: string; b: string; value: number; }

export function solveCircuit(circuit: RuntimeCircuit, opts: SolveOptions): SolveResult {
  const uf = new UF();
  for (const n of circuit.nodes) uf.find(n);

  // union for ideal shorts
  for (const comp of circuit.components) {
    const st = comp.state as Record<string, unknown>;
    if (isOpen({ type: comp.type, state: st })) continue;
    const [a, b] = comp.nodes;
    if (comp.type === "wire") uf.union(a, b);
    else if (comp.type === "switch" && st.closed === true) uf.union(a, b);
    else if (isShorted({ state: st })) uf.union(a, b);
    else if ((comp.type === "resistor" || comp.type === "fuse" || comp.type === "lamp") && isNum(comp.params.resistance) && (comp.params.resistance as number) <= 0) {
      uf.union(a, b);
    }
  }

  const batteryResistors: ResistorEntry[] = [];
  const vsources: VSrcEntry[] = [];
  const synthNodes: string[] = [];

  // battery (if sources enabled)
  if (opts.sourcesEnabled) {
    for (const comp of circuit.components) {
      if (comp.type !== "battery") continue;
      const st = comp.state as Record<string, unknown>;
      if (st.removed === true || st.open === true) continue;
      const voltage = isNum(comp.params.voltage) ? (comp.params.voltage as number) : 12;
      const rInt = isNum(comp.params.internalResistance) ? (comp.params.internalResistance as number) : 0.05;
      const reversed = comp.params.reversed === true;
      const v = reversed ? -voltage : voltage;
      const internalNode = `__bat_${comp.id}`;
      synthNodes.push(internalNode);
      uf.find(internalNode);
      if (rInt <= 0) { uf.union(comp.nodes[0], internalNode); } else { batteryResistors.push({ id: `__batr_${comp.id}`, a: comp.nodes[0], b: internalNode, r: rInt }); }
      vsources.push({ id: comp.id, a: internalNode, b: comp.nodes[1], value: v });
    }
    // Ideal independent voltage sources (no internal resistance). The positive
    // terminal is nodes[0], so V[nodes[0]] − V[nodes[1]] = voltage.
    for (const comp of circuit.components) {
      if (comp.type !== "voltageSource") continue;
      const st = comp.state as Record<string, unknown>;
      if (st.removed === true || st.open === true) continue;
      const voltage = isNum(comp.params.voltage) ? (comp.params.voltage as number) : 0;
      const reversed = comp.params.reversed === true;
      const v = reversed ? -voltage : voltage;
      vsources.push({ id: comp.id, a: comp.nodes[0], b: comp.nodes[1], value: v });
    }
  }

  // Independent current sources. The arrow points from nodes[0] to nodes[1]:
  // the source injects `current` into nodes[1] and extracts it from nodes[0].
  const isources: Array<{ id: string; a: string; b: string; value: number }> = [];
  for (const comp of circuit.components) {
    if (comp.type !== "currentSource") continue;
    const st = comp.state as Record<string, unknown>;
    if (st.removed === true || st.open === true) continue;
    const current = isNum(comp.params.current) ? (comp.params.current as number) : 0;
    if (current === 0) continue;
    isources.push({ id: comp.id, a: comp.nodes[0], b: comp.nodes[1], value: current });
  }

  // test source for resistance measurement
  if (opts.testSource) {
    const ts = opts.testSource;
    vsources.push({ id: "__testsource", a: ts.nodeA, b: ts.nodeB, value: ts.voltage });
  }

  // meter load resistor (voltmeter) - handled as resistor entry
  const extraResistors: ResistorEntry[] = [];
  if (opts.meterLoad) {
    const ml = opts.meterLoad;
    extraResistors.push({ id: "__meterload", a: ml.nodeA, b: ml.nodeB, r: ml.resistance });
  }

  // collect resistors from components
  const resistors: ResistorEntry[] = [...batteryResistors, ...extraResistors];
  for (const comp of circuit.components) {
    const st = comp.state as Record<string, unknown>;
    if (isOpen({ type: comp.type, state: st })) continue;
    if (comp.type === "resistor") {
      const r = isNum(comp.params.resistance) ? (comp.params.resistance as number) : 0;
      if (r <= 0) continue; // short, already unioned (if zero) skip stamp
      resistors.push({ id: comp.id, a: comp.nodes[0], b: comp.nodes[1], r });
    } else if (comp.type === "fuse") {
      if (st.blown === true) continue;
      const r = isNum(comp.params.resistance) ? (comp.params.resistance as number) : 0.1;
      if (r <= 0) continue;
      resistors.push({ id: comp.id, a: comp.nodes[0], b: comp.nodes[1], r });
    } else if (comp.type === "lamp") {
      // R = V^2 / P
      const v = isNum(comp.params.nominalVoltage) ? (comp.params.nominalVoltage as number) : 12;
      const p = isNum(comp.params.nominalPower) ? (comp.params.nominalPower as number) : 21;
      const r = (v * v) / p;
      // degraded? if params.resistance override
      const rEff = isNum(comp.params.resistance) ? (comp.params.resistance as number) : r;
      if (rEff <= 0) continue;
      resistors.push({ id: comp.id, a: comp.nodes[0], b: comp.nodes[1], r: rEff });
    } else if (comp.type === "switch") {
      // closed switches are unioned (short) -> no resistor; open handled skip
      // if not closed, skip
      if (st.closed !== true) continue;
      // closed switch: ideal short already unioned, skip resistor
    }
  }

  // map original+synth nodes to supernodes
  // include synth nodes in uf
  for (const sn of synthNodes) uf.find(sn);

  // ground supernode
  const groundRoot = uf.find(circuit.groundNode);

  // A supernode is only solvable if it has a conductive path to ground.
  // Nodes isolated by an open fuse/switch (for example the supply side of a
  // blown fuse while the supply is isolated) would otherwise make the whole
  // matrix singular and break unrelated measurements. Anchor every component
  // reachable from ground, and treat unreachable components as 0 V.
  const adjacency = new Map<string, Set<string>>();
  const link = (a: string, b: string): void => {
    const ra = uf.find(a);
    const rb = uf.find(b);
    if (!adjacency.has(ra)) adjacency.set(ra, new Set());
    if (!adjacency.has(rb)) adjacency.set(rb, new Set());
    if (ra !== rb) {
      adjacency.get(ra)!.add(rb);
      adjacency.get(rb)!.add(ra);
    }
  };
  for (const res of resistors) link(res.a, res.b);
  for (const vs of vsources) link(vs.a, vs.b);
  for (const is of isources) link(is.a, is.b);
  const anchored = new Set<string>([groundRoot]);
  const queue: string[] = [groundRoot];
  while (queue.length > 0) {
    const current = queue.pop()!;
    for (const next of adjacency.get(current) ?? []) {
      if (!anchored.has(next)) {
        anchored.add(next);
        queue.push(next);
      }
    }
  }

  // collect unique non-ground supernode roots
  const allNodes = [...circuit.nodes, ...synthNodes];
  const roots = new Set<string>();
  for (const n of allNodes) {
    const r = uf.find(n);
    if (r !== groundRoot && anchored.has(r)) roots.add(r);
  }
  const rootList = Array.from(roots);
  const rootIndex = new Map<string, number>();
  rootList.forEach((r, i) => rootIndex.set(r, i));
  const n = rootList.length;

  // map node -> supernode index or -1 for ground
  function nodeIndex(node: string): number {
    const r = uf.find(node);
    if (r === groundRoot) return -1;
    const idx = rootIndex.get(r);
    if (idx === undefined) return -1;
    return idx;
  }

  // An ideal voltage source whose terminals are the same supernode (a wire,
  // closed switch or short directly across it, with no internal resistance
  // in between) demands V = value across a 0 V short: contradictory for a
  // non-zero source and current-indeterminate for a zero one. That is a
  // singular circuit, not a solvable 0 V one — silently dropping the source
  // would teach that a dead short across a battery does nothing.
  // Likewise a real source in a subcircuit with no path to ground has no
  // defined node voltages; reporting ok with every node at 0 V would show
  // a live battery measuring 0 V. Passive floating nodes stay anchored at
  // 0 V (above), but a floating source is singular. The resistance-meter
  // test source is exempt from the floating rule: probing an isolated
  // component must keep reporting open-circuit, not a solver failure.
  const singularVSource = vsources.find((vs) => {
    if (uf.find(vs.a) === uf.find(vs.b)) return true;
    if (vs.id === "__testsource") return false;
    return !anchored.has(uf.find(vs.a)) && !anchored.has(uf.find(vs.b));
  });
  if (singularVSource) {
    return { ok: false, error: "Singular or unsolvable circuit", nodeVoltages: {}, sourceCurrents: {}, resistorCurrents: {}, totalNodes: n, singular: true };
  }

  const floatingVSources = vsources.filter((vs) => nodeIndex(vs.a) < 0 && nodeIndex(vs.b) < 0);
  const solvableVSources = vsources.filter((vs) => nodeIndex(vs.a) >= 0 || nodeIndex(vs.b) >= 0);
  const m = solvableVSources.length;
  const size = n + m;
  // build matrix
  const A: number[][] = Array.from({ length: size }, () => Array(size).fill(0));
  const b: number[] = Array(size).fill(0);

  // helper to stamp resistor
  function stampResistor(a: string, bb: string, r: number): void {
    const ia = nodeIndex(a);
    const ib = nodeIndex(bb);
    const g = 1 / r;
    if (ia >= 0) A[ia][ia] += g;
    if (ib >= 0) A[ib][ib] += g;
    if (ia >= 0 && ib >= 0) {
      A[ia][ib] -= g;
      A[ib][ia] -= g;
    }
    // if one is ground, already handled by diagonal only
  }

  for (const res of resistors) {
    if (res.r <= 0) continue;
    stampResistor(res.a, res.b, res.r);
  }

  // stamp voltage sources
  // For each source k (0..m-1), row n+k, col for nodes
  solvableVSources.forEach((vs, k) => {
    const row = n + k;
    const ia = nodeIndex(vs.a);
    const ib = nodeIndex(vs.b);
    // A[row][ia] += 1; A[row][ib] -= 1; (if ground, skip column? but row equation uses node voltage; ground voltage 0, term vanishes)
    if (ia >= 0) A[row][ia] += 1;
    if (ib >= 0) A[row][ib] -= 1;
    // symmetric: A[ia][row] += 1; A[ib][row] -= 1
    if (ia >= 0) A[ia][row] += 1;
    if (ib >= 0) A[ib][row] -= 1;
    b[row] = vs.value;
  });

  // stamp independent current sources into the KCL right-hand side.
  // An ideal current source does not contribute to the conductance matrix:
  // it only injects/extracts a fixed current at its two terminals.
  for (const is of isources) {
    const ia = nodeIndex(is.a);
    const ib = nodeIndex(is.b);
    if (ia >= 0) b[ia] -= is.value; // current leaves node a
    if (ib >= 0) b[ib] += is.value; // current enters node b
  }

  // solve
  const sol = solveLinear(A, b);
  if (!sol) {
    return { ok: false, error: "Singular or unsolvable circuit", nodeVoltages: {}, sourceCurrents: {}, resistorCurrents: {}, totalNodes: n, singular: true };
  }

  const nodeVoltages: Record<string, number> = {};
  // map back: for each node, voltage = sol[nodeIndex] or 0 if ground
  for (const node of allNodes) {
    const idx = nodeIndex(node);
    nodeVoltages[node] = idx >= 0 ? sol[idx] : 0;
  }
  // ensure all original nodes
  for (const node of circuit.nodes) {
    if (!(node in nodeVoltages)) {
      const idx = nodeIndex(node);
      nodeVoltages[node] = idx >= 0 ? sol[idx] : 0;
    }
  }

  // source currents: current through voltage source = sol[n+k] (depending on sign). We defined current variable as entering node a? In MNA, current variable is current through source from b to a? Standard: for voltage source between i,j with current variable I, equations: V_i - V_j = V_s, and KCL includes I at i (+) and -I at j. The solution I is current flowing from j to i through source? Sign convention varies. We'll expose raw.
  const sourceCurrents: Record<string, number> = {};
  for (const vs of floatingVSources) sourceCurrents[vs.id] = 0;
  solvableVSources.forEach((vs, k) => {
    sourceCurrents[vs.id] = sol[n + k];
  });

  // resistor currents: compute for each resistor entry
  const resistorCurrents: Record<string, number> = {};
  for (const res of resistors) {
    const va = nodeVoltages[res.a] ?? 0;
    const vb = nodeVoltages[res.b] ?? 0;
    resistorCurrents[res.id] = (va - vb) / res.r;
  }

  return { ok: true, nodeVoltages, sourceCurrents, resistorCurrents, totalNodes: n, singular: false };
}

function solveLinear(A: number[][], b: number[]): number[] | null {
  const n = A.length;
  if (n === 0) return [];
  const M: number[][] = A.map((row, i) => [...row, b[i]]);
  for (let k = 0; k < n; k++) {
    // pivot
    let p = k;
    let best = Math.abs(M[k][k]);
    for (let i = k + 1; i < n; i++) {
      const v = Math.abs(M[i][k]);
      if (v > best) { best = v; p = i; }
    }
    if (best < EPS) return null;
    if (p !== k) {
      const tmp = M[k]; M[k] = M[p]; M[p] = tmp;
    }
    for (let i = k + 1; i < n; i++) {
      const factor = M[i][k] / M[k][k];
      if (factor === 0) continue;
      for (let j = k; j <= n; j++) {
        M[i][j] -= factor * M[k][j];
      }
    }
  }
  const x = new Array<number>(n);
  for (let i = n - 1; i >= 0; i--) {
    let sum = M[i][n];
    for (let j = i + 1; j < n; j++) sum -= M[i][j] * x[j];
    if (Math.abs(M[i][i]) < EPS) return null;
    x[i] = sum / M[i][i];
  }
  // sanity: no NaN
  if (x.some((v) => !Number.isFinite(v))) return null;
  return x;
}