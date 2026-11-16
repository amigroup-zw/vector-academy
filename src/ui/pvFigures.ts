// src/ui/pvFigures.ts
// First-class engineering figures for the Solar PV programme.
//
// These are drawn to communicate a technical arrangement, not to decorate a
// page. Each figure:
//   - uses a consistent line convention (DC circuits in cyan/amber, AC circuits
//     in slate, protective conductors in green),
//   - labels every component that a learner must be able to identify,
//   - carries its ratings or assumptions inside the drawing where relevant.
//
// The lesson block caption and description remain the authoritative teaching
// text; the figure is the diagram that text refers to. Kinds are registered in
// schemas/content.ts and dispatched from src/ui/lessonBlocks.ts.

const C = {
  wire: "var(--slate-500)",
  neutral: "var(--slate-400)",
  dc: "var(--cyan)",
  dcPos: "var(--signal-amber)",
  ac: "var(--slate-300)",
  earth: "#3fbf7a",
  text: "var(--text)",
  muted: "var(--slate-400)",
  panel: "var(--surface-inset)",
  border: "var(--graphite-700)",
};

const font = 'font-family="var(--font-sans)"';
const mono = 'font-family="var(--font-mono)"';

function label(x: number, y: number, text: string, size = 11, fill = C.muted, anchor = "start"): string {
  return `<text x="${x}" y="${y}" ${font} font-size="${size}" fill="${fill}" text-anchor="${anchor}">${text}</text>`;
}

function box(
  x: number,
  y: number,
  w: number,
  h: number,
  title: string,
  sub: string,
  stroke = C.dc,
): string {
  return `<g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${C.panel}" stroke="${stroke}" stroke-width="1.6"/>
    ${label(x + w / 2, y + h / 2 - 2, title, 12, C.text, "middle")}
    ${sub ? label(x + w / 2, y + h / 2 + 14, sub, 9.5, C.muted, "middle") : ""}
  </g>`;
}

function arrow(x1: number, y1: number, x2: number, y2: number, color = C.wire, dash = ""): string {
  const id = `arr-${Math.round(x1)}-${Math.round(y1)}-${Math.round(x2)}-${Math.round(y2)}`;
  return `<g>
    <defs><marker id="${id}" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
      <polygon points="0 0, 8 3, 0 6" fill="${color}"/>
    </marker></defs>
    <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="2" ${dash ? `stroke-dasharray="${dash}"` : ""} marker-end="url(#${id})"/>
  </g>`;
}

function pvModule(x: number, y: number, w: number, h: number, labelText = "PV module"): string {
  const cells: string[] = [];
  const cols = 4;
  const rows = 2;
  const pad = 6;
  const cw = (w - pad * (cols + 1)) / cols;
  const ch = (h - pad * (rows + 1) - 14) / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      cells.push(
        `<rect x="${x + pad + c * (cw + pad)}" y="${y + pad + r * (ch + pad)}" width="${cw}" height="${ch}" fill="rgba(0,166,199,0.16)" stroke="${C.dc}" stroke-width="0.8"/>`,
      );
    }
  }
  return `<g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${C.panel}" stroke="${C.dcPos}" stroke-width="2"/>
    ${cells.join("")}
    ${label(x + w / 2, y + h - 4, labelText, 9.5, C.muted, "middle")}
  </g>`;
}

function acSource(x: number, y: number, text = "Grid supply"): string {
  return `<g>
    <circle cx="${x}" cy="${y}" r="18" fill="none" stroke="${C.ac}" stroke-width="2"/>
    <path d="M ${x - 9} ${y} Q ${x - 4.5} ${y - 8} ${x} ${y} T ${x + 9} ${y}" fill="none" stroke="${C.ac}" stroke-width="1.8"/>
    ${label(x, y + 38, text, 10, C.muted, "middle")}
  </g>`;
}

function batterySymbol(x: number, y: number, w = 54, h = 34): string {
  return `<g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="none" stroke="${C.dcPos}" stroke-width="1.8"/>
    <line x1="${x + 10}" y1="${y + 9}" x2="${x + 10}" y2="${y + h - 9}" stroke="${C.dcPos}" stroke-width="3"/>
    <line x1="${x + 18}" y1="${y + 14}" x2="${x + 18}" y2="${y + h - 14}" stroke="${C.dcPos}" stroke-width="1.6"/>
    <line x1="${x + 30}" y1="${y + 9}" x2="${x + 30}" y2="${y + h - 9}" stroke="${C.dcPos}" stroke-width="3"/>
    <line x1="${x + 38}" y1="${y + 14}" x2="${x + 38}" y2="${y + h - 14}" stroke="${C.dcPos}" stroke-width="1.6"/>
  </g>`;
}

function earthSymbol(x: number, y: number): string {
  return `<g stroke="${C.earth}" stroke-width="2" fill="none">
    <line x1="${x}" y1="${y}" x2="${x}" y2="${y + 12}"/>
    <line x1="${x - 13}" y1="${y + 12}" x2="${x + 13}" y2="${y + 12}"/>
    <line x1="${x - 8}" y1="${y + 18}" x2="${x + 8}" y2="${y + 18}"/>
    <line x1="${x - 4}" y1="${y + 24}" x2="${x + 4}" y2="${y + 24}"/>
  </g>`;
}

function diode(x: number, y: number, labelText = "D"): string {
  return `<g>
    <polygon points="${x - 7},${y - 7} ${x - 7},${y + 7} ${x + 6},${y}" fill="none" stroke="${C.dcPos}" stroke-width="1.8"/>
    <line x1="${x + 6}" y1="${y - 7}" x2="${x + 6}" y2="${y + 7}" stroke="${C.dcPos}" stroke-width="2"/>
    ${label(x, y - 12, labelText, 9, C.muted, "middle")}
  </g>`;
}

function switchDisconnector(x: number, y: number): string {
  return `<g stroke="${C.wire}" stroke-width="2" fill="none">
    <circle cx="${x - 8}" cy="${y}" r="2.4"/>
    <circle cx="${x + 8}" cy="${y}" r="2.4"/>
    <line x1="${x - 6}" y1="${y}" x2="${x + 5}" y2="${y - 12}"/>
  </g>`;
}

function breaker(x: number, y: number, text = "MCB"): string {
  return `<g>
    <rect x="${x - 11}" y="${y - 13}" width="22" height="26" rx="2" fill="${C.panel}" stroke="${C.wire}" stroke-width="1.6"/>
    <path d="M ${x} ${y - 7} L ${x + 4} ${y + 3}" stroke="${C.wire}" stroke-width="1.8" fill="none"/>
    ${label(x, y + 28, text, 8.5, C.muted, "middle")}
  </g>`;
}

/* ------------------------------------------------------------------ *
 * Cell and module figures
 * ------------------------------------------------------------------ */

