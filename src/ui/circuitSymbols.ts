// src/ui/circuitSymbols.ts
//
// Professional circuit schematic symbols, shared by every place the platform
// draws a circuit: the lesson `circuit` block, the electronics laboratory, the
// lamp fault laboratory and the static lesson diagrams.
//
// Symbol conventions follow the standard schematic idiom used in engineering
// textbooks such as Irwin & Nelms, "Basic Engineering Circuit Analysis":
//
//   • an independent voltage source is a circle with a + and − inside
//   • a battery is the long/short plate symbol
//   • a resistor is the classic zig-zag
//   • an incandescent lamp is a circle with a filament inside
//   • a switch is a gap with a pivoting blade
//   • earth ground is a tapering three-bar symbol
//   • a junction is a filled dot; a plain crossing is not a connection
//
// Every function returns an SVG fragment string. Colours come from the
// `--schematic-*` tokens declared in src/styles/vector.css so the symbols read
// correctly on the dark instrument canvas (graphite-950) and never render as
// invisible strokes. Fallbacks are provided in case the tokens are absent.

export const WIRE = "var(--schematic-wire, #93a3b8)";
export const COMPONENT = "var(--schematic-component, #f2a900)";
export const SOURCE = "var(--schematic-source, #38bdf8)";
export const CURRENT = "var(--schematic-current, #34d399)";
export const VOLTAGE = "var(--schematic-voltage, #38bdf8)";
export const HIGHLIGHT = "var(--schematic-highlight, #f59e0b)";
export const LABEL = "var(--schematic-label, #e2e8f0)";
export const DIM = "var(--schematic-dim, #7c8a99)";
export const ERROR = "var(--schematic-error, #f87171)";

const MONO = "var(--font-mono, monospace)";

export interface SymbolOptions {
  color?: string;
  /** Value/label text drawn beside or inside the symbol. */
  label?: string;
  /** Short reference text (e.g. the node name) drawn in the dim register. */
  ref?: string;
  width?: number;
  size?: number;
}

function num(n: number): string {
  return String(Math.round(n * 100) / 100);
}

/* ---------------------------------------------------------------------------
 * Wires and junctions
 * ------------------------------------------------------------------------- */

/** A straight conductor between two points. */
export function wire(x1: number, y1: number, x2: number, y2: number, color = WIRE, width = 3): string {
  return `<line x1="${num(x1)}" y1="${num(y1)}" x2="${num(x2)}" y2="${num(y2)}" stroke="${color}" stroke-width="${width}" stroke-linecap="square" stroke-linejoin="miter"/>`;
}

/** An orthogonal conductor (an elbow) joining two points. */
export function elbow(x1: number, y1: number, x2: number, y2: number, color = WIRE, width = 3): string {
  const midY = (y1 + y2) / 2;
  return `<path d="M ${num(x1)} ${num(y1)} V ${num(midY)} H ${num(x2)} V ${num(y2)}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="miter" stroke-linecap="square"/>`;
}

/** A filled connection dot (where three or more conductors meet). */
export function junction(x: number, y: number, r = 8, color = CURRENT): string {
  return `<circle cx="${num(x)}" cy="${num(y)}" r="${r}" fill="${color}" stroke="white" stroke-width="2"/>`;
}

/** A small open terminal dot (the end of a switch or measurement point). */
export function terminal(x: number, y: number, r = 3, color = WIRE): string {
  return `<circle cx="${num(x)}" cy="${num(y)}" r="${r}" fill="${color}"/>`;
}

/* ---------------------------------------------------------------------------
 * Passive components
 * ------------------------------------------------------------------------- */

