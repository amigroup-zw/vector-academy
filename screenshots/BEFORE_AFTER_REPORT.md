# Vector — Engineering Visual Quality Overhaul

## Before / after report

This report documents the platform-level changes made to Vector's engineering
visualisation and mathematical presentation, and the evidence that they work.
It is deliberately honest about what was fully automated, what was authored by
hand, and what remains.

---

## 1. What was wrong (the "before" state)

Audit of the pre-change pipeline found these systematic defects:

| System | Before |
|---|---|
| **Mathematics** | `equation` blocks rendered ASCII like `V = W / Q   (equivalently W = Q * V)` as escaped monospace text on a **dark graphite card**. No fractions, no sub/superscripts, no Greek, no "Where:" separation. |
| **Equations** | Dark `--graphite-950` card, light text (`#dbe6ee`), cyan symbol, mono font. |
| **Schematics** | Data-driven renderer existed, but drew on a **dark canvas** with amber/cyan/green tokens; highlight and source shared one colour; voltage and current annotations both defaulted to green. |
| **Diagrams** | 13 hand-drawn SVGs on a dark canvas with light text (`#dbe6ee`, `#9fe3b8`, `#fca5a5`) and labels as small as **9px**. |
| **Quality gates** | No visual regression, no screenshot harness, no typesetting tests. |

---

## 2. What changed (the "after" state)

### 2.1 Mathematical typesetting — new `src/ui/math.ts` + KaTeX

- KaTeX 0.19 is bundled (offline, PWA-safe) and every mathematical expression
  is rendered through a single typesetting layer.
- **`typeset(latex, {display})`** renders LaTeX to safe, accessible HTML
  (MathML + HTML). It never throws: unparseable content degrades to escaped
  text so a typo can never break a lesson.
- **`asciiToLatex(text)`** upgrades the entire existing content model
  automatically: `*`→`\cdot`, `/`→`\frac`, `^`/`_`→sup/subscript, `rho`→`\rho`,
  `R1`→`R_{1}`, `sqrt/exp/ln/log10/sin/cos`→`\sqrt/\exp/…`, `Sum(…)`→`\sum`,
  `||`→`\parallel`, `(equivalently …)`→separated prose, and more. Deterministic
  and unit-tested.
- **Inline math in prose** (`richText`): `$…$` delimiters plus a conservative
  auto-detector for the common `X = Y` equations that appear un-delimited in
  existing paragraphs.

### 2.2 Equation block redesign (schema + renderer)

The schema (`schemas/content.ts`) now carries **semantic** math fields:

- `latex` — exact LaTeX for the display equation (override; auto-derived otherwise).
- `variables` — a structured `{ symbol, name, unit }[]` "Where:" list.
- `related` — equivalent/rearranged forms.

The renderer (`renderEquation`) now produces, for the task's own example:

> **Voltage is the energy transferred per unit charge.**
>
> $$V = \frac{W}{Q}$$
>
> Where:
> - $V$ = voltage (V)
> - $W$ = energy transferred (J)
> - $Q$ = electric charge (C)
>
> Equivalently: $W = QV$

The dark card is replaced by a light, typeset card with a kind-coloured accent
(definition/derivation/relationship/approximation).

### 2.3 Schematic standard — light, monochrome, meaningful colour

- New scoped light token set (`engineering.css`): dark slate ink for wires and
  components, **red current arrows**, **blue voltage/polarity annotations**,
  **amber teaching highlights** — colour now *means* something.
- `circuitSymbols.ts` gains `VOLTAGE` and `HIGHLIGHT` tokens; `schematic.ts`
  now distinguishes highlight (amber) from sources, and voltage (blue) from
  current (red), instead of sharing one colour.
- Label sizes raised (12→13px, node refs 11→12px); the `solver-verified`
  watermark raised from 10→11px.
- Junctions (filled dots) vs terminals vs plain crossings are preserved and
  now readable on the light canvas.

### 2.4 Diagram library — ink on light

- `.lesson-figure-canvas` (and the schematic/circuit canvases) are now light.
- All 13 legacy diagrams had their light-on-dark text colours replaced with
  dark ink, and a CSS floor raises any `font-size="9"/"10"` label to **11.5px**
  (larger titles are untouched). Verified: 0 light-on-light text remains.

### 2.5 Quality gates

