// src/ui/math.ts
//
// Vector's mathematical typesetting layer.
//
// Every mathematical expression on the platform is rendered through this
// module, so mathematics is always properly typeset (KaTeX) rather than shown
// as escaped plain text. Two entry points matter to the rest of the app:
//
//   • `typeset(latex, opts)` renders LaTeX to safe, self-contained HTML using
//     KaTeX. It never throws: an unparseable expression degrades to escaped
//     plain text so a typo in content cannot break a lesson.
//   • `asciiToLatex(text)` converts the ASCII mathematics used throughout the
//     content model ("V = W / Q", "P = V*I = I^2*R = V^2/R", "R = rho * L / A")
//     into LaTeX. It is deterministic and only transforms what it recognises,
//     so content authors can keep writing the same ASCII and get typeset math,
//     or supply an exact `latex` override for forms the converter does not need
//     to know about.
//
// Design notes:
//   - `trust: false` — KaTeX renders only its own markup; the LaTeX string is
//     data, never HTML, and is never injected raw.
//   - `throwOnError: false` — content must never crash a lesson.
//   - Output is `htmlAndMathml` so equations are accessible and copyable.

import katex from "katex";

export interface MathOptions {
  /** True for a centred display equation, false for inline. */
  display?: boolean;
  /** Colour for the rendered math (any CSS colour). Defaults to inherit. */
  color?: string;
}

/**
 * Renders LaTeX to safe HTML via KaTeX. Never throws: on error the input is
 * HTML-escaped and returned verbatim so a lesson still renders.
 */
export function typeset(latex: string, opts: MathOptions = {}): string {
  const display = opts.display ?? false;
  try {
    return katex.renderToString(latex, {
      displayMode: display,
      throwOnError: false,
      strict: false,
      trust: false,
      output: "htmlAndMathml",
      leqno: false,
      fleqn: false,
      colorIsTextColor: false,
      maxSize: 20,
      maxExpand: 1000,
    });
  } catch {
    return escapeText(latex);
  }
}

/** Typesets an inline expression (no display spacing). */
export function typesetInline(latex: string): string {
  return typeset(latex, { display: false });
}

/** Typesets a display expression. */
export function typesetDisplay(latex: string): string {
  return typeset(latex, { display: true });
}