/** A resistor drawn as the classic zig-zag between two points. */
export function resistor(x1: number, y1: number, x2: number, y2: number, opts: SymbolOptions = {}): string {
  const color = opts.color ?? COMPONENT;
  const width = opts.width ?? 3;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const amp = 10; // half-height of the zig-zag
  const segs = 6;
  const pts: string[] = [`${num(x1)} ${num(y1)}`];
  for (let s = 1; s < segs; s += 1) {
    const t = s / segs;
    const cx = x1 + dx * t;
    const cy = y1 + dy * t;
    const dir = s % 2 === 1 ? 1 : -1;
    pts.push(`${num(cx + nx * amp * dir)} ${num(cy + ny * amp * dir)}`);
  }
  pts.push(`${num(x2)} ${num(y2)}`);
  return `<polyline points="${pts.join(" ")}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="miter" stroke-linecap="square"/>`;
}

/** An incandescent lamp: a circle with a filament, and an optional glow. */
export function lamp(cx: number, cy: number, r: number, opts: { color?: string; on?: boolean } = {}): string {
  const color = opts.color ?? COMPONENT;
  const on = opts.on ?? false;
  const glow = on ? `<circle cx="${num(cx)}" cy="${num(cy)}" r="${r}" fill="${color}" opacity="0.22"/>` : "";
  const filament = `<path d="M ${num(cx - r * 0.55)} ${num(cy - r * 0.55)} L ${num(cx + r * 0.55)} ${num(cy + r * 0.55)} M ${num(cx - r * 0.55)} ${num(cy + r * 0.55)} L ${num(cx + r * 0.55)} ${num(cy - r * 0.55)}" stroke="${on ? "#fff7df" : color}" stroke-width="1.6" stroke-linecap="round"/>`;
  return `${glow}<circle cx="${num(cx)}" cy="${num(cy)}" r="${r}" fill="none" stroke="${color}" stroke-width="2.2"/>${filament}`;
}

/** A fuse: a small rectangle with the element running through it. */
export function fuse(x1: number, y1: number, x2: number, y2: number, opts: { color?: string; blown?: boolean } = {}): string {
  const color = opts.color ?? COMPONENT;
  const blown = opts.blown ?? false;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const half = 9; // half-height of the fuse body
  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;
  const corners = [
    `${num(x1 + nx * -half)} ${num(y1 + ny * -half)}`,
    `${num(x1 + nx * half)} ${num(y1 + ny * half)}`,
    `${num(x2 + nx * half)} ${num(y2 + ny * half)}`,
    `${num(x2 + nx * -half)} ${num(y2 + ny * -half)}`,
  ].join(" ");
  const body = `<polygon points="${corners}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linejoin="round"/>`;
  const elementColor = blown ? ERROR : "#fff7df";
  let element: string;
  if (blown) {
    // A broken element: two stubs that do not meet in the middle.
    element =
      `<line x1="${num(x1)}" y1="${num(y1)}" x2="${num(midX - 4 * ux)}" y2="${num(midY - 4 * uy)}" stroke="${elementColor}" stroke-width="1.4"/>` +
      `<line x1="${num(midX + 4 * ux)}" y1="${num(midY + 4 * uy)}" x2="${num(x2)}" y2="${num(y2)}" stroke="${elementColor}" stroke-width="1.4"/>`;
  } else {
    element = `<line x1="${num(x1)}" y1="${num(y1)}" x2="${num(x2)}" y2="${num(y2)}" stroke="${elementColor}" stroke-width="1.4"/>`;
  }
  return body + element;
}

/* ---------------------------------------------------------------------------
 * Active sources
 * ------------------------------------------------------------------------- */

/**
 * An independent voltage source: a circle with + and − inside. Terminals are
 * at the top and bottom of the circle. The value is written beside it.
 */