function cellConstruction(): string {
  const layers = [
    { y: 66, h: 14, c: "rgba(220,235,245,0.22)", t: "Tempered glass front cover" },
    { y: 80, h: 10, c: "rgba(255,255,255,0.10)", t: "EVA encapsulant (front)" },
    { y: 90, h: 26, c: "rgba(0,166,199,0.25)", t: "Silicon solar cells + interconnect ribbons" },
    { y: 116, h: 10, c: "rgba(255,255,255,0.10)", t: "EVA encapsulant (rear)" },
    { y: 126, h: 14, c: "rgba(200,200,200,0.14)", t: "Backsheet / rear glass" },
    { y: 140, h: 10, c: "rgba(242,169,0,0.18)", t: "Junction box, bypass diodes, cables" },
  ];
  return `<svg viewBox="0 0 720 300" role="img" aria-label="Exploded cross-section of a photovoltaic module">
    ${layers.map((l, i) => `<g>
      <rect x="90" y="${l.y}" width="540" height="${l.h}" fill="${l.c}" stroke="${C.border}" stroke-width="1"/>
      ${label(650, l.y + l.h - 2, `${i + 1}. ${l.t}`, 10.5, C.muted)}
      ${label(80, l.y + l.h - 2, String(i + 1), 10, C.text, "end")}
    </g>`).join("")}
    <rect x="78" y="50" width="18" height="110" fill="none" stroke="${C.dcPos}" stroke-width="2"/>
    <rect x="624" y="50" width="18" height="110" fill="none" stroke="${C.dcPos}" stroke-width="2"/>
    ${label(88, 44, "Frame", 10, C.dcPos, "middle")}
    ${label(633, 44, "Frame", 10, C.dcPos, "middle")}
    ${label(360, 196, "Sunlight passes the glass and encapsulant; the cell absorbs photons above the band gap.", 11, C.text, "middle")}
    ${label(360, 218, "The laminate protects the cells from moisture and mechanical load for the service life.", 11, C.muted, "middle")}
    <line x1="120" y1="26" x2="120" y2="52" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="120" y1="26" x2="220" y2="26" stroke="${C.dcPos}" stroke-width="2"/>
    ${label(228, 30, "Incident irradiance G (W/m²)", 10, C.dcPos)}
  </svg>`;
}

function pnJunction(): string {
  return `<svg viewBox="0 0 720 300" role="img" aria-label="P-N junction in a silicon solar cell under illumination">
    <defs>
      <linearGradient id="depletion" x1="0" x2="1">
        <stop offset="0%" stop-color="rgba(242,169,0,0.25)"/>
        <stop offset="100%" stop-color="rgba(0,166,199,0.25)"/>
      </linearGradient>
    </defs>
    <rect x="120" y="90" width="210" height="120" fill="rgba(242,169,0,0.14)" stroke="${C.dcPos}"/>
    <rect x="390" y="90" width="210" height="120" fill="rgba(0,166,199,0.14)" stroke="${C.dc}"/>
    <rect x="330" y="90" width="60" height="120" fill="url(#depletion)" stroke="${C.muted}" stroke-dasharray="4 3"/>
    ${label(225, 82, "p-type silicon (boron doped)", 11, C.dcPos, "middle")}
    ${label(495, 82, "n-type silicon (phosphorus doped)", 11, C.dc, "middle")}
    ${label(360, 232, "depletion region", 10, C.muted, "middle")}
    ${label(360, 248, "built-in field E", 10, C.muted, "middle")}
    <g stroke="${C.dcPos}" stroke-width="1.5">
      <line x1="150" y1="120" x2="150" y2="180"/><line x1="185" y1="120" x2="185" y2="180"/>
      <line x1="220" y1="120" x2="220" y2="180"/><line x1="255" y1="120" x2="255" y2="180"/>
    </g>
    ${label(160, 110, "+ + +", 12, C.dcPos)}
    <g stroke="${C.dc}" stroke-width="1.5">
      <line x1="470" y1="120" x2="470" y2="180"/><line x1="505" y1="120" x2="505" y2="180"/>
      <line x1="540" y1="120" x2="540" y2="180"/><line x1="575" y1="120" x2="575" y2="180"/>
    </g>
    ${label(470, 110, "− − −", 12, C.dc)}
    ${arrow(360, 38, 360, 84, C.dcPos)}
    ${label(372, 40, "photons hν ≥ Eg", 10.5, C.dcPos)}
    <circle cx="300" cy="132" r="5" fill="${C.dcPos}"/>
    ${label(292, 126, "e⁻", 9, C.dcPos, "end")}
    <circle cx="420" cy="168" r="5" fill="none" stroke="${C.dc}" stroke-width="1.6"/>
    ${label(430, 172, "h⁺", 9, C.dc)}
    ${arrow(300, 140, 470, 140, C.dc, "5 4")}
    ${label(390, 274, "Light-generated carriers are separated by the junction field; contact metallisation collects them.", 11, C.muted, "middle")}
  </svg>`;
}

function ivCurve(): string {
  return `<svg viewBox="0 0 720 380" role="img" aria-label="I-V and P-V characteristic of a PV module with key points marked">
    <line x1="90" y1="300" x2="650" y2="300" stroke="${C.border}" stroke-width="2"/>
    <line x1="90" y1="300" x2="90" y2="50" stroke="${C.border}" stroke-width="2"/>
    ${label(650, 322, "Voltage V (V)", 11, C.muted, "end")}
    ${label(70, 60, "Current I (A)", 11, C.muted, "end")}
    <path d="M 90 70 L 430 72 C 500 76, 560 160, 610 300" fill="none" stroke="${C.dc}" stroke-width="3"/>
    <path d="M 90 300 C 200 110, 330 60, 430 96 C 500 132, 560 220, 610 300" fill="none" stroke="${C.dcPos}" stroke-width="2.4" stroke-dasharray="6 4"/>
    <circle cx="90" cy="70" r="5" fill="${C.dc}"/>
    ${label(104, 62, "Isc", 11, C.dc)}
    <circle cx="610" cy="300" r="5" fill="${C.dc}"/>
    ${label(600, 286, "Voc", 11, C.dc, "end")}
    <circle cx="474" cy="108" r="6" fill="${C.dcPos}"/>
    ${label(486, 102, "MPP (Vmp, Imp)", 11, C.dcPos)}
    <line x1="474" y1="108" x2="474" y2="300" stroke="${C.muted}" stroke-dasharray="4 4"/>
    <line x1="90" y1="108" x2="474" y2="108" stroke="${C.muted}" stroke-dasharray="4 4"/>
    <rect x="90" y="108" width="384" height="192" fill="none" stroke="${C.muted}" stroke-dasharray="3 5"/>
    ${label(282, 190, "area = Vmp × Imp = Pmax", 10, C.muted, "middle")}
    ${label(380, 252, "FF = Pmax / (Voc × Isc)", 11, C.text, "middle")}
    ${label(360, 356, "The MPP moves with irradiance and temperature; the inverter must track it.", 11, C.muted, "middle")}
  </svg>`;
}