/** HTML-escapes arbitrary text (mirrors lessonBlocks.escapeText). */
export function escapeText(value: unknown): string {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/* ---------------------------------------------------------------------------
 * ASCII → LaTeX converter
 *
 * The content model stores relationships as readable ASCII. This converter
 * turns that into LaTeX. It is deliberately conservative: it recognises the
 * finite vocabulary the programme actually uses and leaves anything else
 * untouched (so KaTeX can still render it, or fall back safely).
 * ------------------------------------------------------------------------- */

/** Greek and composite symbol names used in the content. */
const GREEK: Record<string, string> = {
  epsilon0: "\\varepsilon_{0}",
  epsilonr: "\\varepsilon_{r}",
  mu0: "\\mu_{0}",
  alpha: "\\alpha",
  beta: "\\beta",
  gamma: "\\gamma",
  delta: "\\delta",
  epsilon: "\\epsilon",
  varepsilon: "\\varepsilon",
  zeta: "\\zeta",
  eta: "\\eta",
  theta: "\\theta",
  iota: "\\iota",
  kappa: "\\kappa",
  lambda: "\\lambda",
  mu: "\\mu",
  nu: "\\nu",
  xi: "\\xi",
  pi: "\\pi",
  rho: "\\rho",
  sigma: "\\sigma",
  tau: "\\tau",
  upsilon: "\\upsilon",
  phi: "\\phi",
  chi: "\\chi",
  psi: "\\psi",
  omega: "\\omega",
  Delta: "\\Delta",
  Gamma: "\\Gamma",
  Theta: "\\Theta",
  Lambda: "\\Lambda",
  Xi: "\\Xi",
  Pi: "\\Pi",
  Sigma: "\\Sigma",
  Phi: "\\Phi",
  Psi: "\\Psi",
  Omega: "\\Omega",
};

/** Function names that take a parenthesised argument. */
const FUNCTIONS: Record<string, string> = {
  log10: "\\log_{10}",
  log2: "\\log_{2}",
  sqrt: "\\sqrt",
  exp: "\\exp",
  ln: "\\ln",
  log: "\\log",
  sin: "\\sin",
  cos: "\\cos",
  tan: "\\tan",
  sinh: "\\sinh",
  cosh: "\\cosh",
  tanh: "\\tanh",
  arcsin: "\\arcsin",
  arccos: "\\arccos",
  arctan: "\\arctan",
  floor: "\\operatorname{floor}",
  ceil: "\\operatorname{ceil}",
  min: "\\min",
  max: "\\max",
};

/** Returns the index of the matching close paren/bracket for `open` at `start`. */
function matchingDelimiter(s: string, start: number, open: string, close: string): number {
  let depth = 0;
  for (let j = start; j < s.length; j += 1) {
    if (s[j] === open) depth += 1;
    else if (s[j] === close) {
      depth -= 1;
      if (depth === 0) return j;
    }
  }
  return -1;
}

/**
 * Replaces `name( ... )` with `\name{ ... }` (or `\left| ... \right|` for
 * `abs`). Handles nested parentheses so `sqrt( (1/(2*pi)) * ... )` survives.
 */
function convertFunctions(input: string): string {
  let out = "";
  let i = 0;
  while (i < input.length) {
    // Locate the next `name(` for a recognised function.
    const m = /([a-zA-Z][a-zA-Z0-9]*)\s*\(/.exec(input.slice(i));
    if (!m || m.index === undefined) {
      out += input.slice(i);
      break;
    }
    const name = m[1];
    const fn = FUNCTIONS[name];
    if (!fn) {
      // Not a function we convert: copy up to and including the `(`.
      const at = i + m.index + m[0].length;
      out += input.slice(i, at);
      i = at;
      continue;
    }
    // Copy the text before the name.
    out += input.slice(i, i + m.index);
    const openIndex = i + m.index + m[0].length - 1; // position of "("
    const closeIndex = matchingDelimiter(input, openIndex, "(", ")");
    if (closeIndex === -1) {
      out += input.slice(i + m.index);
      break;
    }
    const arg = input.slice(openIndex + 1, closeIndex);
    out += name === "abs" ? `\\left|${arg}\\right|` : `${fn}{${arg}}`;
    i = closeIndex + 1;
  }
  return out;
}

/**
 * Converts explicit `_x` / `^x` sub/superscripts. Returns the inner atom
 * (without any outer braces) so the wrapper braces are added exactly once.
 */
function convertScripts(input: string): string {
  const readAtom = (s: string, start: number): { atom: string; end: number } => {
    if (s[start] === "{") {
      const close = matchingDelimiter(s, start, "{", "}");
      if (close !== -1) return { atom: s.slice(start + 1, close), end: close + 1 };
    }
    if (s[start] === "(") {
      const close = matchingDelimiter(s, start, "(", ")");
      if (close !== -1) return { atom: s.slice(start, close + 1), end: close + 1 };
    }
    let j = start;
    while (j < s.length && /[A-Za-z0-9]/.test(s[j])) j += 1;
    if (j === start) return { atom: "", end: start };
    return { atom: s.slice(start, j), end: j };
  };

  let out = "";
  let i = 0;
  while (i < input.length) {
    const c = input[i];
    if (c === "_" || c === "^") {
      const next = readAtom(input, i + 1);
      if (next.atom) {
        out += c === "_" ? `_{${next.atom}}` : `^{${next.atom}}`;
        i = next.end;
        continue;
      }
    }
    out += c;
    i += 1;
  }
  return out;
}

/**
 * Converts a trailing digit after a reference-designator letter into a
 * subscript: `R1` → `R_{1}`, `R12` → `R_{12}`, `T0` → `T_{0}`. Only letters
 * immediately followed by digits (with no intervening `^` or `_`) are treated.
 */
function convertDesignatorSubscripts(input: string): string {
  return input.replace(/([A-Za-z])(\d+)/g, (_whole, letter: string, digits: string) => `${letter}_{${digits}}`);
}

/**
 * Converts a simple `A / B` fraction into `\frac{A}{B}` where A and B are
 * "atoms": a run of identifier/subscript characters or a parenthesised group
 * with no interior operators or spaces. Anything more complex (a numerator
 * that itself contains a product, a denominator with a sum) is left as `/`,
 * which KaTeX typesets correctly anyway.
 */
function convertFractions(input: string): string {
  // Atom: word characters, braces, sub/superscripts and backslash commands,
  // or a parenthesised group with no interior operators/spaces.
  const ATOM = "[A-Za-z0-9_{}\\\\^]+|\\([^()+\\-*=/<> ]+\\)";
  const re = new RegExp(`(${ATOM})\\s*/\\s*(${ATOM})`, "g");
  return input.replace(re, (_m, left: string, right: string) => `\\frac{${left}}{${right}}`);
}

/** Replaces recognised Greek tokens with their LaTeX (longest first). */
function convertNames(input: string): string {
  const names = Object.keys(GREEK).sort((a, b) => b.length - a.length);
  let out = input;
  for (const name of names) {
    out = out.replace(new RegExp(`\\b${name}\\b`, "g"), GREEK[name]);
  }
  return out;
}

/** Converts prose/separator tokens that sit inside an expression. */
function convertSeparators(input: string): string {
  return input
    .replace(/\(\s*(equivalently|or|and|at|for|with)\s+([^)]*)\)/g, (_m, kw: string, rest: string) => `\\quad \\left(\\text{${kw} }${rest}\\right)`)
    .replace(/\(\s*(series|parallel|fractional error|open circuit|short circuit)\s*\)/g, (_m, kw: string) => `\\quad \\left(\\text{${kw}}\\right)`)
    .replace(/,\s+or\s+/g, " \\text{ or } ")
    .replace(/,\s+and\s+/g, " \\text{ and } ")
    .replace(/\s{2,}and\s{2,}/g, " \\text{ and } ")
    .replace(/\s{2,}at\s{2,}/g, " \\text{ at } ")
    .replace(/\.\.\./g, "\\dots")
    .replace(/->/g, "\\to ")
    .replace(/=>/g, "\\Rightarrow ")
    .replace(/>=/g, "\\ge ")
    .replace(/<=/g, "\\le ")
    .replace(/!=/g, "\\ne ")
    .replace(/~=/g, "\\approx ");
}

/** Converts the remaining ASCII operators into LaTeX. */
function convertOperators(input: string): string {
  return input
    .replace(/\|\|/g, "\\parallel")
    .replace(/\s+x\s+/g, " \\times ")
    .replace(/\*/g, "\\cdot ")
    .replace(/×/g, "\\cdot ")
    .replace(/·/g, "\\cdot ")
    .replace(/−/g, "-")
    .replace(/≤/g, "\\le ")
    .replace(/≥/g, "\\ge ")
    .replace(/≠/g, "\\ne ")
    .replace(/≈/g, "\\approx ")
    .replace(/→/g, "\\to ")
    .replace(/√/g, "\\sqrt ")
    .replace(/∑/g, "\\sum ")
    .replace(/∫/g, "\\int ")
    .replace(/°/g, "^{\\circ}")
    .replace(/\bSum\s*\(([^()]*)\)/g, (_m, body: string) => `\\sum ${body}`)
    .replace(/\bsum over (\w+) of\b/g, (_m, idx: string) => `\\sum_{${idx}}`)
    .replace(/\bintegral over ([^\s]+) to ([^\s]+) of\b/g, (_m, lo: string, hi: string) => `\\int_{${lo}}^{${hi}}`)
    .replace(/\bintegral\b/g, "\\int");
}

/**
 * Converts ASCII mathematics into LaTeX.
 *
 * Order matters: functions and prose separators first, then Greek names, then
 * scripts, then trailing designator subscripts, then fractions, then the
 * remaining operators.
 */
export function asciiToLatex(input: string): string {
  let s = input.trim();
  s = convertFunctions(s);
  s = convertSeparators(s);
  s = convertNames(s);
  s = convertScripts(s);
  s = convertDesignatorSubscripts(s);
  s = convertFractions(s);
  s = convertOperators(s);
  s = s.replace(/\s{2,}/g, " ").replace(/\\cdot\s*$/g, "").trim();
  return s;
}

/* ---------------------------------------------------------------------------
 * Inline mathematics in prose
 * ------------------------------------------------------------------------- */

const INLINE_DELIM = /\$([^$]+)\$|\\\(([^)]+)\\\)/g;

