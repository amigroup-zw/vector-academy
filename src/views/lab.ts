// Free-connect lab (#/simulator?bench=free-lab): learner wires terminals
// themselves — tap-tap or drag — and the circuit behaves from those
// connections (src/simulator/lab.ts nodal solver). Guided benches feed
// presets in; nothing here is dropdown wiring.

import {
  DEFAULT_LAB, LAB_PRESETS, TERMINAL_LABELS, solveLab, labResistance,
  type LabSettings, type LabWire, type TerminalId, type WireColour,
} from "../simulator/lab";
import { PRACTICE_ASSUMPTIONS, RIG, SIMULATOR_CLAIM, meterAmpsAcrossBattery, meterOhms, meterVolts, type MeterMode, type MeterReading } from "../simulator/rig";
import { prototypeWarning } from "./jobs";
import { BOARDS, BOARD_POS, BOARD_TASKS, boardArt, type BoardId } from "./courseBoards";

declare const __BUILD_STAMP__: string;
export const LAB_BUILD_STAMP = typeof __BUILD_STAMP__ !== "undefined" ? __BUILD_STAMP__ : "dev";
function esc(v: string): string {
  return v.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

type Tool = "wire" | "red" | "black" | "remove";
interface LabState {
  gatePassed: boolean; safety: boolean; answers: Record<string, number>; checked: boolean;
  wires: LabWire[]; settings: LabSettings; tool: Tool; colour: WireColour;
  selected: TerminalId | null; red: TerminalId | null; black: TerminalId | null;
  meterMode: MeterMode; reading: MeterReading | null; feedback: string; stop: string | null;
  log: string[]; achievements: Record<string, boolean>; presetTask: string; seq: number;
  pvBeforeBatteryWarned: boolean; zoom: number; board: BoardId;
}
const GATE_KEY = "vector-free-lab-gate-v1";
let st: LabState | null = null;
function fresh(): LabState {
  let gate = false;
  try { gate = window.localStorage.getItem(GATE_KEY) === "passed"; } catch { /* offline private mode */ }
  return {
    gatePassed: gate, safety: gate, answers: {}, checked: false,
    wires: [], settings: { ...DEFAULT_LAB }, tool: "wire", colour: "red",
    selected: null, red: null, black: null, meterMode: "volts", reading: null,
    feedback: "Tap a terminal, then tap another terminal to place a wire. Or drag terminal to terminal. You connect it — the lab only tells the truth about what you built.",
    stop: null, log: [], achievements: {}, presetTask: "", seq: 1, pvBeforeBatteryWarned: false, board: "solar", zoom: (typeof window !== "undefined" && window.innerWidth < 500 ? 140 : 100),
  };
}

const GATE = [
  { id: "g1", q: "Before energising anything you wired, you…", options: ["Switch on and see", "Check polarity, fuse rating and every terminal, prove unpowered where you can", "Trust the colours"], correct: 1, why: "Colours help; terminals and meter readings decide. Prove before energise." },
  { id: "g2", q: "A fuse blows. Correct next step?", options: ["Fit a bigger fuse", "Bypass it to finish the job", "Find the fault, then replace with the same rating"], correct: 2, why: "The fuse is protecting cable from battery energy. Bigger or bypassed = unprotected." },
  { id: "g3", q: "Panel Voc 24 V, controller limit 30 V. Two panels in series?", options: ["48 V — stop, exceeds the limit", "Fine, MPPT handles it", "Fine, voltage halves in series"], correct: 0, why: "Series voltage adds. Controller type does not forgive over-voltage." },
];

const POS: Partial<Record<TerminalId, [number, number]>> = {
  "p1+": [28, 82], "p1-": [106, 82], "p2+": [28, 178], "p2-": [106, 178],
  "cpv+": [176, 36], "cpv-": [176, 76], "cb+": [228, 104], "cb-": [288, 104],
  "cl+": [340, 36], "cl-": [340, 76],
  "b1+": [412, 82], "b1-": [490, 82], "b2+": [412, 178], "b2-": [490, 178],
  f1a: [186, 196], f1b: [242, 196], s1a: [298, 196], s1b: [354, 196],
  "l1+": [412, 224], "l1-": [490, 224], "l2+": [412, 306], "l2-": [490, 306],
  "i+": [220, 328], "i-": [296, 328],
};
// Terminal name sits outside its box, never over the value line.
const LABEL_OFF: Partial<Record<TerminalId, [number, number, string]>> = {
  "p1+": [0, 28, "middle"], "p1-": [0, 28, "middle"], "p2+": [0, 28, "middle"], "p2-": [0, 28, "middle"],
  "b1+": [0, 28, "middle"], "b1-": [0, 28, "middle"], "b2+": [0, 28, "middle"], "b2-": [0, 28, "middle"],
  "cpv+": [0, -19, "middle"], "cpv-": [0, 30, "middle"], "cl+": [0, -19, "middle"], "cl-": [0, 30, "middle"],
  "cb+": [0, 28, "middle"], "cb-": [0, 28, "middle"],
  f1a: [0, 28, "middle"], f1b: [0, 28, "middle"], s1a: [0, 28, "middle"], s1b: [0, 28, "middle"],
  "i+": [0, -18, "middle"], "i-": [0, -18, "middle"],
  "l2+": [0, -17, "middle"], "l2-": [0, -17, "middle"],
  // Course boards: labels clear of LCDs, plates and equipment bodies.
  "pcpv+": [-6, -19, "end"], "pcpv-": [-6, 30, "end"], "pco+": [6, -19, "start"], "pco-": [6, 30, "start"],
  "float-a": [0, -19, "middle"], "float-b": [0, -19, "middle"],
  "pump+": [0, -19, "middle"], "pump-": [0, -19, "middle"],
  "src-l": [20, 5, "start"], "src-n": [20, 5, "start"], "src-pe": [20, 5, "start"],
  "brk-in": [0, -19, "middle"], "brk-out": [0, -19, "middle"],
  "rcd-l-in": [-6, 5, "end"], "rcd-n-in": [-6, 5, "end"], "rcd-l-out": [6, 5, "start"], "rcd-n-out": [6, 5, "start"],
  "sock-l": [0, -19, "middle"], "sock-n": [0, -19, "middle"], "sock-pe": [22, 5, "start"],
  "hlamp-l": [0, 30, "middle"], "hlamp-n": [0, 30, "middle"],
  "stop-a": [0, -19, "middle"], "stop-b": [0, -19, "middle"],
  "start-a": [0, 30, "middle"], "start-b": [0, 30, "middle"],
  "coil-a": [22, 5, "start"], "coil-b": [22, 5, "start"],
  "aux-a": [0, -19, "middle"], "aux-b": [0, -19, "middle"],
  "cont-in": [0, -19, "middle"], "cont-out": [0, -19, "middle"],
  "ovl-in": [0, -19, "middle"], "ovl-out": [0, -19, "middle"],
  "motor+": [-20, 5, "end"], "motor-": [-20, 5, "end"],
};
function posOf(t: TerminalId): [number, number] {
  if (st && st.board !== "solar") {
    const p = BOARD_POS[st.board][t];
    if (p) return p;
  }
  return POS[t] ?? [264, 182];
}
function boardTerminals(): TerminalId[] {
  if (!st || st.board === "solar") return Object.keys(POS) as TerminalId[];
  return Object.keys(BOARD_POS[st.board]) as TerminalId[];
}
const WIRE_HEX: Record<WireColour, string> = { red: "#c62828", black: "#212121", blue: "#1565c0", yellow: "#f9a825", brown: "#6d4c41", greenyellow: "#43a047" };
/** Only wires on the visible board are solved — hidden boards never act. */
function boardWires(): LabWire[] {
  if (!st) return [];
  const terms = new Set(boardTerminals());
  return st.wires.filter((w) => terms.has(w.a) && terms.has(w.b));
}

type LabResult = ReturnType<typeof solveLab>;
function plate(x:number,y:number,w:number,title:string,sub:string):string{
  // Wide components: one readable nameplate line. Narrow: two lines.
  if (w>=110) return `<g class="eq-plate"><rect x="${x}" y="${y}" width="${w}" height="20" rx="5"/><text x="${x+w/2}" y="${y+14}" text-anchor="middle" class="eq-title">${esc(title)} · ${esc(sub)}</text></g>`;
  return `<g class="eq-plate"><rect x="${x}" y="${y}" width="${w}" height="26" rx="5"/><text x="${x+w/2}" y="${y+11}" text-anchor="middle" class="eq-title">${esc(title)}</text><text x="${x+w/2}" y="${y+23}" text-anchor="middle" class="eq-sub">${esc(sub)}</text></g>`;
}
function panelArt(x:number,y:number,id:string,r:LabResult,s:LabSettings):string{
  const covered=s.panelCovered, shaded=s.shaded&&id==='P-01';
  const sun=covered?0:shaded?0.15:s.sun;
  let cells='';
  for(let row=0;row<2;row++)for(let col=0;col<5;col++)
    cells+=`<rect x="${x+7+col*21}" y="${y+6+row*17}" width="18" height="14" rx="2" class="eq-cell" opacity="${0.45+sun*0.55}"/>`;
  return `<g class="eq eq-panel" aria-label="${id} solar panel">
    <rect x="${x}" y="${y}" width="118" height="44" rx="4" class="eq-panel-frame"/>${cells}
    ${covered?`<path d="M ${x+2} ${y+40} L ${x+58} ${y+3} L ${x+116} ${y+40} Z" class="eq-cover"/><text x="${x+59}" y="${y+34}" text-anchor="middle" class="eq-cover-label">COVERED</text>`:''}
    ${!covered&&sun>0.05?`<circle cx="${x+106}" cy="${y+9}" r="${4+sun*4}" class="eq-sun"/>`:''}
    ${plate(x,y+44,118,id,covered?'covered':`${shaded?'shade ':''}${Math.round(sun*100)}%`)}
  </g>`;
}
function batteryArt(x:number,y:number,id:string,soc:number,volts:number,amps:number):string{
  const caps=[0,1,2,3,4,5].map(i=>`<rect x="${x+18+i*15}" y="${y+7}" width="10" height="6" rx="2" class="eq-batt-cap"/>`).join('');
  return `<g class="eq eq-battery">
    <rect x="${x+4}" y="${y+10}" width="110" height="38" rx="5" class="eq-batt-case"/>
    <rect x="${x+4}" y="${y+10}" width="110" height="10" class="eq-batt-top"/>${caps}
    <rect x="${x+14}" y="${y+24}" width="90" height="15" rx="3" class="eq-batt-label"/>
    <text x="${x+59}" y="${y+35}" text-anchor="middle" class="eq-batt-text">${id} · 12V</text>
    <rect x="${x+14}" y="${y+41}" width="90" height="5" rx="2.5" class="eq-soc-bg"/>
    <rect x="${x+14}" y="${y+41}" width="${Math.max(0,Math.min(90,soc*0.9)).toFixed(0)}" height="5" rx="2.5" class="eq-soc ${soc<30?'is-low':''}"/>
    ${plate(x,y+49,118,id,`${Math.round(soc)}%`)}
  </g>`;
}
function controllerArt(r:LabResult,s:LabSettings):string{
  const charging=r.chargeAmps>0.05;
  const pvOn=r.panel1Amps>0.05||r.panel2Amps>0.05;
  const led=(cx:number,on:boolean,cls:string,label:string)=>`<circle cx="${cx}" cy="66" r="5" class="eq-led ${cls} ${on?'is-on':''}"/><text x="${cx}" y="80" text-anchor="middle" class="eq-led-label">${label}</text>`;
  return `<g class="eq eq-controller">
    <rect x="176" y="8" width="164" height="76" rx="9" class="eq-ctrl-case"/>
    ${[0,1,2,3,4,5,6,7].map(i=>`<rect x="${184+i*19}" y="12" width="9" height="14" rx="2" class="eq-fin"/>`).join('')}
    <rect x="196" y="30" width="92" height="30" rx="4" class="eq-lcd"/>
    <text x="242" y="44" text-anchor="middle" class="eq-lcd-main">${r.chargeAmps>0.05||r.panel1Amps>0.05?r.volts['cb+'].toFixed(1)+'V':'--.-V'} ${charging?r.chargeAmps+'A':'—'}</text>
    <text x="242" y="56" text-anchor="middle" class="eq-lcd-sub">${s.controller.toUpperCase()} · max ${RIG.controllerMaxPvV}V PV</text>
    ${led(306,pvOn,'is-pv','PV')}${led(324,charging,'is-charge','CHG')}
    <text x="258" y="93" text-anchor="middle" class="eq-title-dark">C-01 controller</text>
  </g>`;
}
function fuseArt(s:LabSettings):string{
  const blown=s.fuseBlown, none=s.fuseRatingA===0;
  return `<g class="eq eq-fuse" data-equipment="fuse" role="button" tabindex="0" aria-label="F1 fuse ${blown?'blown, tap to replace same rating':none?'no fuse fitted':s.fuseRatingA+' amps fitted'}">
    <rect x="180" y="142" width="68" height="30" rx="6" class="eq-holder"/>
    <rect x="188" y="150" width="10" height="14" class="eq-clip"/><rect x="230" y="150" width="10" height="14" class="eq-clip"/>
    ${none?`<text x="214" y="162" text-anchor="middle" class="eq-none">NO FUSE</text>`:
    `<rect x="196" y="151" width="36" height="12" rx="6" class="eq-glass ${blown?'is-blown':''}"/>
     ${blown?`<path d="M198 157 H210 M218 157 H230" class="eq-element is-blown"/><circle cx="214" cy="157" r="4" class="eq-scorch"/>`:`<path d="M198 157 Q206 151 214 157 T230 157" class="eq-element"/>`}`}
    ${plate(176,174,76,'F1',blown?'BLOWN':none?'empty':`${s.fuseRatingA}A`)}
  </g>`;
}
function switchArt(s:LabSettings):string{
  const closed=s.switchClosed;
  return `<g class="eq eq-switch" data-equipment="switch" role="button" tabindex="0" aria-label="S1 switch ${closed?'closed':'open'}, tap to ${closed?'open':'close'}">
    <rect x="292" y="140" width="68" height="32" rx="6" class="eq-holder"/>
    <circle cx="308" cy="164" r="5" class="eq-pivot"/><circle cx="344" cy="164" r="5" class="eq-pivot"/>
    <line x1="308" y1="164" x2="${closed?344:336}" y2="${closed?164:146}" class="eq-lever"/>
    <circle cx="${closed?344:336}" cy="${closed?164:146}" r="7" class="eq-knob"/>
    <text x="326" y="152" text-anchor="middle" class="eq-switch-state">${closed?'ON':'OFF'}</text>
    ${plate(288,174,76,'S1',closed?'closed':'open')}
  </g>`;
}
function lampArt(x:number,y:number,id:string,lamp:LabResult['lamp1']):string{
  const glow=lamp.lit?0.25+lamp.brightnessPct/130:0;
  return `<g class="eq eq-lamp">
    ${lamp.lit?`<circle cx="${x+59}" cy="${y+24}" r="${24+lamp.brightnessPct*0.14}" class="eq-glow" opacity="${glow.toFixed(2)}"/>`:''}
    <path d="M ${x+42} ${y+38} C ${x+34} ${y+18} ${x+44} ${y+4} ${x+59} ${y+4} C ${x+74} ${y+4} ${x+84} ${y+18} ${x+76} ${y+38} Z" class="eq-bulb ${lamp.lit?'is-lit':''}"/>
    <path d="M ${x+50} ${y+34} L ${x+54} ${y+20} L ${x+59} ${y+28} L ${x+64} ${y+20} L ${x+68} ${y+34}" class="eq-filament ${lamp.lit?'is-lit':''}"/>
    <rect x="${x+48}" y="${y+38}" width="22" height="9" rx="2" class="eq-screwbase"/>
    ${plate(x,y+50,118,`${id} 6W`,lamp.lit?`${lamp.brightnessPct}%`:'dark')}
  </g>`;
}
function inverterArt(r:LabResult,s:LabSettings):string{
  const on=r.inverterOn;
  return `<g class="eq eq-inverter">
    <rect x="176" y="232" width="164" height="62" rx="9" class="eq-inv-case"/>
    ${[0,1,2,3,4].map(i=>`<rect x="${184+i*13}" y="238" width="7" height="42" rx="2" class="eq-fin"/>`).join('')}
    <circle cx="282" cy="258" r="19" class="eq-fan-ring"/>
    <g class="eq-fan ${on?'is-spinning':''}">${[0,60,120,180,240,300].map(a=>`<path d="M282 258 L282 243 Q290 248 286 256 Z" transform="rotate(${a} 282 258)"/>`).join('')}</g>
    <circle cx="282" cy="258" r="4" class="eq-fan-hub"/>
    <rect x="308" y="242" width="24" height="24" rx="4" class="eq-socket"/>
    <circle cx="316" cy="252" r="2.5" class="eq-socket-hole"/><circle cx="324" cy="252" r="2.5" class="eq-socket-hole"/>
    <circle cx="320" cy="274" r="4" class="eq-led is-charge ${on?'is-on':''}"/>
    ${plate(176,290,164,'I-01 inverter',on?`${s.inverterLoadW}W · DC ${r.inverterDcAmps}A`:'isolated · off')}
  </g>`;
}

function benchSvg(): string {
  const s = st!;
  const r = solveLab(boardWires(), s.settings);
  const boardTerms = new Set(boardTerminals());
  const wires = s.wires.filter((w) => boardTerms.has(w.a) && boardTerms.has(w.b)).map((wire, i) => {
    const [x1, y1] = posOf(wire.a); const [x2, y2] = posOf(wire.b);
    const mx = (x1 + x2) / 2; const my = (y1 + y2) / 2;
    const dx = x2 - x1; const dy = y2 - y1; const len = Math.hypot(dx, dy) || 1;
    const bow = Math.min(46, len * 0.22) + (i % 3) * 9;
    const cx = mx + (-dy / len) * bow * (my < 182 ? -1 : 1);
    const cy = my + (dx / len) * bow * (my < 182 ? -1 : 1);
    const d = `M ${x1} ${y1} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2} ${y2}`;
    const amps = Math.abs(r.wireAmps[wire.id] ?? 0);
    return `<path class="lab-wire-halo" d="${d}" fill="none" stroke-linecap="round" />
    <path class="lab-wire" data-wire="${wire.id}" d="${d}" stroke="${WIRE_HEX[wire.colour]}" stroke-width="${amps > 0.05 ? 7.5 : 6}" fill="none" stroke-linecap="round"><title>${esc(TERMINAL_LABELS[wire.a])} to ${esc(TERMINAL_LABELS[wire.b])} — measure current in amps mode, or tap with Remove tool</title></path>
    <path class="lab-wire-shine" d="${d}" fill="none" stroke-linecap="round" />
    <path class="lab-wire-hit" data-wire="${wire.id}" d="${d}" stroke="transparent" stroke-width="24" fill="none" />`;
  }).join("");
  const equipment = s.board !== "solar" ? boardArt(s.board, r as unknown as Record<string, unknown>, s.settings) : [
    panelArt(8,8,'P-01',r,s.settings), panelArt(8,104,'P-02',r,s.settings),
    controllerArt(r,s.settings),
    batteryArt(392,8,'B-01',s.settings.soc1,r.volts['b1+'],r.battery1Amps),
    batteryArt(392,104,'B-02',s.settings.soc2,r.volts['b2+'],r.battery2Amps),
    fuseArt(s.settings), switchArt(s.settings),
    lampArt(392,200,'L1',r.lamp1), lampArt(392,282,'L2',r.lamp2),
    inverterArt(r,s.settings),
  ].join('');
  const probeLead=(t:TerminalId|null,colour:string)=>{
    if(!t) return '';
    const [x,y]=posOf(t);
    return `<path d="M ${x} ${y} Q ${Math.min(520,x+90)} ${Math.min(356,y+90)} 524 360" class="eq-probe-lead" stroke="${colour}"/>
      <g transform="rotate(35 ${x} ${y})"><rect x="${x-4}" y="${y-26}" width="8" height="22" rx="4" fill="${colour}" class="eq-probe-handle"/><path d="M ${x} ${y-4} L ${x} ${y+2}" class="eq-probe-tip"/></g>`;
  };
  const terminals = boardTerminals().map((t) => {
    const [x, y] = posOf(t);
    const plus = t.endsWith("+"); const minus = t.endsWith("-");
    const sel = s.selected === t;
    return `<g class="lab-terminal ${sel ? "is-selected" : ""}" data-terminal="${t}" role="button" tabindex="0" aria-label="Terminal ${esc(TERMINAL_LABELS[t])}">
      <circle cx="${x}" cy="${y}" r="26" class="lab-term-hit" />
      <circle cx="${x}" cy="${y}" r="12" class="lab-term ${plus ? "is-plus" : minus ? "is-minus" : "is-contact"}" />
      ${plus || minus ? `<text x="${x}" y="${y+5}" text-anchor="middle" class="lab-term-sign">${plus ? "+" : "−"}</text>` : `<circle cx="${x}" cy="${y}" r="3.5" class="lab-term-dot" />`}
      ${s.board === "solar" && /^(p1|p2|b1|b2|l1|l2|i)[+-]$|^(f1|s1)[ab]$/.test(t) ? "" : `<text x="${x + (LABEL_OFF[t]?.[0] ?? 0)}" y="${y + (LABEL_OFF[t]?.[1] ?? -19)}" text-anchor="${LABEL_OFF[t]?.[2] ?? "middle"}" class="lab-term-label">${esc(({ "pcpv+":"PV+","pcpv-":"PV−","pco+":"OUT+","pco-":"OUT−","float-a":"Float a","float-b":"Float b","pump+":"Pump+","pump-":"Pump−","src-l":"L","src-n":"N","src-pe":"PE","brk-in":"In","brk-out":"Out","rcd-l-in":"L in","rcd-n-in":"N in","rcd-l-out":"L out","rcd-n-out":"N out","sock-l":"L","sock-n":"N","sock-pe":"PE","hlamp-l":"L","hlamp-n":"N","stop-a":"a","stop-b":"b","start-a":"a","start-b":"b","coil-a":"Coil a","coil-b":"Coil b","cont-in":"In","cont-out":"Out","ovl-in":"In","ovl-out":"Out","motor+":"M+","motor-":"M−","f1a":"F1 a","f1b":"F1 b","aux-a":"Aux a","aux-b":"Aux b" } as Partial<Record<TerminalId,string>>)[t] ?? TERMINAL_LABELS[t])}</text>`}
    </g>`;
  }).join("");
  return `<svg class="lab-svg" viewBox="0 0 528 364" style="width:${s.zoom}%" role="application" aria-label="Free-connect practice bench with real equipment. Tap two terminals to place a wire."><defs><radialGradient id="eq-glow-grad"><stop offset="0%" stop-color="#ffe082"/><stop offset="100%" stop-color="#ffe082" stop-opacity="0"/></radialGradient></defs>${wires}${equipment}${probeLead(s.red,'#c62828')}${probeLead(s.black,'#212121')}${terminals}</svg>`;
}

function achievementsHtml(): string {
  const s = st!;
  if (s.board !== "solar") {
    return `<ol class="sim-tasks">${BOARD_TASKS[s.board].map((label) => `<li><span aria-hidden="true">○</span> ${esc(label)}</li>`).join("")}</ol>`;
  }
  const items: Array<[string, string]> = [
    ["lit", "Wire a lamp circuit that lights (fuse in + lead)"],
    ["charge", "Wire panel → controller → battery and prove charging"],
    ["volts", "Place meter probes and measure volts"],
    ["amps", "Measure current in a wire (series)"],
    ["fault", "Survive a fault: read the stop, fix the cause"],
  ];
  return `<ol class="sim-tasks">${items.map(([id, label]) => `<li class="${s.achievements[id] ? "is-done" : ""}"><span aria-hidden="true">${s.achievements[id] ? "✓" : "○"}</span> ${esc(label)}</li>`).join("")}</ol>`;
}

export function renderFreeLab(container: HTMLElement): void {
  if (!st) st = fresh();
  const s = st;
  if (!s.gatePassed) {
    container.innerHTML = `
    <section class="page page-simulator">
      <div class="page-header"><span class="eyebrow"><span class="eyebrow-part">Free-connect lab</span><span class="eyebrow-part">Theory before touch</span></span>
      <h1>Connect it yourself</h1><p class="page-sub">Full benches: solar, pump + tank, house practice board, motor starter. You place every wire. First, the gate.</p></div>
      ${prototypeWarning(true)}
      <section class="sim-gate"><h2>Understand first</h2><p class="lab-build">Lab build ${esc(LAB_BUILD_STAMP)} · <span data-vp>viewport …</span></p>
      ${GATE.map((q, qi) => `<fieldset class="sim-question"><legend>${qi + 1}. ${esc(q.q)}</legend>
        ${q.options.map((o, oi) => `<label class="sim-option${s.checked && oi === q.correct ? " is-correct" : ""}${s.checked && s.answers[q.id] === oi && oi !== q.correct ? " is-wrong" : ""}"><input type="radio" name="${q.id}" value="${oi}" data-gate="${q.id}" ${s.answers[q.id] === oi ? "checked" : ""} /><span>${esc(o)}</span></label>`).join("")}
        ${s.checked ? `<p class="sim-why">${esc(q.why)}</p>` : ""}</fieldset>`).join("")}
      <label class="sim-option sim-safety"><input type="checkbox" data-gate-safety ${s.safety ? "checked" : ""} /><span><strong>Safety gate:</strong> I will check polarity and fuse rating before energising, cover panels while wiring PV, and stop on any unexpected reading.</span></label>
      <button type="button" class="btn btn-block" data-lab="unlock">Check answers and open the lab</button>
      ${s.feedback ? `<p class="sim-feedback" role="status">${esc(s.feedback)}</p>` : ""}
      </section>
      <p><a href="#/simulator">← Guided benches</a></p>
    </section>`;
    wireGate(container);
    return;
  }

  const r = solveLab(boardWires(), s.settings);
  // Fuse consequence is state, not just a message.
  const events = [...r.events];
  const stopEvent = events.find((e) => e.kind === "stop");
  container.innerHTML = `
  <section class="page page-simulator">
    <div class="page-header"><span class="eyebrow"><span class="eyebrow-part">Free-connect lab</span><span class="eyebrow-part">You wire it</span></span>
    <h1>Connect it yourself</h1><p class="page-sub">Tap terminal → terminal (or drag) to place wires. Wrong connections have real consequences here, so they don't on real kit.</p></div>
    ${prototypeWarning(true)}
    <p class="sim-rotate-hint">Tip: turn your phone sideways — instructions and bench side by side.</p>
    <div class="sim-layout sim-layout-lab">
      <aside class="sim-instructions" aria-label="Lab instructions">
        <p class="sim-bench-nav"><a href="#/simulator">← Guided benches</a> · <a href="#/jobs">Jobs</a></p>
        <h2>Your bench, your wiring</h2>
        <div class="lab-boards" role="group" aria-label="Lab board">
          ${BOARDS.map((b) => `<button type="button" class="sim-chip-btn${s.board === b.id ? " is-active" : ""}" data-lab="board" data-board="${b.id}" aria-pressed="${s.board === b.id}" title="${esc(b.course)}">${esc(b.title)}</button>`).join("")}
        </div>
        <p class="sim-note">${esc(BOARDS.find((b) => b.id === s.board)?.course ?? "")}</p>
        ${achievementsHtml()}
        <p class="sim-note lab-status" role="status">${esc(s.selected ? `${TERMINAL_LABELS[s.selected]} selected — tap the other terminal to place the ${s.colour} wire.` : s.feedback)}</p>
        ${s.presetTask ? `<p class="sim-feedback">${esc(s.presetTask)}</p>` : ""}
        <h3>Start from a job</h3>
        <div class="lab-presets">${LAB_PRESETS.filter((p) => s.board === "solar" ? !["pump","house","motor"].includes(p.id) : p.id === s.board).map((p) => `<button type="button" class="sim-chip-btn" data-lab="preset" data-preset="${p.id}">${esc(p.title)}</button>`).join("")}
        ${s.board === "solar" ? `<button type="button" class="sim-chip-btn" data-lab="fault">Seed a random fault</button>` : ""}
        <button type="button" class="sim-chip-btn" data-lab="clear">Clear all wires</button></div>
        <h3>Evidence log</h3>
        ${s.log.length ? `<ol class="sim-log">${s.log.map((l) => `<li>${esc(l)}</li>`).join("")}</ol>` : `<p class="sim-empty">Readings and events build here.</p>`}
        <p class="sim-claim">${esc(SIMULATOR_CLAIM)}</p>
        <p class="lab-build">Lab build ${esc(LAB_BUILD_STAMP)} · <span data-vp>viewport …</span></p>
      </aside>
      <div class="sim-bench lab-bench">
        <div class="sim-bench-scroll">
          ${stopEvent || s.stop ? `<div class="sim-stop" role="alert" data-sim-stop><strong>STOP</strong><p>${esc((s.stop ?? stopEvent!.message).replace(/^STOP — /,""))}</p></div>` : ""}
          ${events.filter((e) => e.kind === "warn").map((e) => `<p class="sim-feedback" role="status">${esc(e.message)}</p>`).join("")}
          <div class="lab-tools" role="group" aria-label="Bench tools">
            ${([["wire", "Wire"], ["red", "Red probe"], ["black", "Black probe"], ["remove", "Remove"]] as Array<[Tool, string]>).map(([tool, label]) => `<button type="button" class="sim-chip-btn${s.tool === tool ? " is-active" : ""}" data-lab="tool" data-tool="${tool}" aria-pressed="${s.tool === tool}">${label}</button>`).join("")}
            <span class="lab-zoom-inline"><button type="button" class="sim-chip-btn" data-lab="zoom-out" aria-label="Zoom bench out">−</button><span>${s.zoom}%</span><button type="button" class="sim-chip-btn" data-lab="zoom-in" aria-label="Zoom bench in for bigger terminals">+</button></span>
            <span class="lab-colours" role="group" aria-label="Wire colour">${(Object.keys(WIRE_HEX) as WireColour[]).map((c) => `<button type="button" class="lab-colour${s.colour === c ? " is-active" : ""}" data-lab="colour" data-colour="${c}" style="background:${WIRE_HEX[c]}" aria-label="${c} wire" aria-pressed="${s.colour === c}"></button>`).join("")}</span>
          </div>
          <div class="lab-zoom-wrap">${benchSvg()}</div>
          <p class="sim-note lab-live">Live: ${s.board === "pump" ? `pump ${r.pump.volts} V / ${r.pump.amps} A · flow ${r.pump.flowLMin} L/min at ${s.settings.headM} m head · tank ${Math.round(s.settings.tankLevelPct)}%` : s.board === "house" ? `socket ${r.house.socketVolts} V / ${r.house.socketAmps} A · lamp ${r.house.lampLit ? "lit" : "dark"} · breaker ${r.house.breakerAmps} A` : s.board === "motor" ? `coil ${r.motor.coilVolts} V · contactor ${r.motor.contactorClosed ? "in" : "out"} · motor ${r.motor.motorAmps} A ${r.motor.running ? "running" : "stopped"}` : `B-01 ${r.volts["b1+"].toFixed(2)} V (${r.battery1Amps} A) · charge ${r.chargeAmps} A · L1 ${r.lamp1.volts} V / ${r.lamp1.amps} A · F1 ${r.fuseAmps} A · inverter DC ${r.inverterDcAmps} A`}. Practice values — assumptions below.</p>
        </div>
        <section class="sim-meter" aria-label="Virtual multimeter">
          <div class="sim-meter-display" data-meter-display aria-live="polite"><span class="sim-meter-value">${s.reading ? esc(s.reading.display) : "— — —"}</span><span class="sim-meter-mode">${esc(s.meterMode)}</span></div>
          <p class="sim-meter-why">${esc(s.reading ? s.reading.explanation : "Place red and black probes on terminals (probe tools above), choose a mode, measure. Amps: tap a wire to measure current in series.")}</p>
          <div class="sim-meter-modes">${(["volts", "amps", "ohms", "continuity", "off"] as MeterMode[]).map((m) => `<button type="button" class="sim-chip-btn${s.meterMode === m ? " is-active" : ""}" data-lab="meter-mode" data-mode="${m}" aria-pressed="${s.meterMode === m}">${m === "volts" ? "V" : m === "amps" ? "A" : m === "ohms" ? "Ω" : m === "continuity" ? "•)))" : "OFF"}</button>`).join("")}</div>
          <p class="sim-note">Probes: red ${s.red ? esc(TERMINAL_LABELS[s.red]) : "not placed"} · black ${s.black ? esc(TERMINAL_LABELS[s.black]) : "not placed"}</p>
          <button type="button" class="btn btn-block" data-lab="measure">Measure</button>
        </section>
          <div class="lab-controls">
            ${s.board === "solar" || s.board === "pump" ? `<label class="sim-range">Sun <strong>${Math.round(s.settings.sun * 100)}%</strong><input type="range" min="0" max="100" value="${Math.round(s.settings.sun * 100)}" data-lab-sun /></label>` : ""}
            ${s.board === "solar" || s.board === "pump" ? `<button type="button" class="sim-chip-btn${s.settings.panelCovered ? " is-active" : ""}" data-lab="cover" aria-pressed="${s.settings.panelCovered}">${s.settings.panelCovered ? "Covered ✓" : "Cover panels"}</button>` : ""}
            ${s.board === "solar" ? `<button type="button" class="sim-chip-btn" data-lab="controller">C-01 ${s.settings.controller.toUpperCase()} ⇄</button>` : ""}
            ${s.board !== "house" ? `<label class="sim-select-label">F1 fuse<select data-lab-fuse>
              ${[0, 1, 3, 10, 30, 63, 100].map((a) => `<option value="${a}" ${s.settings.fuseRatingA === a ? "selected" : ""}>${a === 0 ? "No fuse fitted" : `${a} A`}</option>`).join("")}
            </select></label>` : ""}
            ${s.board !== "house" && s.settings.fuseBlown ? `<button type="button" class="btn btn-secondary" data-lab="replace-fuse">Replace blown F1 (same rating)</button>` : ""}
            ${s.board === "solar" ? `<button type="button" class="sim-chip-btn${s.settings.switchClosed ? " is-active" : ""}" data-lab="switch" aria-pressed="${s.settings.switchClosed}">S1: ${s.settings.switchClosed ? "closed" : "open"}</button>` : ""}
            ${s.board === "solar" ? `<label class="sim-select-label">I-01 load<select data-lab-inverter>
              ${[0, 100, 500, 800].map((w) => `<option value="${w}" ${s.settings.inverterLoadW === w ? "selected" : ""}>${w} W</option>`).join("")}
            </select></label>` : ""}
            ${s.board === "solar" || s.board === "pump" ? `<button type="button" class="btn btn-secondary" data-lab="advance">Advance 30m</button>` : ""}
            ${s.board === "pump" ? `
            <label class="sim-range">Head <strong>${s.settings.headM} m</strong><input type="range" min="0" max="60" value="${s.settings.headM}" data-lab-head /></label>
            <label class="sim-range">Tank <strong>${Math.round(s.settings.tankLevelPct)}%</strong><input type="range" min="0" max="100" value="${Math.round(s.settings.tankLevelPct)}" data-lab-tank /></label>
            <button type="button" class="sim-chip-btn${s.settings.sourceDry ? " is-active" : ""}" data-lab="dry" aria-pressed="${s.settings.sourceDry}">Source ${s.settings.sourceDry ? "DRY" : "has water"}</button>
            <label class="sim-select-label">Pump cable<select data-lab-pumpcable>
              ${[[0.2, "Short, thick"], [1.5, "Long"], [4, "Long + thin"]].map(([v, label]) => `<option value="${v}" ${s.settings.pumpCableOhm === v ? "selected" : ""}>${label}</option>`).join("")}
            </select></label>` : ""}
            ${s.board === "house" ? `
            <label class="sim-select-label">Socket load<select data-lab-houseload>
              ${[0, 500, 2000, 4000].map((w) => `<option value="${w}" ${s.settings.houseLoadW === w ? "selected" : ""}>${w} W</option>`).join("")}
            </select></label>
            <button type="button" class="sim-chip-btn${s.settings.earthFault ? " is-active" : ""}" data-lab="earth-fault" aria-pressed="${s.settings.earthFault}">Earth fault ${s.settings.earthFault ? "seeded" : "none"}</button>
            <button type="button" class="btn btn-secondary" data-lab="reset-protection">Reset breaker + RCD</button>` : ""}
            ${s.board === "motor" ? `
            <button type="button" class="sim-chip-btn${s.settings.startPressed ? " is-active" : ""}" data-lab="start" aria-pressed="${s.settings.startPressed}">START ${s.settings.startPressed ? "pressed" : "released"}</button>
            <button type="button" class="sim-chip-btn${s.settings.stopPressed ? " is-active" : ""}" data-lab="stop-btn" aria-pressed="${s.settings.stopPressed}">STOP ${s.settings.stopPressed ? "pressed" : "released"}</button>
            <label class="sim-range">Motor load <strong>${s.settings.motorLoadPct}%</strong><input type="range" min="0" max="150" value="${s.settings.motorLoadPct}" data-lab-motorload /></label>
            <button type="button" class="btn btn-secondary" data-lab="reset-overload">Reset overload</button>` : ""}
          </div>
      </div>
    </div>
    <details class="sim-assumptions"><summary>Practice values and assumptions</summary><ul>${PRACTICE_ASSUMPTIONS.map((a) => `<li>${esc(a)}</li>`).join("")}<li>Free-lab wires are short practice leads; long cable runs drop more volts (Job 2). Inverter efficiency 85% practice value; isolated load only, never grid or house wiring.</li></ul></details>
  </section>`;
  wireLab(container);
}

function rerender(container: HTMLElement): void {
  // Achievement + fuse-blow state transitions from the solved circuit.
  const s = st!;
  const r = solveLab(boardWires(), s.settings);
  s.settings.contactorHeld = r.motor.contactorClosed && !s.settings.stopPressed;
  if (r.lamp1.lit || r.lamp2.lit) s.achievements.lit = true;
  if (r.chargeAmps > 0.2) s.achievements.charge = true;
  if (r.events.some((e) => e.kind === "stop")) s.achievements.fault = true;
  if (!s.settings.breakerTripped && r.house.breakerAmps > 16) { s.settings.breakerTripped = true; s.log = [...s.log.slice(-11), `Breaker tripped at about ${r.house.breakerAmps} A (16 A practice)`]; }
  if (!s.settings.rcdTripped && s.settings.earthFault && Math.abs(r.house.socketVolts) > 50) { s.settings.rcdTripped = true; s.log = [...s.log.slice(-11), "RCD tripped on earth fault"]; }
  if (!s.settings.overloadTripped && r.motor.motorAmps > 8) { s.settings.overloadTripped = true; s.log = [...s.log.slice(-11), `Overload tripped at about ${r.motor.motorAmps} A (8 A practice FLA)`]; }
  if (!s.settings.fuseBlown && s.settings.fuseRatingA > 0 && r.fuseAmps > s.settings.fuseRatingA) {
    s.settings.fuseBlown = true;
    s.log = [...s.log.slice(-11), `F1 blew at about ${r.fuseAmps} A (fuse ${s.settings.fuseRatingA} A)`];
  }
  renderFreeLab(container);
}

function placeWire(container: HTMLElement, a: TerminalId, b: TerminalId): void {
  const s = st!;
  if (a === b) { s.feedback = "Same terminal twice is not a wire. Tap a different terminal."; s.selected = null; return rerender(container); }
  if (s.wires.some((w) => (w.a === a && w.b === b) || (w.a === b && w.b === a))) {
    s.feedback = "That wire already exists. Remove it first if you want to move it."; s.selected = null; return rerender(container);
  }
  s.wires.push({ id: `w${s.seq++}`, a, b, colour: s.colour });
  s.selected = null;
  const pvWired = s.wires.some((w) => ["cpv+", "cpv-"].includes(w.a) || ["cpv+", "cpv-"].includes(w.b));
  const battWired = s.wires.some((w) => ["cb+", "cb-"].includes(w.a) || ["cb+", "cb-"].includes(w.b));
  if (pvWired && !battWired && !s.settings.panelCovered && !s.pvBeforeBatteryWarned) {
    s.pvBeforeBatteryWarned = true;
    s.stop = "STOP — panel reaching C-01 before the battery. On this practice rig C-01 must see B-01 first so it knows the system voltage. Cover the panels, remove PV wires, connect battery first. (Manual decides on real kit.)";
  } else {
    s.stop = null;
    s.feedback = `Wire placed: ${TERMINAL_LABELS[a]} → ${TERMINAL_LABELS[b]}. Read the bench — did it do what you predicted?`;
  }
  rerender(container);
}

function terminalTap(container: HTMLElement, t: TerminalId): void {
  const s = st!;
  if (s.tool === "red") { s.red = t; s.feedback = `Red probe on ${TERMINAL_LABELS[t]}.`; return rerender(container); }
  if (s.tool === "black") { s.black = t; s.feedback = `Black probe on ${TERMINAL_LABELS[t]}.`; return rerender(container); }
  if (s.tool === "remove") { s.feedback = "Remove tool: tap a wire itself to take it out."; return rerender(container); }
  if (!s.selected) { s.selected = t; return rerender(container); }
  placeWire(container, s.selected, t);
}

function wireGate(container: HTMLElement): void {
  const s = st!;
  container.querySelectorAll<HTMLInputElement>("[data-gate]").forEach((input) => input.addEventListener("change", () => { s.answers[input.dataset.gate!] = Number(input.value); }));
  container.querySelector<HTMLInputElement>("[data-gate-safety]")?.addEventListener("change", (e) => { s.safety = (e.target as HTMLInputElement).checked; });
  container.querySelector<HTMLButtonElement>("[data-lab='unlock']")?.addEventListener("click", () => {
    s.checked = true;
    const ok = GATE.every((q) => s.answers[q.id] === q.correct);
    if (ok && s.safety) {
      s.gatePassed = true;
      try { window.localStorage.setItem(GATE_KEY, "passed"); } catch { /* ignore */ }
      s.feedback = "Gate passed. Bench is yours — wire it yourself.";
    } else s.feedback = ok ? "Theory passed. Confirm the safety gate." : "Not yet — read the why under each question.";
    renderFreeLab(container);
    // The gate is scrolled down at unlock; the landscape bench locks
    // page scroll, so start it at the top or it stays clipped.
    if (s.gatePassed) requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
      document.querySelector(".content")?.scrollTo({ top: 0, left: 0 });
    });
  });
}