export function voltageSource(cx: number, cy: number, r: number, opts: { color?: string; value?: string; label?: string } = {}): string {
  const color = opts.color ?? SOURCE;
  const value = opts.value ?? "";
  const label = opts.label ?? "";
  const parts: string[] = [];
  parts.push(`<circle cx="${num(cx)}" cy="${num(cy)}" r="${r}" fill="#ffffff" stroke="${color}" stroke-width="3"/>`);
  parts.push(`<text x="${num(cx)}" y="${num(cy - r * 0.34)}" text-anchor="middle" dominant-baseline="central" fill="${VOLTAGE}" font-size="22" font-family="var(--font-sans, sans-serif)" font-weight="700">+</text>`);
  parts.push(`<text x="${num(cx)}" y="${num(cy + r * 0.44)}" text-anchor="middle" dominant-baseline="central" fill="${VOLTAGE}" font-size="22" font-family="var(--font-sans, sans-serif)" font-weight="700">−</text>`);
  if (label) {
    parts.push(`<text x="${num(cx)}" y="${num(cy - r - 24)}" text-anchor="middle" fill="${LABEL}" font-size="20" font-family="var(--font-sans, sans-serif)" font-weight="650">${escapeXml(label)}</text>`);
  }
  if (value) {
    parts.push(`<text x="${num(cx)}" y="${num(cy - r - 2)}" text-anchor="middle" fill="${DIM}" font-size="17" font-family="var(--font-sans, sans-serif)">${escapeXml(value)}</text>`);
  }
  return parts.join("");
}

/**
 * A battery (a DC cell): a long plate for the positive terminal and a short,
 * thicker plate for the negative terminal, oriented along the wire axis. The
 * leads run from the symbol's end points to the plates, so the symbol is a
 * complete, self-contained battery on the wire it is given.
 */
export function battery(x1: number, y1: number, x2: number, y2: number, opts: { color?: string; value?: string; label?: string } = {}): string {
  const color = opts.color ?? SOURCE;
  const value = opts.value ?? "";
  const label = opts.label ?? "";
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const plateHalf = 11; // half-length of the plates
  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;
  const longCx = midX - ux * 4;
  const longCy = midY - uy * 4;
  const shortCx = midX + ux * 4;
  const shortCy = midY + uy * 4;
  const parts: string[] = [];
  // Leads from the end points to the plates.
  parts.push(wire(x1, y1, longCx, longCy));
  parts.push(wire(shortCx, shortCy, x2, y2));
  // Long plate (positive terminal).
  parts.push(`<line x1="${num(longCx - nx * plateHalf)}" y1="${num(longCy - ny * plateHalf)}" x2="${num(longCx + nx * plateHalf)}" y2="${num(longCy + ny * plateHalf)}" stroke="${color}" stroke-width="2.2" stroke-linecap="round"/>`);
  // Short, thick plate (negative terminal).
  parts.push(`<line x1="${num(shortCx - nx * 6)}" y1="${num(shortCy - ny * 6)}" x2="${num(shortCx + nx * 6)}" y2="${num(shortCy + ny * 6)}" stroke="${color}" stroke-width="4" stroke-linecap="round"/>`);
  if (label) {
    parts.push(`<text x="${num(midX + nx * 26)}" y="${num(midY + ny * 26 + 4)}" text-anchor="middle" fill="${LABEL}" font-size="12" font-family="${MONO}">${escapeXml(label)}</text>`);
  }
  if (value) {
    parts.push(`<text x="${num(midX + nx * 26)}" y="${num(midY + ny * 26 - 10)}" text-anchor="middle" fill="${LABEL}" font-size="11" font-family="${MONO}">${escapeXml(value)}</text>`);
  }
  return parts.join("");
}

/* ---------------------------------------------------------------------------
 * Ground
 * ------------------------------------------------------------------------- */

/** Earth ground: a vertical stub and three tapering bars. */
export function ground(x: number, y: number, opts: { color?: string; label?: string } = {}): string {
  const color = opts.color ?? WIRE;
  const label = opts.label ?? "";
  const parts: string[] = [];
  parts.push(`<line x1="${num(x)}" y1="${num(y)}" x2="${num(x)}" y2="${num(y + 12)}" stroke="${color}" stroke-width="2.5"/>`);
  parts.push(`<line x1="${num(x - 12)}" y1="${num(y + 12)}" x2="${num(x + 12)}" y2="${num(y + 12)}" stroke="${color}" stroke-width="2.5"/>`);
  parts.push(`<line x1="${num(x - 8)}" y1="${num(y + 17)}" x2="${num(x + 8)}" y2="${num(y + 17)}" stroke="${color}" stroke-width="2.2"/>`);
  parts.push(`<line x1="${num(x - 4)}" y1="${num(y + 22)}" x2="${num(x + 4)}" y2="${num(y + 22)}" stroke="${color}" stroke-width="2"/>`);
  if (label) {
    parts.push(`<text x="${num(x + 16)}" y="${num(y + 40)}" text-anchor="start" fill="${DIM}" font-size="17" font-family="var(--font-sans, sans-serif)">${escapeXml(label)}</text>`);
  }
  return parts.join("");
}

