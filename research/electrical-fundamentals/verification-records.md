# Electrical Fundamentals — Technical Verification Record

Every significant equation and number in the course is recorded here with its
**verification method** and its **result category**. Categories are never mixed:
ESTABLISHED PRINCIPLE, ASSUMED VALUE, ILLUSTRATIVE DATA, CALCULATED RESULT,
SIMULATED RESULT, INFERRED CONCLUSION, ENGINEERING REQUIREMENT.

Where the result is a CALCULATED RESULT, the arithmetic is shown so it can be
independently rechecked. All calculations were also cross-checked against the
standard textbooks and, where the topology allows, against the Vector MNA solver.

---

## V-1 Lamp worked example (ef-l1, ef-l5)

- Claim: a 12 V, 21 W lamp modelled resistively has R ≈ 6.86 Ω and draws ≈ 1.75 A.
- Method: R = V²/P = 144/21 = 6.857 Ω; I = V/R = 12/6.857 = 1.75 A; P = V·I = 21 W.
- Category: CALCULATED RESULT, under ASSUMED VALUE (12 V, 21 W are ILLUSTRATIVE DATA;
  the resistive model is an educational simplification).
- Verification: independent arithmetic, plus the inverse P = I²R = 1.75²×6.857 = 21.0 W.

## V-2 Resistor sizing with derating (ef-l5)

- Claim: 12 V supply, 5.0 V load at 20 mA → R = 350 Ω, P_R = 0.14 W, derated rating ≥ 0.5 W.
- Method: V_R = 12 − 5 = 7 V; R = 7/0.02 = 350 Ω; P_R = 7×0.02 = 0.14 W; P_R/0.5 = 0.28 W → next standard rating 0.5 W.
- Category: CALCULATED RESULT (ASSURED by the guided-calculation `recompute` expression `(vs - vload) / i`).
- Verification: independent arithmetic; the 0.5 W rating is an ENGINEERING REQUIREMENT (good-practice derating), not a standard clause.

## V-3 Copper conductor resistance (ef-l3)

- Claim: 1 m of 1 mm² commercial copper ≈ 0.0172 Ω at 20 °C.
- Method: R = ρL/A = (1.724×10⁻⁸ Ω·m)(1 m)/(1×10⁻⁶ m²) = 1.724×10⁻² Ω = 0.01724 Ω.
- Category: CALCULATED RESULT; ρ = 1.724×10⁻⁸ Ω·m is an ILLUSTRATIVE DATA point equal to the
  IACS annealed-copper value (NIST/IEC 60028), and 0.01724 Ω is the familiar "1/58 Ω per metre per mm²".
- Verification: independent arithmetic; corroborated by the IACS definition (1/58 Ω).

## V-4 Series divider (ef-l6)

- Claim: 12 V across 4 Ω + 8 Ω → R_total = 12 Ω, I = 1 A, V₁ = 4 V, V₂ = 8 V.
- Method: R_total = 4+8 = 12 Ω; I = 12/12 = 1 A; VDR V₂ = 12×8/12 = 8 V.
- Category: CALCULATED RESULT. Cross-check: solver-reproducible (circuit block).

## V-5 Parallel network (ef-l7)

- Claim: 6 Ω ∥ 3 Ω = 2 Ω; at 12 V, I_total = 6 A, I₆ = 2 A, I₃ = 4 A.
- Method: R = 6×3/(6+3) = 2 Ω; I_total = 12/2 = 6 A; CDR I₃ = 6×2/3 = 4 A.
- Category: CALCULATED RESULT; KCL check 2 + 4 = 6.

## V-6 Internal resistance and terminal voltage (ef-l9)

- Claim: E = 12 V, r = 1 Ω, R = 5 Ω → I = 2 A, V_T = 10 V, P_load = 20 W.
- Method: I = 12/(1+5) = 2 A; V_T = 12 − 2×1 = 10 V; P = 2²×5 = 20 W.
- Category: CALCULATED RESULT (r and R are ILLUSTRATIVE DATA).

## V-7 Maximum power transfer (ef-l9)

- Claim: for E = 12 V, r = 2 Ω, maximum load power occurs at R_L = 2 Ω and equals 18 W.
- Method: at R_L = r = 2 Ω, I = 12/4 = 3 A, P = 3²×2 = 18 W; P_max = E²/(4r) = 144/8 = 18 W.
- Category: CALCULATED RESULT (the R_L = r condition is an ESTABLISHED PRINCIPLE for fixed resistive sources).

## V-8 Meter loading (ef-l17)

