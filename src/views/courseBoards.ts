// Course boards for the free-connect lab: Solar Water Pumping, House
// Wiring Basics (isolated practice board only) and Motor Control.
// Components are drawn as recognisable equipment, not boxes. All values
// are practice assumptions; see simulator/lab.ts.

import type { LabSettings, TerminalId } from "../simulator/lab";

export type BoardId = "solar" | "pump" | "house" | "motor";
export const BOARDS: Array<{ id: BoardId; title: string; course: string }> = [
  { id: "solar", title: "Solar bench", course: "Solar Installer + Battery/Inverter Service" },
  { id: "pump", title: "Pump bench", course: "Solar Water Pumping" },
  { id: "house", title: "House board", course: "House Wiring Basics — isolated practice only" },
  { id: "motor", title: "Motor starter", course: "Motor Control — low-voltage practice" },
];

export const BOARD_POS: Record<Exclude<BoardId, "solar">, Partial<Record<TerminalId, [number, number]>>> = {
  pump: {
    "p1+": [28, 82], "p1-": [106, 82],
    "pcpv+": [186, 40], "pcpv-": [186, 84], "pco+": [292, 40], "pco-": [292, 84],
    "float-a": [368, 62], "float-b": [424, 62],
    "b1+": [28, 196], "b1-": [106, 196],
    f1a: [186, 196], f1b: [242, 196],
    "pump+": [392, 300], "pump-": [464, 300],
  },
  house: {
    "src-l": [52, 70], "src-n": [52, 116], "src-pe": [52, 162],
    "brk-in": [176, 70], "brk-out": [242, 70],
    "rcd-l-in": [176, 150], "rcd-n-in": [176, 196], "rcd-l-out": [268, 150], "rcd-n-out": [268, 196],
    "sock-l": [404, 96], "sock-n": [464, 96], "sock-pe": [434, 150],
    "hlamp-l": [404, 272], "hlamp-n": [464, 272],
  },
  motor: {
    "b1+": [28, 82], "b1-": [106, 82],
    "stop-a": [186, 62], "stop-b": [242, 62],
    "start-a": [186, 140], "start-b": [242, 140],
    "coil-a": [330, 62], "coil-b": [330, 116],
    "cont-in": [186, 232], "cont-out": [242, 232],
    "ovl-in": [312, 232], "ovl-out": [368, 232],
    "motor+": [448, 262], "motor-": [448, 318],
    f1a: [28, 196], f1b: [106, 196],
    "aux-a": [300, 172], "aux-b": [356, 172],
  },
};

export const BOARD_TASKS: Record<BoardId, string[]> = {
  solar: [],
  pump: [
    "Wire P-01 → pump controller → float switch → pump. Prove flow.",
    "Raise the head. Flow falls — head is work the pump must do.",
    "Fill the tank: float opens, pump stops. That protects the tank.",
    "Seed dry-run / reversed polarity. Read the stop, fix the cause.",
  ],
  house: [
    "Isolated practice board ONLY — never live house or grid wiring.",
    "Wire source L → breaker → RCD → socket + lamp. N and PE too.",
    "Prove socket volts and PE continuity before calling it done.",
    "Seed an earth fault: RCD trips. Find why before resetting.",
  ],
  motor: [
    "Control first: B-01 → STOP (NC) → START (NO) → coil → B-01−.",
    "Power: B-01 → F1 → contactor → overload → motor. Seal-in aux across START holds the latch.",
    "STOP drops the contactor. Overload trip protects the motor.",
    "Low-voltage practice only — not 3-phase competence.",
  ],
};