/* ---------------------------------------------------------------------------
 * Switch
 * ------------------------------------------------------------------------- */

/**
 * A single-pole switch: two terminals with a blade that either bridges them
 * (closed) or swings clear (open).
 */
export function switchSymbol(x1: number, y1: number, x2: number, y2: number, closed: boolean, opts: { color?: string; label?: string } = {}): string {
  const color = opts.color ?? WIRE;
  const label = opts.label ?? "";
  const parts: string[] = [];
  parts.push(terminal(x1, y1, 3, color));
  parts.push(terminal(x2, y2, 3, color));
  if (closed) {
    parts.push(`<line x1="${num(x1)}" y1="${num(y1)}" x2="${num(x2)}" y2="${num(y2)}" stroke="${color}" stroke-width="2.2"/>`);
  } else {
    // The blade pivots from the left terminal and lifts clear of the right one.
    const lift = 16;
    parts.push(`<line x1="${num(x1)}" y1="${num(y1)}" x2="${num(x2 - 4)}" y2="${num(y2 - lift)}" stroke="${color}" stroke-width="2.2"/>`);
  }
  if (label) {
    parts.push(`<text x="${num((x1 + x2) / 2)}" y="${num(y1 - 9)}" text-anchor="middle" fill="${DIM}" font-size="10" font-family="${MONO}">${escapeXml(label)}</text>`);
  }
  return parts.join("");
}

/* ---------------------------------------------------------------------------
 * Annotations
 * ------------------------------------------------------------------------- */

/* ---------------------------------------------------------------------------
 * Capacitor and inductor (energy-storage elements)
 * ------------------------------------------------------------------------- */

/** A capacitor drawn as two parallel plates perpendicular to the wire axis. */
export function capacitor(x1: number, y1: number, x2: number, y2: number, opts: SymbolOptions = {}): string {
  const color = opts.color ?? COMPONENT;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const half = 8;
  const gap = 4;
  const cx = (x1 + x2) / 2;
  const cy = (y1 + y2) / 2;
  const p1x = cx - ux * gap;
  const p1y = cy - uy * gap;
  const p2x = cx + ux * gap;
  const p2y = cy + uy * gap;
  const parts: string[] = [];
  parts.push(wire(x1, y1, p1x, p1y, color, opts.width ?? 2));
  parts.push(wire(p2x, p2y, x2, y2, color, opts.width ?? 2));
  parts.push(`<line x1="${num(p1x - nx * half)}" y1="${num(p1y - ny * half)}" x2="${num(p1x + nx * half)}" y2="${num(p1y + ny * half)}" stroke="${color}" stroke-width="3" stroke-linecap="square"/>`);
  parts.push(`<line x1="${num(p2x - nx * half)}" y1="${num(p2y - ny * half)}" x2="${num(p2x + nx * half)}" y2="${num(p2y + ny * half)}" stroke="${color}" stroke-width="3" stroke-linecap="square"/>`);
  return parts.join("");
}