function seriesParallel(): string {
  return `<svg viewBox="0 0 720 340" role="img" aria-label="Series and parallel connection of PV modules">
    ${label(180, 28, "Series: voltages add, current is common", 12, C.text, "middle")}
    ${label(540, 28, "Parallel: currents add, voltage is common", 12, C.text, "middle")}
    <line x1="360" y1="20" x2="360" y2="320" stroke="${C.border}" stroke-dasharray="4 4"/>
    ${pvModule(50, 60, 100, 70, "M1")}
    ${pvModule(190, 60, 100, 70, "M2")}
    ${pvModule(50, 180, 100, 70, "M1")}
    ${pvModule(190, 180, 100, 70, "M2")}
    <line x1="150" y1="95" x2="190" y2="95" stroke="${C.dcPos}" stroke-width="2"/>
    <path d="M 50 95 L 20 95 L 20 260 L 150 260" fill="none" stroke="${C.dcPos}" stroke-width="2"/>
    <path d="M 290 95 L 320 95 L 320 260" fill="none" stroke="${C.dcPos}" stroke-width="2"/>
    ${label(25, 278, "+", 14, C.dcPos)}
    ${label(315, 278, "−", 14, C.dcPos)}
    ${label(170, 292, "V = N × Vmp   I = Imp", 11, C.text, "middle")}
    <line x1="50" y1="215" x2="190" y2="215" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="50" y1="235" x2="190" y2="235" stroke="${C.dc}"/>
    <path d="M 290 215 L 320 215" stroke="${C.dcPos}" stroke-width="2"/>
    ${label(540, 60, "DC bus +", 10, C.dcPos, "middle")}
    ${label(540, 290, "DC bus −", 10, C.dc, "middle")}
    <line x1="400" y1="60" x2="660" y2="60" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="400" y1="290" x2="660" y2="290" stroke="${C.dc}" stroke-width="2"/>
    ${pvModule(400, 100, 100, 60, "M1")}
    ${pvModule(540, 100, 100, 60, "M2")}
    ${pvModule(400, 190, 100, 60, "M3")}
    ${pvModule(540, 190, 100, 60, "M4")}
    <line x1="450" y1="60" x2="450" y2="100" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="590" y1="60" x2="590" y2="100" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="450" y1="160" x2="450" y2="190" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="590" y1="160" x2="590" y2="190" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="500" y1="130" x2="540" y2="130" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="500" y1="220" x2="540" y2="220" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="450" y1="250" x2="450" y2="290" stroke="${C.dc}" stroke-width="2"/>
    <line x1="590" y1="250" x2="590" y2="290" stroke="${C.dc}" stroke-width="2"/>
    ${label(540, 318, "V = Vmp   I = N × Imp", 11, C.text, "middle")}
    ${label(360, 336, "Mismatched modules in series are limited by the weakest module unless bypass diodes conduct.", 10, C.muted, "middle")}
  </svg>`;
}

function bypassDiode(): string {
  return `<svg viewBox="0 0 720 300" role="img" aria-label="Bypass diode conducting around a shaded module in a series string">
    ${pvModule(80, 70, 120, 74, "Lit module 1")}
    ${pvModule(260, 70, 120, 74, "SHADED module")}
    ${pvModule(440, 70, 120, 74, "Lit module 3")}
    <line x1="200" y1="92" x2="260" y2="92" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="380" y1="92" x2="440" y2="92" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="560" y1="92" x2="640" y2="92" stroke="${C.dcPos}" stroke-width="2"/>
    ${label(660, 96, "+", 13, C.dcPos)}
    <path d="M 80 128 L 80 210 L 560 210" fill="none" stroke="${C.dc}" stroke-width="2"/>
    ${label(70, 126, "−", 13, C.dc)}
    <path d="M 200 150 L 260 150" stroke="${C.dcPos}" stroke-width="2"/>
    <path d="M 400 150 L 460 150" stroke="${C.dcPos}" stroke-width="2"/>
    ${diode(420, 150, "D3")}
    <path d="M 380 120 L 400 120 L 400 128" fill="none" stroke="${C.dcPos}" stroke-width="2"/>
    <path d="M 440 120 L 440 128" fill="none" stroke="${C.dcPos}" stroke-width="2"/>
    ${arrow(320, 232, 400, 232, C.dcPos)}
    ${label(360, 252, "Bypass path: string current flows through D3 instead of the shaded module", 10.5, C.dcPos, "middle")}
    ${label(360, 276, "Result: the shaded module contributes no voltage, but the other modules keep producing.", 10.5, C.muted, "middle")}
  </svg>`;
}

/* ------------------------------------------------------------------ *
 * Architecture figures
 * ------------------------------------------------------------------ */

function standaloneSystem(): string {
  return `<svg viewBox="0 0 760 330" role="img" aria-label="Standalone solar PV system schematic">
    ${pvModule(34, 70, 120, 76, "PV array")}
    ${label(94, 58, "Array: Ns × Np", 10.5, C.muted, "middle")}
    ${box(210, 72, 110, 72, "Charge controller", "MPPT or PWM", C.dc)}
    ${box(380, 72, 100, 72, "Battery bank", "with BMS / fuse", C.dcPos)}
    ${box(530, 72, 90, 72, "Inverter", "DC → AC", C.ac)}
    ${box(660, 72, 70, 72, "Loads", "AC / DC", C.ac)}
    <line x1="154" y1="90" x2="210" y2="90" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="154" y1="126" x2="210" y2="126" stroke="${C.dc}" stroke-width="2"/>
    ${switchDisconnector(182, 90)}
    ${switchDisconnector(182, 126)}
    <line x1="320" y1="90" x2="380" y2="90" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="320" y1="126" x2="380" y2="126" stroke="${C.dc}" stroke-width="2"/>
    ${breaker(350, 126, "Fuse")}
    <line x1="480" y1="90" x2="530" y2="90" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="480" y1="126" x2="530" y2="126" stroke="${C.dc}" stroke-width="2"/>
    ${breaker(505, 90, "DC MCB")}
    <line x1="620" y1="90" x2="660" y2="90" stroke="${C.ac}" stroke-width="2"/>
    <line x1="620" y1="126" x2="660" y2="126" stroke="${C.ac}" stroke-width="2"/>
    ${breaker(640, 90, "AC MCB")}
    ${earthSymbol(380, 178)}
    <path d="M 280 144 L 280 190 L 380 190" fill="none" stroke="${C.earth}" stroke-width="1.6"/>
    <line x1="380" y1="156" x2="380" y2="178" stroke="${C.earth}" stroke-width="1.6"/>
    <line x1="575" y1="144" x2="575" y2="190" stroke="${C.earth}" stroke-width="1.6"/>
    <line x1="380" y1="190" x2="575" y2="190" stroke="${C.earth}" stroke-width="1.6"/>
    ${label(380, 226, "Bonding of array frame, enclosure and inverter to the installation earthing system", 10.5, C.earth, "middle")}
    ${label(380, 262, "Energy flow: PV → charge controller → battery → inverter → load. The controller manages charge and discharge.", 11, C.text, "middle")}
    ${label(380, 286, "No grid connection: the battery sets availability, and the inverter must supply starting currents.", 10.5, C.muted, "middle")}
  </svg>`;
}