/**
 * Renders prose that may contain inline mathematics. `$...$` and `\(...\)`
 * runs are typeset; the surrounding text is HTML-escaped.
 */
export function inlineRichText(text: string): string {
  let out = "";
  let last = 0;
  INLINE_DELIM.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = INLINE_DELIM.exec(text)) !== null) {
    out += escapeText(text.slice(last, m.index));
    const math = m[1] ?? m[2] ?? "";
    out += `<span class="math-inline">${typesetInline(math.trim())}</span>`;
    last = m.index + m[0].length;
  }
  out += escapeText(text.slice(last));
  return out;
}

/**
 * A conservative auto-detector for un-delimited inline equations in prose.
 * Matches a symbol followed by `=` and a short right-hand side that contains
 * a digit or a mathematical operator (so "apply V = I*R" is typeset while an
 * ordinary "a = b" sentence is left alone). Bounded by word boundaries.
 */
const AUTO_INLINE = /(?:^|[\s(])([A-Za-z][A-Za-z0-9_]*(?:_\{?[A-Za-z0-9]+\}?)?\s*=\s*[^\s.,;]{1,48})(?=$|[\s.,;)])/g;

const AUTO_INLINE_SAFE = /[0-9*\/^_×·−≥≤≠ΩµμπθΔΣα-ωΑ-Ω²³]/;

/**
 * Renders prose with inline mathematics, auto-detecting the common `X = Y`
 * equations in addition to explicit `$...$` delimiters.
 */
export function richText(text: string): string {
  if (INLINE_DELIM.test(text)) return inlineRichText(text);

  let out = "";
  let last = 0;
  AUTO_INLINE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = AUTO_INLINE.exec(text)) !== null) {
    const expr = m[1];
    // Only treat it as mathematics when the right-hand side is mathematical.
    const rhs = expr.slice(expr.indexOf("=") + 1);
    if (!AUTO_INLINE_SAFE.test(rhs)) continue;
    out += escapeText(text.slice(last, m.index));
    out += `<span class="math-inline">${typesetInline(asciiToLatex(expr))}</span>`;
    last = m.index + m[0].length;
  }
  out += escapeText(text.slice(last));
  return out;
}

/** True when the expression contains a mathematical relationship (an `=`). */
export function isMathematicalExpression(text: string): boolean {
  return /[A-Za-zα-ωΑ-Ω]+\s*=\s*\S/.test(text);
}