/** An inductor drawn as a chain of semicircular loops along the wire axis. */
export function inductor(x1: number, y1: number, x2: number, y2: number, opts: SymbolOptions = {}): string {
  const color = opts.color ?? COMPONENT;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const loops = 4;
  const lead = 4;
  const s1x = x1 + ux * lead;
  const s1y = y1 + uy * lead;
  const s2x = x2 - ux * lead;
  const s2y = y2 - uy * lead;
  const inner = len - lead * 2;
  const step = inner / loops;
  let d = `M ${num(s1x)} ${num(s1y)}`;
  for (let i = 0; i < loops; i += 1) {
    const arcX = s1x + ux * step * (i + 1);
    const arcY = s1y + uy * step * (i + 1);
    const dir = i % 2 === 0 ? 0 : 1;
    d += ` A ${num(step / 2)} ${num(step / 2)} 0 0 ${dir} ${num(arcX)} ${num(arcY)}`;
  }
  const parts: string[] = [];
  parts.push(wire(x1, y1, s1x, s1y, color, opts.width ?? 2));
  parts.push(wire(s2x, s2y, x2, y2, color, opts.width ?? 2));
  parts.push(`<path d="${d}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="square" stroke-linejoin="miter"/>`);
  return parts.join("");
}

/* ---------------------------------------------------------------------------
 * Active sources along an axis
 *
 * Unlike `voltageSource` (which assumes a vertical orientation), these draw
 * the source along the segment connecting its two terminals so it can sit on a
 * horizontal or vertical wire without manual rotation.
 * ------------------------------------------------------------------------- */

/** An ideal independent voltage source along a wire segment: + toward (x1,y1). */
export function voltageSourceAxis(x1: number, y1: number, x2: number, y2: number, opts: { color?: string; value?: string; label?: string; r?: number } = {}): string {
  const color = opts.color ?? SOURCE;
  const value = opts.value ?? "";
  const label = opts.label ?? "";
  const r = opts.r ?? 16;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const cx = (x1 + x2) / 2;
  const cy = (y1 + y2) / 2;
  const plusX = cx - ux * r * 0.42;
  const plusY = cy - uy * r * 0.42;
  const minusX = cx + ux * r * 0.42;
  const minusY = cy + uy * r * 0.42;
  const parts: string[] = [];
  parts.push(wire(x1, y1, cx - ux * r, cy - uy * r, color));
  parts.push(wire(cx + ux * r, cy + uy * r, x2, y2, color));
  parts.push(`<circle cx="${num(cx)}" cy="${num(cy)}" r="${r}" fill="#ffffff" stroke="${color}" stroke-width="3"/>`);
  parts.push(`<text x="${num(plusX)}" y="${num(plusY)}" text-anchor="middle" dominant-baseline="central" fill="${color}" font-size="12" font-family="${MONO}" font-weight="600">+</text>`);
  parts.push(`<text x="${num(minusX)}" y="${num(minusY)}" text-anchor="middle" dominant-baseline="central" fill="${VOLTAGE}" font-size="22" font-family="var(--font-sans, sans-serif)" font-weight="700">−</text>`);
  // Labels: below the source when vertical, to the side when horizontal.
  const vertical = Math.abs(uy) >= Math.abs(ux);
  if (vertical) {
    const sign = uy >= 0 ? 1 : -1;
    if (label) parts.push(`<text x="${num(cx)}" y="${num(cy + sign * (r + 45))}" text-anchor="middle" fill="${LABEL}" font-size="20" font-family="var(--font-sans, sans-serif)" font-weight="650">${escapeXml(label)}</text>`);
    if (value) parts.push(`<text x="${num(cx)}" y="${num(cy + sign * (r + 69))}" text-anchor="middle" fill="${DIM}" font-size="17" font-family="var(--font-sans, sans-serif)">${escapeXml(value)}</text>`);
  } else {
    const sign = ux >= 0 ? 1 : -1;
    if (label) parts.push(`<text x="${num(cx + sign * (r + 12))}" y="${num(cy + 4)}" text-anchor="start" fill="${LABEL}" font-size="20" font-family="var(--font-sans, sans-serif)" font-weight="650">${escapeXml(label)}</text>`);
    if (value) parts.push(`<text x="${num(cx + sign * (r + 12))}" y="${num(cy + 24)}" text-anchor="start" fill="${DIM}" font-size="17" font-family="var(--font-sans, sans-serif)">${escapeXml(value)}</text>`);
  }
  return parts.join("");
}