function gridTiedSystem(): string {
  return `<svg viewBox="0 0 780 340" role="img" aria-label="Grid-connected solar PV system single-line schematic">
    ${pvModule(30, 74, 110, 70, "PV array")}
    ${box(180, 76, 110, 66, "DC combiner", "fuses + SPD", C.dc)}
    ${box(330, 76, 86, 66, "DC isolator", "lockable", C.dc)}
    ${box(456, 76, 110, 66, "String inverter", "MPPT", C.ac)}
    ${box(606, 76, 70, 66, "AC DB", "MCB + RCD", C.ac)}
    <line x1="140" y1="94" x2="180" y2="94" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="140" y1="126" x2="180" y2="126" stroke="${C.dc}" stroke-width="2"/>
    <line x1="290" y1="94" x2="330" y2="94" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="290" y1="126" x2="330" y2="126" stroke="${C.dc}" stroke-width="2"/>
    ${switchDisconnector(310, 94)}
    ${switchDisconnector(310, 126)}
    <line x1="416" y1="94" x2="456" y2="94" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="416" y1="126" x2="456" y2="126" stroke="${C.dc}" stroke-width="2"/>
    <line x1="566" y1="94" x2="606" y2="94" stroke="${C.ac}" stroke-width="2"/>
    <line x1="566" y1="126" x2="606" y2="126" stroke="${C.ac}" stroke-width="2"/>
    ${acSource(736, 108, "Grid / meter")}
    <line x1="676" y1="94" x2="718" y2="94" stroke="${C.ac}" stroke-width="2"/>
    <line x1="676" y1="126" x2="718" y2="126" stroke="${C.ac}" stroke-width="2"/>
    ${label(724, 74, "kWh import / export", 9.5, C.muted, "middle")}
    ${earthSymbol(456, 182)}
    <path d="M 235 142 L 235 206 L 456 206" stroke="${C.earth}" stroke-width="1.5" fill="none"/>
    <line x1="456" y1="142" x2="456" y2="182" stroke="${C.earth}" stroke-width="1.5"/>
    <line x1="641" y1="142" x2="641" y2="206" stroke="${C.earth}" stroke-width="1.5"/>
    <line x1="456" y1="206" x2="641" y2="206" stroke="${C.earth}" stroke-width="1.5"/>
    ${label(390, 232, "DC and AC circuits are separated; the inverter is the demarcation between them.", 11, C.text, "middle")}
    ${label(390, 258, "Anti-islanding: the inverter must disconnect from the grid when the grid is absent.", 11, C.dcPos, "middle")}
    ${label(390, 284, "No battery in the basic grid-tied architecture: energy is either used on site or exported.", 10.5, C.muted, "middle")}
    ${label(390, 308, "Isolators must be lockable and labelled; the DC side remains live whenever the array is illuminated.", 10.5, C.muted, "middle")}
  </svg>`;
}

function hybridSystem(): string {
  return `<svg viewBox="0 0 780 350" role="img" aria-label="Hybrid solar PV system with battery and grid">
    ${pvModule(30, 70, 105, 66, "PV array")}
    ${box(170, 68, 96, 70, "DC isolator", "and SPD", C.dc)}
    ${box(300, 60, 130, 90, "Hybrid inverter", "MPPT + charger + transfer", C.ac)}
    ${box(470, 68, 100, 70, "Battery bank", "BMS, fuse", C.dcPos)}
    ${box(470, 190, 100, 70, "Backup loads", "essential circuits", C.ac)}
    ${box(620, 68, 90, 70, "Main DB", "grid import", C.ac)}
    ${acSource(730, 103, "Grid")}
    <line x1="135" y1="90" x2="170" y2="90" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="135" y1="120" x2="170" y2="120" stroke="${C.dc}" stroke-width="2"/>
    <line x1="266" y1="90" x2="300" y2="90" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="266" y1="120" x2="300" y2="120" stroke="${C.dc}" stroke-width="2"/>
    <line x1="430" y1="88" x2="470" y2="88" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="430" y1="120" x2="470" y2="120" stroke="${C.dc}" stroke-width="2"/>
    ${switchDisconnector(450, 88)}
    <line x1="430" y1="150" x2="430" y2="224" stroke="${C.ac}" stroke-width="2"/>
    <line x1="430" y1="224" x2="470" y2="224" stroke="${C.ac}" stroke-width="2"/>
    ${breaker(450, 224, "MCB")}
    <line x1="430" y1="86" x2="430" y2="60" stroke="${C.ac}" stroke-width="1.4" stroke-dasharray="4 3"/>
    <line x1="430" y1="60" x2="620" y2="60" stroke="${C.ac}" stroke-width="2"/>
    <line x1="620" y1="60" x2="620" y2="68" stroke="${C.ac}" stroke-width="2"/>
    <line x1="710" y1="103" x2="710" y2="103" stroke="${C.ac}" stroke-width="2"/>
    <line x1="665" y1="103" x2="710" y2="103" stroke="${C.ac}" stroke-width="2"/>
    ${label(672, 54, "Grid supply / export", 9.5, C.muted, "middle")}
    ${earthSymbol(300, 180)}
    <line x1="300" y1="150" x2="300" y2="180" stroke="${C.earth}" stroke-width="1.5"/>
    <line x1="520" y1="138" x2="520" y2="180" stroke="${C.earth}" stroke-width="1.5"/>
    <line x1="665" y1="138" x2="665" y2="180" stroke="${C.earth}" stroke-width="1.5"/>
    <line x1="300" y1="180" x2="665" y2="180" stroke="${C.earth}" stroke-width="1.5"/>
    ${label(390, 286, "Operating modes: solar self-consumption, battery charge, battery discharge, grid import, grid export.", 10.5, C.text, "middle")}
    ${label(390, 310, "The transfer arrangement and the neutral/earth policy are jurisdiction-specific and must be designed, not assumed.", 10.5, C.muted, "middle")}
    ${label(390, 332, "Battery and backup circuits need their own protection and isolation.", 10, C.muted, "middle")}
  </svg>`;
}

function acDcCoupled(): string {
  return `<svg viewBox="0 0 760 330" role="img" aria-label="Comparison of DC-coupled and AC-coupled battery architectures">
    ${label(190, 34, "DC-coupled", 13, C.text, "middle")}
    ${label(570, 34, "AC-coupled (retrofit)", 13, C.text, "middle")}
    <line x1="380" y1="20" x2="380" y2="310" stroke="${C.border}" stroke-dasharray="4 4"/>
    ${pvModule(40, 70, 90, 60, "PV")}
    ${box(160, 72, 90, 60, "MPPT charger", "", C.dc)}
    ${box(280, 72, 90, 60, "Battery", "", C.dcPos)}
    ${box(160, 190, 90, 60, "Inverter", "", C.ac)}
    <line x1="130" y1="92" x2="160" y2="92" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="250" y1="92" x2="280" y2="92" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="205" y1="132" x2="205" y2="190" stroke="${C.dcPos}" stroke-width="2"/>
    ${label(214, 166, "DC bus", 9, C.muted)}
    <line x1="250" y1="220" x2="330" y2="220" stroke="${C.ac}" stroke-width="2"/>
    ${label(340, 224, "AC load", 10, C.ac)}
    ${label(190, 276, "One inverter manages PV, battery and load.", 10, C.muted, "middle")}
    ${pvModule(420, 70, 90, 60, "PV")}
    ${box(540, 72, 90, 60, "Grid inverter", "", C.ac)}
    ${box(660, 72, 70, 60, "AC bus", "", C.ac)}
    <line x1="510" y1="92" x2="540" y2="92" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="630" y1="92" x2="660" y2="92" stroke="${C.ac}" stroke-width="2"/>
    ${box(540, 190, 90, 60, "Battery inverter", "", C.ac)}
    ${box(420, 190, 90, 60, "Battery", "", C.dcPos)}
    <line x1="510" y1="220" x2="540" y2="220" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="630" y1="220" x2="660" y2="220" stroke="${C.ac}" stroke-width="2"/>
    <line x1="695" y1="92" x2="695" y2="220" stroke="${C.ac}" stroke-width="2"/>
    ${label(570, 276, "PV and battery have separate inverters on a common AC bus.", 10, C.muted, "middle")}
    ${label(380, 312, "Both architectures can work; the choice depends on retrofit, expandability, efficiency and control strategy.", 10.5, C.text, "middle")}
  </svg>`;
}