function wireLab(container: HTMLElement): void {
  const s = st!;
  let dragFrom: TerminalId | null = null;
  container.querySelectorAll<SVGGElement>("[data-terminal]").forEach((el) => {
    const t = el.dataset.terminal as TerminalId;
    el.addEventListener("pointerdown", (e) => { dragFrom = t; e.preventDefault(); });
    el.addEventListener("pointerup", () => {
      if (dragFrom && dragFrom !== t && s.tool === "wire") { const from = dragFrom; dragFrom = null; placeWire(container, from, t); }
      else { dragFrom = null; terminalTap(container, t); }
    });
    el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); terminalTap(container, t); } });
  });
  container.querySelectorAll<SVGGElement>("[data-equipment]").forEach((el) => {
    const act = () => {
      if (el.dataset.equipment === "switch") { s.settings.switchClosed = !s.settings.switchClosed; s.feedback = s.settings.switchClosed ? "S1 lever closed. Circuit live — read the bench." : "S1 lever open. Load isolated."; }
      if (el.dataset.equipment === "fuse") {
        if (s.settings.fuseBlown) { s.settings.fuseBlown = false; s.feedback = "Blown F1 pulled and replaced, same rating. If the fault remains it will blow again."; }
        else s.feedback = s.settings.fuseRatingA ? `F1 element intact, ${s.settings.fuseRatingA} A. Change rating in controls below.` : "F1 holder empty — fit a fuse in controls before energising.";
      }
      rerender(container);
    };
    el.addEventListener("click", act);
    el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); act(); } });
  });
  container.querySelectorAll<SVGPathElement>("[data-wire]").forEach((el) => {
    el.addEventListener("click", () => {
      const wire = s.wires.find((w) => w.id === el.dataset.wire);
      if (!wire) return;
      if (s.tool === "remove") {
        s.wires = s.wires.filter((w) => w.id !== wire.id);
        s.stop = null; s.feedback = `Wire removed: ${TERMINAL_LABELS[wire.a]} → ${TERMINAL_LABELS[wire.b]}.`;
        return rerender(container);
      }
      if (s.meterMode === "amps") {
        const r = solveLab(boardWires(), s.settings);
        const amps = r.wireAmps[wire.id] ?? 0;
        s.reading = { display: `${Math.abs(amps).toFixed(2)} A`, value: Math.abs(amps), unit: "A DC", beep: false, stop: null, explanation: `Current in series in the wire ${TERMINAL_LABELS[wire.a]} → ${TERMINAL_LABELS[wire.b]}. Direction ${amps >= 0 ? "as wired" : "opposite to the wire order"}. Current is measured in series — the meter becomes part of the circuit.` };
        s.achievements.amps = true;
        s.log = [...s.log.slice(-11), `${Math.abs(amps).toFixed(2)} A in ${TERMINAL_LABELS[wire.a]} → ${TERMINAL_LABELS[wire.b]}`];
        return rerender(container);
      }
      s.feedback = `Wire ${TERMINAL_LABELS[wire.a]} → ${TERMINAL_LABELS[wire.b]}. Use Remove tool to take it out, or amps mode + tap to measure its current.`;
      rerender(container);
    });
  });
  container.querySelector<HTMLInputElement>("[data-lab-sun]")?.addEventListener("input", (e) => {
    s.settings.sun = Number((e.target as HTMLInputElement).value) / 100;
    rerender(container);
    container.querySelector<HTMLInputElement>("[data-lab-sun]")?.focus({ preventScroll: true });
  });
  const bindSelect = (sel: string, apply: (v: string) => void) => container.querySelector<HTMLSelectElement>(sel)?.addEventListener("change", (e) => { apply((e.target as HTMLSelectElement).value); rerender(container); });
  const bindRange = (sel: string, apply: (v: number) => void) => container.querySelector<HTMLInputElement>(sel)?.addEventListener("input", (e) => { apply(Number((e.target as HTMLInputElement).value)); rerender(container); container.querySelector<HTMLInputElement>(sel)?.focus({ preventScroll: true }); });
  bindRange("[data-lab-head]", (v) => { s.settings.headM = v; });
  bindRange("[data-lab-tank]", (v) => { s.settings.tankLevelPct = v; });
  bindRange("[data-lab-motorload]", (v) => { s.settings.motorLoadPct = v; });
  bindSelect("[data-lab-pumpcable]", (v) => { s.settings.pumpCableOhm = Number(v); s.feedback = "Pump cable changed. Long thin cable drops volts before the pump — measure at the pump, not only at the controller."; });
  bindSelect("[data-lab-houseload]", (v) => { s.settings.houseLoadW = Number(v); s.feedback = Number(v) ? `Socket load ${v} W. Watch breaker amps.` : "Socket load off."; });
  bindSelect("[data-lab-fuse]", (v) => { s.settings.fuseRatingA = Number(v); s.settings.fuseBlown = false; s.feedback = Number(v) === 0 ? "No fuse fitted. Any short now has nothing to interrupt it." : `F1 fitted: ${v} A.`; });
  bindSelect("[data-lab-inverter]", (v) => { s.settings.inverterLoadW = Number(v); s.feedback = Number(v) ? `Isolated AC load ${v} W. Watch DC amps — and B-01 volts sag.` : "Inverter load off."; });

  container.querySelectorAll<HTMLButtonElement>("[data-lab]").forEach((button) => {
    button.addEventListener("click", () => {
      const action = button.dataset.lab!;
      if (action === "board") { s.board = button.dataset.board as BoardId; s.selected = null; s.red = null; s.black = null; s.stop = null; s.presetTask = ""; s.feedback = `${BOARDS.find((b) => b.id === s.board)?.title} board. Only this board is live — wires on other boards are parked and cannot affect it. Load the course preset or wire it yourself.`; }
      if (action === "dry") { s.settings.sourceDry = !s.settings.sourceDry; s.feedback = s.settings.sourceDry ? "Source dry. A pump running dry destroys seals — protection must stop it." : "Source has water again."; }
      if (action === "earth-fault") { s.settings.earthFault = !s.settings.earthFault; s.feedback = s.settings.earthFault ? "Earth fault seeded on the socket circuit. Watch the RCD." : "Earth fault cleared. Reset protection and retest."; }
      if (action === "reset-protection") { s.settings.breakerTripped = false; s.settings.rcdTripped = false; s.feedback = "Breaker and RCD reset. If the fault remains they will trip again — that is information."; }
      if (action === "start") { s.settings.startPressed = !s.settings.startPressed; s.feedback = s.settings.startPressed ? "START pressed. Coil should pull the contactor in." : "START released. If the seal-in aux is wired across START, the contactor holds itself in; if not, the motor stops — wire the latch."; }
      if (action === "stop-btn") { s.settings.stopPressed = !s.settings.stopPressed; s.feedback = s.settings.stopPressed ? "STOP pressed: control circuit broken, contactor drops." : "STOP released (NC contact closed again)."; }
      if (action === "reset-overload") { s.settings.overloadTripped = false; s.feedback = "Overload reset. Find why it tripped before restarting under load."; }
      if (action === "tool") s.tool = button.dataset.tool as Tool;
      if (action === "zoom-in") s.zoom = Math.min(200, s.zoom + 40);
      if (action === "zoom-out") s.zoom = Math.max(100, s.zoom - 40);
      if (action === "zoom-fit") s.zoom = 100;
      if (action === "colour") { s.colour = button.dataset.colour as WireColour; s.tool = "wire"; }
      if (action === "cover") s.settings.panelCovered = !s.settings.panelCovered;
      if (action === "controller") { s.settings.controller = s.settings.controller === "pwm" ? "mppt" : "pwm"; s.feedback = `C-01 swapped to ${s.settings.controller.toUpperCase()}. Same wiring — compare charge amps.`; }
      if (action === "switch") s.settings.switchClosed = !s.settings.switchClosed;
      if (action === "replace-fuse") { s.settings.fuseBlown = false; s.feedback = "F1 replaced, same rating. If the fault is still there it will blow again — that is information, not bad luck."; }
      if (action === "clear") { const terms = new Set(boardTerminals()); s.wires = s.wires.filter((w) => !(terms.has(w.a) && terms.has(w.b))); s.stop = null; s.presetTask = ""; s.feedback = "This board cleared. Every wire from here is yours."; }
      if (action === "advance") {
        const r = solveLab(boardWires(), s.settings);
        s.settings.soc1 = Math.min(100, Math.max(0, s.settings.soc1 + (r.battery1Amps * 0.5 / 60) * 100));
        s.settings.soc2 = Math.min(100, Math.max(0, s.settings.soc2 + (r.battery2Amps * 0.5 / 60) * 100));
        if (r.pump.flowLMin > 0) s.settings.tankLevelPct = Math.min(90, s.settings.tankLevelPct + r.pump.flowLMin * 30 / 10); // 1000 L practice tank; float stops pump at 90%
        s.feedback = `30 minutes pass. B-01 ${Math.round(s.settings.soc1)}% (was ${r.battery1Amps} A), B-02 ${Math.round(s.settings.soc2)}%${r.pump.flowLMin > 0 ? `, tank now ${Math.round(s.settings.tankLevelPct)}%` : ""}. Energy and water are flow over time.`;
      }
      if (action === "preset") {
        const p = LAB_PRESETS.find((x) => x.id === button.dataset.preset)!;
        s.settings = { ...DEFAULT_LAB, ...p.settings };
        s.wires = p.wires.map(([a, b, colour]) => ({ id: `w${s.seq++}`, a, b, colour }));
        s.presetTask = p.task; s.stop = null; s.selected = null;
        s.feedback = `${p.title} wired as a starting point. Change anything — remove wires, add P-02/B-02/L2, break it safely and read the consequences.`;
      }
      if (action === "fault") {
        const p = LAB_PRESETS.find((x) => x.id === "job3")!;
        s.settings = { ...DEFAULT_LAB, ...p.settings };
        s.wires = p.wires.map(([a, b, colour]) => ({ id: `w${s.seq++}`, a, b, colour }));
        const faults = ["blown fuse", "corroded terminal", "shaded panel", "open return", "reversed panel"] as const;
        const fault = faults[Math.floor(Math.random() * faults.length)];
        if (fault === "blown fuse") { s.wires.push({ id: `w${s.seq++}`, a: "b1+", b: "f1a", colour: "red" }, { id: `w${s.seq++}`, a: "f1b", b: "l2+", colour: "red" }, { id: `w${s.seq++}`, a: "l2-", b: "b1-", colour: "black" }); s.settings.fuseBlown = true; }
        if (fault === "corroded terminal") { s.wires.push({ id: `w${s.seq++}`, a: "b1+", b: "f1a", colour: "red" }, { id: `w${s.seq++}`, a: "f1b", b: "l2+", colour: "red" }, { id: `w${s.seq++}`, a: "l2-", b: "b1-", colour: "black" }); s.settings.corrodedOhm = 6; }
        if (fault === "shaded panel") s.settings.shaded = true;
        if (fault === "open return") s.wires = s.wires.filter((w) => w.a !== "l1-");
        if (fault === "reversed panel") s.wires = s.wires.map((w) => w.a === "p1+" ? { ...w, b: "cpv-" as TerminalId } : w.a === "p1-" ? { ...w, b: "cpv+" as TerminalId } : w);
        s.presetTask = "Customer report: something is dead, dim, or not charging. Half-split with probes, prove the cause with readings, repair by rewiring/replacing, retest under load.";
        s.feedback = "Fault seeded (not told which). Interview, look, measure — battery first.";
        s.stop = null;
      }
      if (action === "meter-mode") s.meterMode = button.dataset.mode as MeterMode;
      if (action === "measure") {
        if (s.meterMode === "off") { s.feedback = "Meter is OFF. Choose a mode and check lead sockets before probing."; return rerender(container); }
        if (!s.red || !s.black) { s.feedback = "Place both probes first: Red probe tool → tap terminal, Black probe tool → tap terminal."; return rerender(container); }
        const r = solveLab(boardWires(), s.settings);
        if (s.meterMode === "volts") {
          s.reading = meterVolts(r.volts[s.red], r.volts[s.black]);
          s.achievements.volts = true;
          s.log = [...s.log.slice(-11), `${s.reading.display} ${TERMINAL_LABELS[s.red]} → ${TERMINAL_LABELS[s.black]}`];
        } else if (s.meterMode === "amps") {
          const acrossBattery = (s.red === "b1+" && s.black === "b1-") || (s.red === "b1-" && s.black === "b1+");
          if (acrossBattery) { s.reading = meterAmpsAcrossBattery(s.settings.soc1); s.stop = s.reading.stop; s.achievements.fault = true; }
          else s.feedback = "Amps is series: tap a wire to measure the current flowing in it. Probing two points with the amps range is not a measurement.";
        } else {
          const liveV = Math.abs(r.volts[s.red] - r.volts[s.black]);
          const ohms = labResistance(boardWires(), s.settings, s.red, s.black);
          s.reading = meterOhms(ohms, liveV, s.meterMode);
          if (s.reading.stop) { s.stop = s.reading.stop; s.achievements.fault = true; }
          else s.log = [...s.log.slice(-11), `${s.reading.display} ${TERMINAL_LABELS[s.red]} → ${TERMINAL_LABELS[s.black]}`];
        }
      }
      rerender(container);
    });
  });
}