/** An independent current source: a circle with an arrow pointing (x1,y1)→(x2,y2). */
export function currentSourceAxis(x1: number, y1: number, x2: number, y2: number, opts: { color?: string; value?: string; label?: string; r?: number } = {}): string {
  const color = opts.color ?? SOURCE;
  const value = opts.value ?? "";
  const label = opts.label ?? "";
  const r = opts.r ?? 16;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const cx = (x1 + x2) / 2;
  const cy = (y1 + y2) / 2;
  const parts: string[] = [];
  parts.push(wire(x1, y1, cx - ux * r, cy - uy * r, color));
  parts.push(wire(cx + ux * r, cy + uy * r, x2, y2, color));
  parts.push(`<circle cx="${num(cx)}" cy="${num(cy)}" r="${r}" fill="#ffffff" stroke="${color}" stroke-width="3"/>`);
  const tailX = cx - ux * r * 0.55;
  const tailY = cy - uy * r * 0.55;
  const headX = cx + ux * r * 0.55;
  const headY = cy + uy * r * 0.55;
  const bx = headX - ux * 7;
  const by = headY - uy * 7;
  parts.push(`<line x1="${num(tailX)}" y1="${num(tailY)}" x2="${num(headX)}" y2="${num(headY)}" stroke="${CURRENT}" stroke-width="2.5"/>`);
  parts.push(`<polygon points="${num(headX)},${num(headY)} ${num(bx + nx * 3.5)},${num(by + ny * 3.5)} ${num(bx - nx * 3.5)},${num(by - ny * 3.5)}" fill="${CURRENT}"/>`);
  const vertical = Math.abs(uy) >= Math.abs(ux);
  if (vertical) {
    const sign = uy >= 0 ? 1 : -1;
    if (label) parts.push(`<text x="${num(cx)}" y="${num(cy + sign * (r + 45))}" text-anchor="middle" fill="${LABEL}" font-size="20" font-family="var(--font-sans, sans-serif)" font-weight="650">${escapeXml(label)}</text>`);
    if (value) parts.push(`<text x="${num(cx)}" y="${num(cy + sign * (r + 69))}" text-anchor="middle" fill="${DIM}" font-size="17" font-family="var(--font-sans, sans-serif)">${escapeXml(value)}</text>`);
  } else {
    const sign = ux >= 0 ? 1 : -1;
    if (label) parts.push(`<text x="${num(cx + sign * (r + 12))}" y="${num(cy + 4)}" text-anchor="start" fill="${LABEL}" font-size="20" font-family="var(--font-sans, sans-serif)" font-weight="650">${escapeXml(label)}</text>`);
    if (value) parts.push(`<text x="${num(cx + sign * (r + 12))}" y="${num(cy + 24)}" text-anchor="start" fill="${DIM}" font-size="17" font-family="var(--font-sans, sans-serif)">${escapeXml(value)}</text>`);
  }
  return parts.join("");
}