function mpptOperation(): string {
  return `<svg viewBox="0 0 720 320" role="img" aria-label="Maximum power point tracking on the power-voltage curve">
    <line x1="90" y1="260" x2="640" y2="260" stroke="${C.border}" stroke-width="2"/>
    <line x1="90" y1="260" x2="90" y2="50" stroke="${C.border}" stroke-width="2"/>
    ${label(640, 282, "Module voltage (V)", 11, C.muted, "end")}
    ${label(72, 60, "Power P (W)", 11, C.muted, "end")}
    <path d="M 90 260 C 180 60, 330 48, 440 92 C 540 132, 600 210, 630 260" fill="none" stroke="${C.dcPos}" stroke-width="3"/>
    <circle cx="392" cy="72" r="7" fill="${C.dcPos}"/>
    <line x1="392" y1="72" x2="392" y2="260" stroke="${C.muted}" stroke-dasharray="4 4"/>
    ${label(404, 66, "MPP: dP/dV = 0", 11, C.dcPos)}
    <line x1="250" y1="92" x2="250" y2="260" stroke="${C.muted}" stroke-dasharray="2 4"/>
    ${label(250, 282, "low V: high current", 9.5, C.muted, "middle")}
    <line x1="540" y1="150" x2="540" y2="260" stroke="${C.muted}" stroke-dasharray="2 4"/>
    ${label(540, 282, "high V: low current", 9.5, C.muted, "middle")}
    ${box(150, 120, 100, 52, "DC-DC stage", "perturb & observe", C.dc)}
    ${box(470, 180, 130, 52, "Controller", "samples V and I", C.ac)}
    <path d="M 500 206 L 420 206 L 420 90 L 392 90" fill="none" stroke="${C.ac}" stroke-width="1.6" stroke-dasharray="4 3"/>
    ${label(360, 306, "The tracker moves the operating point continuously; partial shading can create local maxima.", 10.5, C.muted, "middle")}
  </svg>`;
}

/* ------------------------------------------------------------------ *
 * Protection, earthing and drawings
 * ------------------------------------------------------------------ */

function dcProtection(): string {
  return `<svg viewBox="0 0 760 350" role="img" aria-label="DC protection arrangement for a two-string PV array">
    ${pvModule(30, 60, 100, 62, "String 1")}
    ${pvModule(30, 160, 100, 62, "String 2")}
    ${box(200, 76, 120, 130, "DC combiner box", "IP65, lockable", C.dc)}
    ${box(390, 90, 100, 74, "DC isolator", "4-pole, lockable", C.dc)}
    ${box(540, 90, 90, 74, "Inverter", "", C.ac)}
    <line x1="130" y1="78" x2="200" y2="78" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="130" y1="104" x2="200" y2="104" stroke="${C.dc}" stroke-width="2"/>
    <line x1="130" y1="178" x2="200" y2="178" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="130" y1="204" x2="200" y2="204" stroke="${C.dc}" stroke-width="2"/>
    ${breaker(172, 78, "F1")}
    ${breaker(172, 178, "F2")}
    <line x1="320" y1="94" x2="390" y2="94" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="320" y1="126" x2="390" y2="126" stroke="${C.dc}" stroke-width="2"/>
    ${switchDisconnector(356, 94)}
    ${switchDisconnector(356, 126)}
    <line x1="490" y1="94" x2="540" y2="94" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="490" y1="126" x2="540" y2="126" stroke="${C.dc}" stroke-width="2"/>
    ${earthSymbol(260, 232)}
    <line x1="260" y1="206" x2="260" y2="232" stroke="${C.earth}" stroke-width="1.5"/>
    ${label(360, 250, "SPD: surge protective device between +, − and earth", 10.5, C.dcPos, "middle")}
    <path d="M 320 150 L 340 150 L 340 170" fill="none" stroke="${C.dcPos}" stroke-width="1.5"/>
    <rect x="332" y="170" width="16" height="18" fill="none" stroke="${C.dcPos}"/>
    ${label(600, 72, "DC side", 11, C.dc, "middle")}
    ${label(600, 190, "AC side", 11, C.ac, "middle")}
    ${label(380, 300, "Every string is protected against reverse current; the isolator isolates both poles.", 10.5, C.text, "middle")}
    ${label(380, 324, "The array remains energised in daylight. Isolation is not the same as proving dead.", 10.5, C.muted, "middle")}
  </svg>`;
}

function singleLineDiagram(): string {
  return `<svg viewBox="0 0 780 400" role="img" aria-label="Single-line diagram of a grid-connected PV installation">
    ${label(390, 24, "Single-line diagram — 10 kWp grid-connected residential PV", 13, C.text, "middle")}
    <line x1="90" y1="120" x2="90" y2="330" stroke="${C.ac}" stroke-width="2"/>
    ${label(64, 220, "Main DB", 10.5, C.muted, "middle")}
    <rect x="72" y="150" width="36" height="30" fill="${C.panel}" stroke="${C.wire}"/>
    ${label(90, 170, "MCB", 10, C.text, "middle")}
    ${acSource(90, 84, "Grid")}
    <line x1="90" y1="102" x2="90" y2="150" stroke="${C.ac}" stroke-width="2"/>
    ${label(140, 84, "Import/export meter", 9.5, C.muted)}
    <line x1="90" y1="180" x2="200" y2="180" stroke="${C.ac}" stroke-width="2"/>
    ${label(200, 168, "AC circuit to loads", 9.5, C.muted)}
    ${pvModule(90, 240, 90, 58, "PV array 10 kWp")}
    ${box(250, 236, 90, 66, "DC isolator", "lockable", C.dc)}
    ${box(390, 236, 110, 66, "String inverter", "5 kW, 2 MPPT", C.ac)}
    ${box(540, 236, 80, 66, "AC isolator", "", C.ac)}
    ${box(650, 236, 90, 66, "PV DB", "MCB + RCD", C.ac)}
    <line x1="180" y1="256" x2="250" y2="256" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="180" y1="282" x2="250" y2="282" stroke="${C.dc}" stroke-width="2"/>
    <line x1="340" y1="256" x2="390" y2="256" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="340" y1="282" x2="390" y2="282" stroke="${C.dc}" stroke-width="2"/>
    <line x1="500" y1="269" x2="540" y2="269" stroke="${C.ac}" stroke-width="2"/>
    <line x1="620" y1="269" x2="650" y2="269" stroke="${C.ac}" stroke-width="2"/>
    <line x1="695" y1="269" x2="740" y2="269" stroke="${C.ac}" stroke-width="2"/>
    <line x1="740" y1="269" x2="740" y2="180" stroke="${C.ac}" stroke-width="2"/>
    <line x1="740" y1="180" x2="90" y2="180" stroke="${C.ac}" stroke-width="2" stroke-dasharray="6 4"/>
    <line x1="740" y1="269" x2="740" y2="330" stroke="${C.ac}" stroke-width="2"/>
    ${label(740, 350, "Loads", 10, C.ac, "middle")}
    <line x1="90" y1="330" x2="740" y2="330" stroke="${C.ac}" stroke-width="1.4" stroke-dasharray="4 3"/>
    ${earthSymbol(390, 320)}
    <line x1="390" y1="302" x2="390" y2="320" stroke="${C.earth}" stroke-width="1.5"/>
    ${label(390, 372, "Dashed line = AC distribution board interconnection. Ratings, cable sizes and protection are scheduled separately.", 10, C.muted, "middle")}
    ${label(390, 392, "Never draw a PV array as a passive source that can be switched off: label the DC side as live in daylight.", 10, C.dcPos, "middle")}
  </svg>`;
}