- **`tests/visualQuality.test.ts`** (7 tests) asserts, platform-wide: every
  equation typesets to KaTeX (never escaped ASCII), Where-lists render,
  schematics carry a viewBox and no sub-10px text, no diagram ships sub-9px
  text, no missing/invalid viewBoxes.
- **`tests/math.test.ts`** (22 tests) covers the ASCII→LaTeX converter and the
  KaTeX layer.
- **`npm run screenshot`** (`build/screenshot-report.mjs`, Playwright) captures
  real browser screenshots of 6 representative pages at desktop / tablet /
  mobile (18 PNGs in `screenshots/`).

---

## 3. Evidence

- **All 339 tests pass** (was 286 before the work).
- **`npm run build` succeeds** (KaTeX fonts precached; PWA intact).
- **Computed-style verification** (real browser, headless Chromium):
  - Equation card: dark ink `#172331` on light; `\frac` present; Where-list and
    equivalent forms present.
  - Schematic canvas: `background-color: #ffffff`, wire `#475569`,
    component/source `#1e293b`, min label ≥ 11px.
  - Diagram canvas: `background-color: #ffffff`, **0** light-on-light text,
    `font-size="9"` → computed `11.5px`.

Representative screenshots (desktop/tablet/mobile) are in `screenshots/`:

- `equation-voltage-*.png` — *V = W/Q* with the Where-list and equivalent form.
- `equation-ohms-law-*.png` — *V = IR* with three rearranged forms.
- `schematic-nodal-*.png` / `schematic-mesh-*.png` — the canonical nodal/mesh
  networks (14 solver-verified circuits are exercised in tests).
- `diagram-superposition-*.png` — the superposition illustration.
- `circuit-divider-*.png` — the interactive voltage-divider block.

---

## 4. What was done by hand vs. automatically

- **Automatically (platform-wide):** every existing `equation` block, worked
  example, terminology symbol, summary point and explanation paragraph is now
  typeset; every schematic/diagram canvas and colour is fixed by the shared
  renderer + stylesheet — no per-lesson CSS was touched.
- **Authored (validation dataset):** the seven most important
  "Basic Engineering Circuit Analysis" equations received explicit `latex`,
  `variables` and `related` data — `ef-l1` (I=Q/t), `ef-l2` (V=W/Q),
  `ef-l4` (Ohm's law), `ef-l5` (power), `ef-l10` (KCL), `ef-l11` (KVL),
  `ef-l14` (superposition).

## 5. Honest remaining scope

- The full "Where:" name-list is authored for the seven flagship equations; the
  remaining ~90 equation blocks are typeset correctly but (lacking a name for
  each symbol in their source data) fall back to a compact "Symbols · Units"
  line rather than a full name list. Adding names is a content-authoring task,
  now trivially supported by the `variables` field and the Content Studio editor.
- The 13 legacy diagrams were recoloured and font-floored, but their geometry
  was left intact (they remain accurate to the accompanying explanation).
- I could not visually inspect the PNGs myself in this environment (no image
  input); the screenshots are verified by the computed-style checks above and
  are left for human review in `screenshots/`.
- The electronics/lamp laboratories keep their dark instrument canvas by
  design (a separate `.lab-canvas` idiom); the symbol library's dark fallbacks
  are preserved for them.

## 6. Files changed

- `src/ui/math.ts` *(new)* — typesetting + ASCII→LaTeX + inline math.
- `src/ui/lessonBlocks.ts` — equation redesign; inline math; diagram colours.
- `src/ui/schematic.ts` — highlight/voltage distinction; label sizes.
- `src/ui/circuitSymbols.ts` — `VOLTAGE`/`HIGHLIGHT` tokens.
- `src/ui/studio.ts` — Content Studio editors for `latex`/`variables`/`related`.
- `src/styles/engineering.css` *(new)* — the visual standard (tokens, canvases,
  equation card, math, diagram floor, responsive).
- `src/main.ts` — imports KaTeX CSS + engineering.css.
- `schemas/content.ts` — `MathVariableSchema` + `latex`/`variables`/`related`.
- `tests/math.test.ts`, `tests/visualQuality.test.ts` *(new)*.
- `build/screenshot-report.mjs` *(new)* + `npm run screenshot`.
- `package.json` — KaTeX + Playwright deps, `screenshot` script.
- `content/lessons/electrical-fundamentals-ef-{l1,l2,l4,l5,l10,l11,l14}.json` —
  authored `latex`/`variables`/`related`.