/** A dependent voltage source drawn as a diamond with + and − inside. */
export function dependentVoltageSourceAxis(x1: number, y1: number, x2: number, y2: number, opts: { color?: string; value?: string; label?: string; r?: number } = {}): string {
  const color = opts.color ?? SOURCE;
  const value = opts.value ?? "";
  const label = opts.label ?? "";
  const r = opts.r ?? 18;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const cx = (x1 + x2) / 2;
  const cy = (y1 + y2) / 2;
  const parts: string[] = [];
  parts.push(wire(x1, y1, cx - ux * r, cy - uy * r, color));
  parts.push(wire(cx + ux * r, cy + uy * r, x2, y2, color));
  const diamond = [
    `${num(cx - ux * r)} ${num(cy - uy * r)}`,
    `${num(cx - nx * r * 0.62)} ${num(cy - ny * r * 0.62)}`,
    `${num(cx + ux * r)} ${num(cy + uy * r)}`,
    `${num(cx + nx * r * 0.62)} ${num(cy + ny * r * 0.62)}`,
  ].join(" ");
  parts.push(`<polygon points="${diamond}" fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="miter"/>`);
  const plusX = cx - ux * r * 0.45;
  const plusY = cy - uy * r * 0.45;
  const minusX = cx + ux * r * 0.45;
  const minusY = cy + uy * r * 0.45;
  parts.push(`<text x="${num(plusX)}" y="${num(plusY)}" text-anchor="middle" dominant-baseline="central" fill="${color}" font-size="12" font-family="${MONO}" font-weight="600">+</text>`);
  parts.push(`<text x="${num(minusX)}" y="${num(minusY)}" text-anchor="middle" dominant-baseline="central" fill="${VOLTAGE}" font-size="22" font-family="var(--font-sans, sans-serif)" font-weight="700">−</text>`);
  if (label) parts.push(`<text x="${num(cx + nx * (r + 12))}" y="${num(cy + ny * (r + 12) + 4)}" text-anchor="middle" fill="${LABEL}" font-size="12" font-family="${MONO}">${escapeXml(label)}</text>`);
  if (value) parts.push(`<text x="${num(cx + nx * (r + 12))}" y="${num(cy + ny * (r + 12) - 10)}" text-anchor="middle" fill="${LABEL}" font-size="11" font-family="${MONO}">${escapeXml(value)}</text>`);
  return parts.join("");
}

/** A current arrow along a conductor, with an optional label. */
export function currentArrow(x1: number, y1: number, x2: number, y2: number, opts: { color?: string; label?: string; size?: number } = {}): string {
  const color = opts.color ?? CURRENT;
  const label = opts.label ?? "";
  const size = opts.size ?? 7;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const px = -uy;
  const py = ux;
  const tipX = x2;
  const tipY = y2;
  const baseX = x2 - ux * size * 1.9;
  const baseY = y2 - uy * size * 1.9;
  const parts: string[] = [];
  parts.push(`<line x1="${num(x1)}" y1="${num(y1)}" x2="${num(tipX)}" y2="${num(tipY)}" stroke="${color}" stroke-width="2.5"/>`);
  parts.push(`<polygon points="${num(tipX)},${num(tipY)} ${num(baseX + px * size * 0.6)},${num(baseY + py * size * 0.6)} ${num(baseX - px * size * 0.6)},${num(baseY - py * size * 0.6)}" fill="${color}"/>`);
  if (label) {
    parts.push(`<text x="${num((x1 + x2) / 2 + px * 13)}" y="${num((y1 + y2) / 2 + py * 13)}" text-anchor="middle" fill="${color}" font-size="17" font-family="var(--font-sans, sans-serif)" font-weight="700">${escapeXml(label)}</text>`);
  }
  return parts.join("");
}

/** A node reference: a small dot with a dim label beside it. */
export function node(x: number, y: number, ref: string, opts: { color?: string; dx?: number; dy?: number; anchor?: "start" | "middle" | "end" } = {}): string {
  const color = opts.color ?? SOURCE;
  const dx = opts.dx ?? 10;
  const dy = opts.dy ?? -8;
  const anchor = opts.anchor ?? "start";
  return `<circle cx="${num(x)}" cy="${num(y)}" r="2.6" fill="${color}"/>` +
    `<text x="${num(x + dx)}" y="${num(y + dy)}" text-anchor="${anchor}" fill="${DIM}" font-size="11" font-family="${MONO}">${escapeXml(ref)}</text>`;
}

/** A plain text label. */
export function text(x: number, y: number, str: string, opts: { color?: string; size?: number; anchor?: "start" | "middle" | "end"; weight?: number; mono?: boolean } = {}): string {
  const color = opts.color ?? LABEL;
  const size = opts.size ?? 12;
  const anchor = opts.anchor ?? "middle";
  const weight = opts.weight ?? 400;
  const font = opts.mono === false ? "inherit" : MONO;
  return `<text x="${num(x)}" y="${num(y)}" text-anchor="${anchor}" fill="${color}" font-size="${size}" font-family="${font}" font-weight="${weight}">${escapeXml(str)}</text>`;
}

function escapeXml(value: unknown): string {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