function earthingBonding(): string {
  return `<svg viewBox="0 0 760 340" role="img" aria-label="Earthing and equipotential bonding of a PV installation">
    ${pvModule(50, 70, 130, 66, "Array frame")}
    ${box(260, 74, 100, 62, "Inverter", "metal enclosure", C.ac)}
    ${box(440, 74, 100, 62, "Main DB", "earth bar", C.ac)}
    ${acSource(640, 105, "Supply earth")}
    <line x1="180" y1="112" x2="260" y2="112" stroke="${C.earth}" stroke-width="2"/>
    <line x1="360" y1="112" x2="440" y2="112" stroke="${C.earth}" stroke-width="2"/>
    <line x1="540" y1="112" x2="622" y2="112" stroke="${C.earth}" stroke-width="2"/>
    ${label(220, 104, "6 mm² min. bonding", 9, C.earth, "middle")}
    ${label(400, 104, "main protective conductor", 9, C.earth, "middle")}
    ${earthSymbol(640, 148)}
    <rect x="420" y="190" width="200" height="54" fill="none" stroke="${C.border}" stroke-dasharray="4 3"/>
    ${label(520, 214, "Earth electrode / TN system earth", 10, C.muted, "middle")}
    ${label(520, 232, "system type determines the fault path", 9, C.muted, "middle")}
    ${label(380, 292, "Bonding makes touch voltages predictable; it does not replace overcurrent or residual-current protection.", 10.5, C.text, "middle")}
    ${label(380, 316, "Array frames, rails, module clamps, enclosures and cable trays are all part of the equipotential zone.", 10.5, C.muted, "middle")}
  </svg>`;
}

/* ------------------------------------------------------------------ *
 * Installation and testing
 * ------------------------------------------------------------------ */

function mountingStructure(): string {
  return `<svg viewBox="0 0 760 340" role="img" aria-label="Roof mounting structure with rail, clamp and flashed penetration">
    <path d="M 40 260 L 340 140 L 700 270 L 700 300 L 40 300 Z" fill="rgba(255,255,255,0.04)" stroke="${C.border}"/>
    ${label(120, 286, "Roof structure / waterproof membrane", 10, C.muted)}
    <line x1="90" y1="230" x2="330" y2="134" stroke="${C.dcPos}" stroke-width="7"/>
    ${label(150, 214, "Mounting rail", 10, C.dcPos)}
    ${pvModule(120, 150, 180, 62, "PV module")}
    <g transform="rotate(-23 120 150)">
      <rect x="112" y="112" width="14" height="22" fill="${C.muted}"/>
      <rect x="106" y="132" width="26" height="12" fill="${C.muted}"/>
    </g>
    ${label(250, 236, "Mid-clamp", 9.5, C.muted)}
    <rect x="246" y="206" width="18" height="18" fill="none" stroke="${C.muted}" stroke-width="2"/>
    <path d="M 300 214 L 300 250 L 270 268" fill="none" stroke="${C.dc}" stroke-width="2"/>
    ${label(312, 250, "DC cable in UV-rated conduit", 9.5, C.dc)}
    <rect x="360" y="196" width="40" height="16" fill="none" stroke="${C.dcPos}" stroke-width="2"/>
    <path d="M 380 212 L 380 244" stroke="${C.dcPos}" stroke-width="2"/>
    ${label(410, 206, "Flashing / sealed penetration", 9.5, C.dcPos)}
    <path d="M 480 196 L 520 196 L 540 216 L 500 216 Z" fill="none" stroke="${C.dcPos}" stroke-width="2"/>
    ${label(560, 204, "Water must drain away from the penetration", 9.5, C.muted)}
    ${label(380, 324, "Mechanical design: wind uplift, snow load, thermal expansion, roof capacity and waterproofing are all design inputs.", 10, C.muted, "middle")}
  </svg>`;
}

function installationSequence(): string {
  const steps = [
    ["1", "Plan & isolate", "drawings, permits, risk assessment"],
    ["2", "Mount structure", "roof capacity, waterproofing"],
    ["3", "Fix modules", "clamps, torque, expansion"],
    ["4", "Route DC cable", "UV, segregation, support"],
    ["5", "Terminate strings", "polarity, crimp, test"],
    ["6", "Install equipment", "inverter, battery, boards"],
    ["7", "Earth & label", "bonding, signage, schedules"],
    ["8", "Test & hand over", "inspection, commissioning pack"],
  ];
  return `<svg viewBox="0 0 760 330" role="img" aria-label="Solar PV installation sequence from planning to handover">
    ${steps.map((s, i) => {
      const x = 30 + (i % 4) * 180;
      const y = i < 4 ? 60 : 180;
      return `<g>
        <rect x="${x}" y="${y}" width="160" height="82" rx="6" fill="${C.panel}" stroke="${i < 4 ? C.dc : C.dcPos}"/>
        ${label(x + 14, y + 24, s[0], 13, i < 4 ? C.dc : C.dcPos)}
        ${label(x + 34, y + 24, s[1], 11, C.text)}
        ${label(x + 14, y + 52, s[2], 9, C.muted)}
      </g>`;
    }).join("")}
    ${arrow(190, 100, 210, 100)}
    ${arrow(370, 100, 390, 100)}
    ${arrow(550, 100, 570, 100)}
    ${arrow(650, 142, 650, 180)}
    ${arrow(570, 220, 550, 220)}
    ${arrow(390, 220, 370, 220)}
    ${arrow(210, 220, 190, 220)}
    ${label(380, 300, "No step may be signed off on the strength of the next step working. Each has its own evidence.", 10.5, C.muted, "middle")}
  </svg>`;
}

function testSetup(): string {
  return `<svg viewBox="0 0 760 330" role="img" aria-label="Insulation resistance and open-circuit voltage test arrangement for a PV string">
    ${pvModule(50, 60, 110, 64, "String +")}
    ${pvModule(50, 160, 110, 64, "String −")}
    <line x1="160" y1="84" x2="300" y2="84" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="160" y1="200" x2="300" y2="200" stroke="${C.dc}" stroke-width="2"/>
    ${box(300, 96, 120, 90, "Insulation tester", "500 V or 1000 V DC", C.dcPos)}
    <line x1="300" y1="120" x2="220" y2="120" stroke="${C.dcPos}" stroke-width="1.6" stroke-dasharray="4 3"/>
    <line x1="300" y1="164" x2="220" y2="164" stroke="${C.dc}" stroke-width="1.6" stroke-dasharray="4 3"/>
    ${label(240, 112, "test lead +", 9, C.dcPos)}
    ${label(240, 182, "test lead −", 9, C.dc)}
    ${earthSymbol(420, 210)}
    <line x1="420" y1="186" x2="420" y2="210" stroke="${C.earth}" stroke-width="1.5"/>
    ${label(420, 244, "array frame / earth", 9.5, C.earth, "middle")}
    ${box(540, 100, 170, 86, "Expected result", "≥ 1 MΩ at test voltage", C.ac)}
    ${label(625, 210, "record temperature, irradiance and", 9.5, C.muted, "middle")}
    ${label(625, 226, "instrument serial number", 9.5, C.muted, "middle")}
    ${label(380, 292, "Isolate and prove dead before insulation testing. A PV array is a live source in daylight.", 10.5, C.dcPos, "middle")}
    ${label(380, 314, "Never perform an insulation test on equipment that is not rated for the test voltage.", 10, C.muted, "middle")}
  </svg>`;
}