- Claim: a 10 V source across a 1 MΩ + 1 MΩ divider has V₂ = 5 V, but a 1 MΩ-input meter reads ≈ 3.33 V.
- Method: true V₂ = 10×1/(1+1) = 5 V; meter in parallel with R₂ gives 1 MΩ∥1 MΩ = 0.5 MΩ;
  V_read = 10×0.5/(1+0.5) = 3.333 V.
- Category: CALCULATED RESULT. The 1 MΩ divider and meter are ILLUSTRATIVE DATA chosen to
  make loading visible; a real 10 MΩ meter shows negligible error.

## V-9 Two-source network — nodal (ef-l12) and mesh (ef-l13)

- Circuit: V₁ = 12 V (node A), V₂ = 6 V (node B), R₁ = 3 Ω (A→X), R₂ = 6 Ω (X→G), R₃ = 3 Ω (X→B).
- Nodal: KCL at X: (V_X−12)/3 + V_X/6 + (V_X−6)/3 = 0 → 5V_X = 36 → V_X = 7.2 V.
  I_R1 = (12−7.2)/3 = 1.6 A; I_R2 = 7.2/6 = 1.2 A; I_R3 = (7.2−6)/3 = 0.4 A. KCL: 1.6 = 1.2+0.4 ✓.
- Mesh (both clockwise): 3i₁ − 2i₂ = 4; 2i₁ − 3i₂ = 2 → i₁ = 1.6 A, i₂ = 0.4 A; I_R2 = i₁ − i₂ = 1.2 A ✓.
- Category: CALCULATED RESULT; both methods agree, confirming the sign conventions are correct.
- Note: this example was chosen because its answers are exact; the sign-convention
  discipline it illustrates is the point of the lessons.

## V-10 Superposition (ef-l14)

- Circuit: same as V-9. I_R2 (downward) with 12 V only = 0.8 A; with 6 V only = 0.4 A; sum = 1.2 A.
- Method: 12 V only (6 V → short): R₂∥R₃ = 2 Ω, I_total = 12/5 = 2.4 A, I_R2 = 2.4×(3/9) = 0.8 A.
  6 V only (12 V → short): R₂∥R₁ = 2 Ω, I_total = 6/5 = 1.2 A, I_R2 = 1.2×(3/9) = 0.4 A.
- Category: CALCULATED RESULT; agrees with nodal/mesh (1.2 A).

## V-11 Thévenin and Norton (ef-l15, ef-l16)

- Circuit: 12 V, R₁ = 2 Ω (top), R₂ = 4 Ω (bottom), terminals across R₂.
- V_TH = 12×4/6 = 8 V (open circuit); R_TH = 2∥4 = 1.333 Ω; with R_L = 4 Ω, I_L = 8/5.333 = 1.5 A, V_L = 6 V.
- I_N = V_TH/R_TH = 8/1.333 = 6 A (= short-circuit current 12/2); R_N = R_TH = 1.333 Ω.
- Category: CALCULATED RESULT; direct reduction check (R₁ + (R₂∥R_L) = 2+2 = 4 Ω → 3 A → 1.5 A) agrees.

## V-12 Physical constants used

- Elementary charge e = 1.602×10⁻¹⁹ C — ESTABLISHED PRINCIPLE.
- Copper resistivity ρ = 1.724×10⁻⁸ Ω·m (IACS, 20 °C); α = 0.00393 /°C — ESTABLISHED PRINCIPLE
  (IACS/NIST); the course also notes the pure-metal value 1.68×10⁻⁸ Ω·m to avoid confusion.
- Standard E12 series (10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82) and the resistor
  colour code — ESTABLISHED PRINCIPLE (industry convention).

## V-13 Safety statements (ef-l19)

- "Switching off is not proof of dead" and "verify with a prove-test-prove method" —
  ENGINEERING REQUIREMENT (good practice; the binding duties are jurisdictional).
- "Resistance/continuity testing is valid only on a de-energised, isolated circuit" —
  ENGINEERING REQUIREMENT (instrument-safety principle, IEC 61010-1 orientation).
- No standard clause text or threshold is reproduced; no value is quoted as a regulated limit.

## V-14 Solver-backed results

All interactive `circuit` blocks and both laboratories recompute every readout with the
Vector MNA solver (`engine/solver.ts`) from the learner's inputs. No simulation result is
hardcoded. Every such result is rendered as **SIMULATED RESULT** and labelled SIMULATED in
the UI. The solver itself has a regression test (`tests/`).

## V-15 Verification limits (honest)

- The lecture-slide equations exist as images and were not machine-extracted; every
  equation was re-derived independently and cross-checked against the textbooks, then
  recorded here. This is a limitation of the source format, not of the mathematics.
- Textbook citations are title/edition/year-verified (via web search 2026-11-13); no page
  numbers are cited, so none can be fabricated.
- No item is marked "approved"; the review status is `unreviewed` throughout.