type R = Record<string, any>;
function esc(v: string): string {
  return v.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
function plate(x: number, y: number, w: number, title: string, sub: string): string {
  return `<g class="eq-plate"><rect x="${x}" y="${y}" width="${w}" height="20" rx="5"/><text x="${x + w / 2}" y="${y + 14}" text-anchor="middle" class="eq-title">${esc(title)} · ${esc(sub)}</text></g>`;
}

export function pumpArt(r: R, s: LabSettings): string {
  const flow = r.pump?.flowLMin ?? 0;
  const level = Math.max(0, Math.min(100, s.tankLevelPct));
  const tankH = 86, waterH = (tankH * level) / 100;
  let cells = "";
  for (let row = 0; row < 2; row++) for (let col = 0; col < 5; col++)
    cells += `<rect x="${15 + col * 21}" y="${14 + row * 17}" width="18" height="14" rx="2" class="eq-cell" opacity="${0.45 + s.sun * 0.55}"/>`;
  return `
  <g class="eq"><rect x="8" y="8" width="118" height="44" rx="4" class="eq-panel-frame"/>${cells}
    <circle cx="114" cy="17" r="${4 + s.sun * 4}" class="eq-sun"/>${plate(8, 52, 118, "P-01 panel", `${Math.round(s.sun * 100)}% sun`)}</g>
  <g class="eq"><rect x="160" y="8" width="158" height="92" rx="9" class="eq-ctrl-case"/>
    <rect x="186" y="20" width="106" height="34" rx="4" class="eq-lcd"/>
    <text x="239" y="36" text-anchor="middle" class="eq-lcd-main">${flow > 0 ? flow.toFixed(1) + " L/min" : "0 L/min"}</text>
    <text x="239" y="49" text-anchor="middle" class="eq-lcd-sub">head ${s.headM} m · practice</text>
    <circle cx="196" cy="68" r="5" class="eq-led is-pv ${flow > 0 ? "is-on" : ""}"/>
    <text x="239" y="92" text-anchor="middle" class="eq-title-dark">Pump controller</text></g>
  <g class="eq"><rect x="352" y="8" width="92" height="${tankH}" rx="8" class="eq-tank"/>
    <rect x="356" y="${8 + tankH - waterH}" width="84" height="${waterH}" rx="5" class="eq-water"/>
    <line x1="396" y1="8" x2="396" y2="${34 + (100 - level) * 0.4}" class="eq-float-cord"/>
    <circle cx="396" cy="${40 + (100 - level) * 0.4}" r="9" class="eq-float-ball"/>
    ${plate(344, 98, 108, "Tank + float", `${Math.round(level)}%`)}</g>
  <g class="eq"><rect x="8" y="128" width="118" height="40" rx="5" class="eq-batt-case"/>
    <rect x="22" y="140" width="90" height="15" rx="3" class="eq-batt-label"/>
    <text x="67" y="151" text-anchor="middle" class="eq-batt-text">B-01 · 12V option</text>
    ${plate(8, 170, 118, "B-01 battery", `${Math.round(s.soc1)}%`)}</g>
  <g class="eq"><rect x="172" y="172" width="84" height="34" rx="6" class="eq-holder"/>
    <rect x="192" y="182" width="44" height="12" rx="6" class="eq-glass ${s.fuseBlown ? "is-blown" : ""}"/>
    ${plate(168, 208, 92, "F1 fuse", s.fuseBlown ? "BLOWN" : `${s.fuseRatingA}A`)}</g>
  <g class="eq"><path d="M 428 118 C 428 180 428 210 428 252" class="eq-pipe ${flow > 0 ? "is-flowing" : ""}"/>
    <rect x="352" y="238" width="152" height="96" rx="8" class="eq-well"/>
    <rect x="356" y="${s.sourceDry ? 318 : 262}" width="144" height="${s.sourceDry ? 12 : 68}" rx="5" class="eq-water ${s.sourceDry ? "is-dry" : ""}"/>
    <rect x="404" y="252" width="48" height="66" rx="20" class="eq-pump-body"/>
    ${[0, 1, 2, 3].map((i) => `<rect x="410" y="${262 + i * 13}" width="36" height="6" rx="3" class="eq-pump-fin"/>`).join("")}
    <circle cx="428" cy="252" r="7" class="eq-pump-outlet"/>
    ${plate(352, 336, 152, "Submersible pump", s.sourceDry ? "SOURCE DRY" : flow > 0 ? "pumping" : "idle")}</g>
  <text x="240" y="300" text-anchor="middle" class="eq-note">DC-direct: flow follows sun.</text>
  <text x="240" y="318" text-anchor="middle" class="eq-note">Battery option: pump after dark, more to maintain.</text>`;
}

export function houseArt(r: R, s: LabSettings): string {
  const sockV = Math.abs(r.house?.socketVolts ?? 0);
  const lit = r.house?.lampLit;
  return `
  <g class="eq"><rect x="8" y="30" width="92" height="150" rx="9" class="eq-inv-case"/>
    <rect x="24" y="46" width="60" height="30" rx="4" class="eq-lcd"/>
    <text x="54" y="65" text-anchor="middle" class="eq-lcd-main">230V~</text>
    <text x="54" y="196" text-anchor="middle" class="eq-title-dark">Isolated</text>
    <text x="54" y="210" text-anchor="middle" class="eq-title-dark">practice source</text>
    ${plate(0, 218, 108, "Source", "board only")}</g>
  <g class="eq"><rect x="150" y="30" width="150" height="92" rx="8" class="eq-consumer"/>
    <rect x="188" y="42" width="52" height="56" rx="5" class="eq-breaker"/>
    <rect x="206" y="${s.breakerTripped ? 66 : 48}" width="16" height="26" rx="3" class="eq-breaker-lever ${s.breakerTripped ? "is-tripped" : ""}"/>
    ${plate(158, 102, 134, "Breaker", s.breakerTripped ? "TRIPPED" : "16A practice")}</g>
  <g class="eq"><rect x="150" y="130" width="150" height="92" rx="8" class="eq-consumer"/>
    <rect x="192" y="142" width="64" height="44" rx="5" class="eq-rcd"/>
    <circle cx="224" cy="158" r="8" class="eq-rcd-test"/><text x="224" y="180" text-anchor="middle" class="eq-sub">TEST</text>
    ${plate(158, 202, 134, "RCD", s.rcdTripped ? "TRIPPED" : "earth-fault guard")}</g>
  <g class="eq"><rect x="372" y="52" width="124" height="92" rx="10" class="eq-socket-face"/>
    <circle cx="404" cy="96" r="7" class="eq-socket-hole"/><circle cx="464" cy="96" r="7" class="eq-socket-hole"/>
    <circle cx="434" cy="70" r="7" class="eq-socket-hole"/>
    ${plate(372, 146, 124, "Socket", sockV > 50 ? `${Math.round(sockV)}V` : "dead")}</g>
  <g class="eq">${lit ? `<circle cx="434" cy="248" r="42" class="eq-glow" opacity="0.7"/>` : ""}
    <path d="M 416 268 C 408 242 420 226 434 226 C 448 226 460 242 452 268 Z" class="eq-bulb ${lit ? "is-lit" : ""}"/>
    <rect x="424" y="268" width="20" height="9" rx="2" class="eq-screwbase"/>
    ${plate(372, 284, 124, "Ceiling lamp", lit ? "lit" : "dark")}</g>
  <text x="220" y="268" text-anchor="middle" class="eq-note">L brown · N blue · PE green/yellow (practice colours)</text>
  <text x="220" y="286" text-anchor="middle" class="eq-note">Never live house wiring. Prove dead first.</text>
  <text x="220" y="322" text-anchor="middle" class="eq-note">Load ${s.houseLoadW}W practice</text>`;
}

export function motorArt(r: R, s: LabSettings): string {
  const running = r.motor?.running;
  const closed = r.motor?.contactorClosed;
  return `
  <g class="eq"><rect x="8" y="30" width="118" height="40" rx="5" class="eq-batt-case"/>
    <rect x="22" y="42" width="90" height="15" rx="3" class="eq-batt-label"/>
    <text x="67" y="53" text-anchor="middle" class="eq-batt-text">B-01 · control 12V</text>
    ${plate(8, 104, 118, "B-01 supply", `${Math.round(s.soc1)}%`)}</g>
  <g class="eq"><circle cx="214" cy="62" r="24" class="eq-stop-btn ${s.stopPressed ? "is-pressed" : ""}"/>
    <text x="214" y="67" text-anchor="middle" class="eq-btn-label">STOP</text>
    ${plate(164, 92, 100, "STOP NC", s.stopPressed ? "pressed" : "closed")}</g>
  <g class="eq"><circle cx="214" cy="140" r="22" class="eq-start-btn ${s.startPressed ? "is-pressed" : ""}"/>
    <text x="214" y="145" text-anchor="middle" class="eq-btn-label">START</text>
    ${plate(164, 168, 100, "START NO", s.startPressed ? "pressed" : "open")}</g>
  <g class="eq"><rect x="292" y="30" width="96" height="104" rx="8" class="eq-contactor"/>
    ${[0, 1, 2, 3].map((i) => `<rect x="${302 + i * 20}" y="40" width="12" height="44" rx="3" class="eq-coil-winding"/>`).join("")}
    <rect x="306" y="92" width="68" height="18" rx="4" class="eq-armature ${closed ? "is-in" : ""}"/>
    ${plate(288, 138, 104, "Contactor", closed ? "PULLED IN" : "dropped out")}</g>
  <g class="eq"><rect x="160" y="196" width="104" height="62" rx="8" class="eq-contactor"/>
    <line x1="186" y1="232" x2="${closed ? 242 : 232}" y2="${closed ? 232 : 212}" class="eq-lever"/>
    ${plate(160, 262, 104, "Main contact", closed ? "closed" : "open")}</g>
  <g class="eq"><rect x="292" y="196" width="96" height="62" rx="8" class="eq-overload"/>
    <circle cx="340" cy="222" r="16" class="eq-dial"/><line x1="340" y1="222" x2="352" y2="212" class="eq-dial-needle"/>
    ${plate(288, 262, 104, "Overload", s.overloadTripped ? "TRIPPED" : "set to FLA")}</g>
  <g class="eq"><rect x="408" y="216" width="96" height="84" rx="16" class="eq-motor-body"/>
    ${[0, 1, 2, 3, 4].map((i) => `<rect x="${418 + i * 16}" y="224" width="8" height="54" rx="3" class="eq-fin"/>`).join("")}
    <circle cx="456" cy="258" r="20" class="eq-fan-ring"/>
    <g class="eq-fan ${running ? "is-spinning" : ""}">${[0, 60, 120, 180, 240, 300].map((a) => `<path d="M456 258 L456 242 Q464 247 460 255 Z" transform="rotate(${a} 456 258)"/>`).join("")}</g>
    <circle cx="456" cy="258" r="4" class="eq-fan-hub"/>
    ${plate(400, 304, 112, "Motor", running ? `${r.motor?.motorAmps ?? 0}A running` : "stopped")}</g>
  <g class="eq"><rect x="16" y="160" width="102" height="30" rx="6" class="eq-holder"/>
    <rect x="36" y="169" width="62" height="12" rx="6" class="eq-glass ${s.fuseBlown ? "is-blown" : ""}"/>
    ${plate(8, 218, 118, "F1 fuse", s.fuseBlown ? "BLOWN" : `${s.fuseRatingA}A`)}</g>
  <text x="200" y="322" text-anchor="middle" class="eq-note">Coil decides, contacts carry motor current.</text>
  <text x="200" y="340" text-anchor="middle" class="eq-note">Simplified low-voltage practice.</text>`;
}

export function boardArt(board: Exclude<BoardId, "solar">, r: R, s: LabSettings): string {
  return board === "pump" ? pumpArt(r, s) : board === "house" ? houseArt(r, s) : motorArt(r, s);
}