function faultPaths(): string {
  return `<svg viewBox="0 0 760 360" role="img" aria-label="Fault signatures in a PV array: open string, earth fault and reverse polarity">
    ${label(190, 30, "A. Open circuit in a string", 12, C.text, "middle")}
    ${label(570, 30, "B. Earth fault on the DC side", 12, C.text, "middle")}
    ${pvModule(40, 60, 90, 54, "M1")}
    ${pvModule(160, 60, 90, 54, "M2")}
    ${pvModule(280, 60, 90, 54, "M3")}
    <line x1="130" y1="78" x2="160" y2="78" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="250" y1="78" x2="280" y2="78" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="370" y1="78" x2="420" y2="78" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="130" y1="100" x2="370" y2="100" stroke="${C.dc}" stroke-width="2"/>
    <line x1="210" y1="78" x2="210" y2="66" stroke="${C.dcPos}" stroke-width="2" stroke-dasharray="3 3"/>
    <line x1="210" y1="86" x2="210" y2="100" stroke="${C.dcPos}" stroke-width="2" stroke-dasharray="3 3"/>
    ${label(210, 142, "break: Voc present, no current", 9.5, C.dcPos, "middle")}
    ${label(190, 170, "Signature: full Voc, zero Isc,", 9.5, C.muted, "middle")}
    ${label(190, 186, "no change when irradiance rises.", 9.5, C.muted, "middle")}
    ${pvModule(450, 60, 90, 54, "M1")}
    ${pvModule(570, 60, 90, 54, "M2")}
    <line x1="540" y1="78" x2="570" y2="78" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="660" y1="78" x2="710" y2="78" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="540" y1="100" x2="690" y2="100" stroke="${C.dc}" stroke-width="2"/>
    <line x1="610" y1="100" x2="610" y2="150" stroke="${C.dcPos}" stroke-width="2" stroke-dasharray="3 3"/>
    ${earthSymbol(610, 150)}
    ${label(570, 142, "leakage to frame", 9.5, C.dcPos, "middle")}
    ${label(570, 186, "Signature: insulation resistance low,", 9.5, C.muted, "middle")}
    ${label(570, 202, "inverter ISO / RCD trip, Voc may look normal.", 9.5, C.muted, "middle")}
    <rect x="40" y="240" width="680" height="90" rx="6" fill="${C.panel}" stroke="${C.border}"/>
    ${label(60, 266, "C. Reverse polarity or crossed string", 11, C.text)}
    ${label(60, 286, "A reversed string opposes the others; the inverter may see a reduced or negative current, and unprotected strings can be driven into reverse current.", 9.5, C.muted)}
    ${label(60, 306, "Test: string Voc and polarity at the combiner before paralleling. Never rely on connector colour alone.", 9.5, C.dcPos)}
    ${label(60, 322, "An earth fault and an open circuit can coexist; diagnose with measurements, not with a single symptom.", 9.5, C.muted)}
  </svg>`;
}

function batteryBank(): string {
  return `<svg viewBox="0 0 760 340" role="img" aria-label="Series and parallel battery bank arrangement with BMS and protection">
    ${label(180, 30, "4S2P battery bank (8 modules)", 12, C.text, "middle")}
    ${batterySymbol(50, 70)}${batterySymbol(140, 70)}${batterySymbol(230, 70)}${batterySymbol(320, 70)}
    <line x1="104" y1="87" x2="140" y2="87" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="194" y1="87" x2="230" y2="87" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="284" y1="87" x2="320" y2="87" stroke="${C.dcPos}" stroke-width="2"/>
    ${label(50, 124, "series string A", 9, C.muted)}
    ${batterySymbol(50, 160)}${batterySymbol(140, 160)}${batterySymbol(230, 160)}${batterySymbol(320, 160)}
    <line x1="104" y1="177" x2="140" y2="177" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="194" y1="177" x2="230" y2="177" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="284" y1="177" x2="320" y2="177" stroke="${C.dcPos}" stroke-width="2"/>
    ${label(50, 214, "series string B", 9, C.muted)}
    <line x1="50" y1="87" x2="50" y2="177" stroke="${C.dcPos}" stroke-width="2" stroke-dasharray="4 3"/>
    <line x1="374" y1="87" x2="374" y2="177" stroke="${C.dcPos}" stroke-width="2" stroke-dasharray="4 3"/>
    ${box(430, 66, 120, 70, "BMS", "cell balancing", C.dc)}
    ${box(590, 66, 120, 70, "DC protection", "fuse + isolator", C.dcPos)}
    <line x1="374" y1="100" x2="430" y2="100" stroke="${C.dc}" stroke-width="2"/>
    <line x1="550" y1="100" x2="590" y2="100" stroke="${C.dcPos}" stroke-width="2"/>
    ${earthSymbol(650, 180)}
    <line x1="650" y1="136" x2="650" y2="180" stroke="${C.earth}" stroke-width="1.5"/>
    ${label(380, 276, "Series sets voltage; parallel sets capacity. Every parallel string needs its own overcurrent protection.", 10.5, C.text, "middle")}
    ${label(380, 300, "Do not mix chemistries, ages or states of charge in one bank. Follow the manufacturer's charge profile.", 10, C.muted, "middle")}
    ${label(380, 322, "A BMS protects cells; it does not replace the bank fuse, the isolator or the installation earthing.", 10, C.muted, "middle")}
  </svg>`;
}

function shadingGeometry(): string {
  return `<svg viewBox="0 0 760 330" role="img" aria-label="Row spacing and near shading geometry for a ground-mounted array">
    <line x1="60" y1="270" x2="700" y2="270" stroke="${C.border}" stroke-width="2"/>
    ${pvModule(110, 110, 110, 80, "Row 1")}
    ${pvModule(390, 150, 110, 80, "Row 2")}
    <line x1="110" y1="190" x2="390" y2="230" stroke="${C.dcPos}" stroke-width="2"/>
    <path d="M 220 190 A 70 70 0 0 0 250 130" fill="none" stroke="${C.dcPos}" stroke-width="1.4"/>
    ${label(258, 172, "solar altitude α", 10, C.dcPos)}
    <line x1="220" y1="190" x2="220" y2="60" stroke="${C.muted}" stroke-dasharray="4 3"/>
    <line x1="220" y1="190" x2="390" y2="230" stroke="${C.muted}" stroke-dasharray="2 4"/>
    ${label(310, 250, "row spacing d", 10, C.muted, "middle")}
    <path d="M 110 110 L 110 60 L 210 60" fill="none" stroke="${C.muted}" stroke-width="1"/>
    ${label(150, 52, "collector height h", 9.5, C.muted, "middle")}
    ${label(380, 300, "Required spacing grows as the sun gets lower: winter noon is the design case for inter-row shading.", 10.5, C.muted, "middle")}
    ${label(700, 100, "Near shading", 10, C.dcPos, "end")}
    ${label(700, 118, "(chimney, tree)", 9.5, C.muted, "end")}
    <path d="M 600 110 L 500 140 L 480 200" fill="none" stroke="${C.dcPos}" stroke-width="1.4" stroke-dasharray="4 3"/>
  </svg>`;
}

function stringVoltageWindow(): string {
  return `<svg viewBox="0 0 760 340" role="img" aria-label="String voltage against temperature compared with the inverter MPPT window">
    <line x1="100" y1="270" x2="680" y2="270" stroke="${C.border}" stroke-width="2"/>
    <line x1="100" y1="270" x2="100" y2="50" stroke="${C.border}" stroke-width="2"/>
    ${label(680, 292, "Cell temperature (°C)", 11, C.muted, "end")}
    ${label(80, 60, "String voltage (V)", 11, C.muted, "end")}
    <rect x="100" y="80" width="580" height="150" fill="rgba(0,166,199,0.06)" stroke="${C.dc}" stroke-dasharray="4 4"/>
    ${label(390, 104, "Inverter MPPT window", 10, C.dc, "middle")}
    <line x1="100" y1="80" x2="680" y2="80" stroke="${C.dc}" stroke-width="2"/>
    ${label(680, 74, "max DC voltage", 9.5, C.dc, "end")}
    <line x1="100" y1="230" x2="680" y2="230" stroke="${C.dc}" stroke-width="2"/>
    ${label(680, 224, "min MPPT voltage", 9.5, C.dc, "end")}
    <path d="M 100 120 C 250 128, 380 160, 520 210 L 680 258" fill="none" stroke="${C.dcPos}" stroke-width="3"/>
    ${circle(120, 122)}
    ${label(130, 116, "cold Voc — must stay below max DC", 10, C.dcPos)}
    ${circle(620, 244)}
    ${label(610, 262, "hot Vmp — must stay above min MPPT", 10, C.dcPos, "end")}
    ${label(390, 322, "The design must satisfy both ends of the temperature range simultaneously, not just STC.", 10.5, C.muted, "middle")}
  </svg>`;
}

function energyBalance(): string {
  return `<svg viewBox="0 0 760 330" role="img" aria-label="Daily load and PV generation profiles showing energy balance">
    <line x1="80" y1="250" x2="700" y2="250" stroke="${C.border}" stroke-width="2"/>
    <line x1="80" y1="250" x2="80" y2="50" stroke="${C.border}" stroke-width="2"/>
    ${label(700, 272, "Hour of day", 11, C.muted, "end")}
    ${label(62, 60, "Power (kW)", 11, C.muted, "end")}
    <path d="M 80 250 C 180 246, 230 70, 380 58 C 530 70, 590 220, 700 250 L 700 250 L 80 250 Z" fill="rgba(242,169,0,0.14)" stroke="${C.dcPos}" stroke-width="2"/>
    <path d="M 80 220 L 200 216 L 240 120 L 300 118 L 340 180 L 420 178 L 470 214 L 560 210 L 620 150 L 700 146" fill="none" stroke="${C.dc}" stroke-width="2.4"/>
    ${label(380, 44, "PV generation", 10.5, C.dcPos, "middle")}
    ${label(590, 140, "load profile", 10.5, C.dc, "end")}
    <line x1="300" y1="50" x2="300" y2="250" stroke="${C.muted}" stroke-dasharray="3 4"/>
    ${label(300, 286, "evening peak after solar noon", 9.5, C.muted, "middle")}
    ${label(390, 312, "Energy balance compares kWh, not kW. A system can meet peak power and still fail the daily energy requirement.", 10.5, C.text, "middle")}
  </svg>`;
}

function cableRouting(): string {
  return `<svg viewBox="0 0 760 320" role="img" aria-label="DC and AC cable routing with segregation and support">
    ${pvModule(40, 60, 100, 60, "Array")}
    ${box(200, 64, 90, 52, "DC combiner", "", C.dc)}
    ${box(360, 64, 100, 52, "Inverter", "", C.ac)}
    ${box(550, 64, 110, 52, "AC DB", "", C.ac)}
    <line x1="140" y1="84" x2="200" y2="84" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="290" y1="84" x2="360" y2="84" stroke="${C.dcPos}" stroke-width="2"/>
    <line x1="460" y1="84" x2="550" y2="84" stroke="${C.ac}" stroke-width="2"/>
    <path d="M 140 110 L 140 190 L 330 190" fill="none" stroke="${C.dc}" stroke-width="2"/>
    ${label(240, 184, "DC cable: UV-rated, supported, in conduit", 9.5, C.dc)}
    <path d="M 480 116 L 480 240 L 650 240 L 650 116" fill="none" stroke="${C.ac}" stroke-width="2"/>
    ${label(580, 256, "AC cable: separate route", 9.5, C.ac, "middle")}
    ${label(380, 292, "Segregation prevents induced noise and keeps fault energy in the circuit that is protected for it.", 10.5, C.muted, "middle")}
    <line x1="360" y1="140" x2="360" y2="170" stroke="${C.earth}" stroke-width="1.5"/>
    ${earthSymbol(360, 170)}
  </svg>`;
}

function circle(x: number, y: number): string {
  return `<circle cx="${x}" cy="${y}" r="5" fill="${C.dcPos}"/>`;
}

/* ------------------------------------------------------------------ *
 * Dispatch
 * ------------------------------------------------------------------ */

const FIGURES: Record<string, () => string> = {
  "pv-cell-construction": cellConstruction,
  "pv-pn-junction": pnJunction,
  "pv-iv-curve": ivCurve,
  "pv-series-parallel": seriesParallel,
  "pv-bypass-diode": bypassDiode,
  "pv-standalone-system": standaloneSystem,
  "pv-grid-tied-system": gridTiedSystem,
  "pv-hybrid-system": hybridSystem,
  "pv-ac-dc-coupled": acDcCoupled,
  "pv-mppt-operation": mpptOperation,
  "pv-dc-protection": dcProtection,
  "pv-single-line-diagram": singleLineDiagram,
  "pv-earthing-bonding": earthingBonding,
  "pv-mounting-structure": mountingStructure,
  "pv-installation-sequence": installationSequence,
  "pv-test-setup": testSetup,
  "pv-fault-paths": faultPaths,
  "pv-battery-bank": batteryBank,
  "pv-shading-geometry": shadingGeometry,
  "pv-string-voltage-window": stringVoltageWindow,
  "pv-energy-balance": energyBalance,
  "pv-cable-routing": cableRouting,
};

/** Returns a complete SVG for a PV figure kind, or null if the kind is not a PV figure. */
export function pvFigureSvg(kind: string): string | null {
  const draw = FIGURES[kind];
  return draw ? draw() : null;
}

/** The diagram kinds this module provides, for schema/test coverage. */
export const PV_FIGURE_KINDS = Object.keys(FIGURES);
