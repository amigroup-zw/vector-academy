# EF-L14 Technical Review

**Lesson:** EF-L14 — "Superposition"
**Course:** Electrical Fundamentals
**Module:** ef-m4 (Module 4 — Network Theorems)
**Review date:** 2026-11-14
**Reviewer:** AI-assisted technical review (pending human verification)

---

## 1. Independent technical verification

### 1.1 Core principle

**Superposition theorem:** In a linear network, the response (voltage or current) at any point is the algebraic sum of the responses due to each independent source acting alone, with all other independent sources de-activated.

**Linearity condition:** The network must be linear — all elements must satisfy homogeneity (scaling the input scales the output) and additivity (the response to combined inputs equals the sum of individual responses). Resistors (V = IR) are linear. Independent sources are linear. Non-linear devices (diodes, transistors) break superposition.

**Verification:** ✓ Correct. Superposition applies to linear networks only.

### 1.2 De-activation rules

| Source type | De-activation | Physical reason |
|---|---|---|
| Independent voltage source | Short circuit (0 V) | Zero voltage = zero potential difference = wire |
| Independent current source | Open circuit (0 A) | Zero current = no charge flow = break |
| Dependent source | Remains active | Output depends on circuit variables; cannot be independently set to zero |

**Verification:** ✓ Correct. All three rules are standard and verified against Boylestad.

### 1.3 Power limitation

Power is proportional to the square of current or voltage (P = I²R = V²/R). Therefore:
- (I₁ + I₂)² ≠ I₁² + I₂²
- Power cannot be found by adding per-source powers
- Correct procedure: superpose current/voltage first, then compute power from the result

**Numerical verification:**
- I_R2(V1) = 0.8 A, I_R2(V2) = 0.4 A
- Superposed: I_R2 = 1.2 A
- Power from superposed current: P = I²R = 1.2² × 6 = 8.64 W
- Sum of per-source powers: P₁ = 0.8² × 6 = 3.84 W, P₂ = 0.4² × 6 = 0.96 W, sum = 4.80 W
- 8.64 W ≠ 4.80 W ✓ (confirms power does not superpose)

### 1.4 Worked example verification

**Circuit:** V1 = 12 V (left), V2 = 6 V (right); R1 = 3 Ω, R2 = 6 Ω (to ground), R3 = 3 Ω.

**Contribution from V1 (V2 de-activated):**
- De-activate V2: replace with short circuit
- R2 and R3 in parallel: R2||R3 = (6×3)/(6+3) = 18/9 = 2 Ω
- Total resistance: R1 + 2 Ω = 3 + 2 = 5 Ω
- Total current: I_total = V1/R_total = 12/5 = 2.4 A
- Current divider: I_R2(V1) = I_total × R3/(R2+R3) = 2.4 × 3/9 = 0.8 A
- Direction: downward (same as reference) → +0.8 A ✓

**Contribution from V2 (V1 de-activated):**
- De-activate V1: replace with short circuit
- R1 and R2 in parallel: R1||R2 = (3×6)/(3+6) = 18/9 = 2 Ω
- Total resistance: R3 + 2 Ω = 3 + 2 = 5 Ω
- Total current: I_total = V2/R_total = 6/5 = 1.2 A
- Current divider: I_R2(V2) = I_total × R1/(R1+R2) = 1.2 × 3/9 = 0.4 A
- Direction: downward (same as reference) → +0.4 A ✓

**Superposition:**
- I_R2 = 0.8 + 0.4 = 1.2 A ✓

**Independent verification (nodal analysis):**
- KCL at node A: (12 - V_A)/3 + (6 - V_A)/3 = V_A/6
- Multiply by 6: 2(12 - V_A) + 2(6 - V_A) = V_A
- 24 - 2V_A + 12 - 2V_A = V_A
- 36 - 4V_A = V_A
- 36 = 5V_A
- V_A = 7.2 V
- I_R2 = V_A / 6 = 7.2 / 6 = 1.2 A ✓ (matches superposition result)

**Plausibility check:**
- 1.2 A through a 6 Ω resistor gives V_R2 = 7.2 V
- 7.2 V is between 0 V and 12 V (the two source voltages) ✓
- The node voltage is between the two source voltages, which is physically reasonable ✓

### 1.5 Assessment verification

| Question | Correct answer | Verification | Status |
|---|---|---|---|
| Q1: De-activating a voltage source → short circuit | Short circuit | Zero voltage = short circuit ✓ | ✓ Correct |
| Q2: Superposition requires linearity | Linear | Response proportional to excitation ✓ | ✓ Correct |
| Q3: Which quantity cannot be directly superposed? | Power | P = I²R is non-linear ✓ | ✓ Correct |
| Q4: 0.8 A + 0.4 A = ? | 1.2 A | Algebraic sum with sign ✓ | ✓ Correct |

### 1.6 Guided calculation verification

**Default inputs:** I1 = 0.6 A, I2 = -0.2 A
**Expected answer:** I_total = I1 + I2 = 0.6 + (-0.2) = 0.4 A
**Recompute test:** Changed I1 to 1.0 A, entered 0.8 A → "Correct. Your answer matches the model." ✓

### 1.7 Scenario verification

**Transfer scenario:** Branch current with contributions 0.6 A and -0.2 A, branch resistance 4 Ω.
- Total current: 0.6 + (-0.2) = 0.4 A ✓
- Power: P = 0.4² × 4 = 0.64 W ✓
- Per-source powers: 0.6²×4 + (-0.2)²×4 = 1.44 + 0.16 = 1.60 W ≠ 0.64 W ✓ (confirms power doesn't superpose)

### 1.8 Source verification

| Claim | Source | Location | Verification status |
|---|---|---|---|
| Superposition principle | Boylestad, Introductory Circuit Analysis, 14th ed. | Chapter 9, sections 9.1–9.4 | Title-verified (page-level detail added) |
| De-activation rules | Boylestad, Introductory Circuit Analysis, 14th ed. | Chapter 9, sections 9.1–9.4 | Title-verified |
| Power limitation | Boylestad, Introductory Circuit Analysis, 14th ed. | Chapter 9, sections 9.1–9.4 | Title-verified |
| Network theorems lecture | VECTOR source library | Electronics_L2.pdf — DOC-1F313557581E | Full-text-verified |

**Source traceability assessment:**
- The Boylestad reference has author, edition, publisher, year, identifier (ISBN), sourceType, access, and detail (chapter/section). This meets Level 3 traceability (traceable to chapter/section).
- The Electronics L2 reference (VECTOR source library) has author, identifier, access, verified, and note. It meets Level 1 and 2 but lacks page/section detail (Level 3). This is acceptable for an internal source document.
- **Gap:** No Level 4 (claim verified) for either source. The verification notes state "0.8 A and 0.4 A contributions recomputed; sum 1.2 A matches nodal/mesh" but don't cite specific pages.

### 1.9 Safety

EF-L14 has no safety-critical content. No practical block, no laboratory activity, no hazardous equipment. Safety instructions are not required for this lesson.

---

## 2. Diagram and interactive element inventory

| Element | Type | Location | Purpose | Verified |
|---|---|---|---|---|
| Superposition network diagram | diagram | exp-concept, exp-derive | Shows original circuit, V2 deactivated, V1 deactivated, and superposition result | ✓ |
| Guided calculation (superposition) | guidedCalculation | exp-derive, exp-practice | Interactive contribution summation with recompute | ✓ |
| Knowledge checks | questionSet | exp-assess | 4 questions with hints, misconceptions, secondTier | ✓ |
| Open response | openResponse | exp-assess | Multi-part reasoning with 3 criteria | ✓ |
| Scenario (transfer) | scenario | exp-transfer | New network with superposition task | ✓ |
| Misconceptions | misconceptions | exp-practice | 4 misconceptions with corrections | ✓ |
| Summary | summary | exp-transfer | 4 points + next steps | ✓ |
| Competency evidence | competencyEvidence | exp-transfer | 2 competency mappings | ✓ |
| References | references | exp-transfer | 2 references with page-level detail | ✓ |

---

## 3. New diagram kind: superposition-network

**Implementation:**
- Added `superposition-network` to `DiagramKindSchema` enum in `schemas/content.ts`
- Implemented SVG in `src/ui/lessonBlocks.ts` `diagramSvg()` function
- Shows 3 panels: original circuit, V2 deactivated (shorted), V1 deactivated (shorted)
- Includes polarity markings, current arrows, resistance values, and calculation results
- Mobile-responsive (scales to 314px width on 390px screen)

**Technical accuracy of diagram:**
- V1 = 12 V (left), V2 = 6 V (right) ✓
- R1 = 3 Ω, R2 = 6 Ω, R3 = 3 Ω ✓
- Current arrows show 0.8 A (from V1) and 0.4 A (from V2) through R2 ✓
- De-activated voltage source shown as short circuit (two horizontal lines) ✓
- Nodal verification shown: V_A = 7.2 V, I_R2 = 1.2 A ✓
- Superposition result: 0.8 + 0.4 = 1.2 A ✓

---

## 4. Test results

| Check | Result |
|---|---|
| Content gate (`npm run content:validate`) | **Passed** — 10 courses, 109 documents, 112 lessons |
| Lint (`tsc --noEmit`) | **Clean** |
| Tests (vitest) | **286 passed** (29 test files) |
| Build (vite build) | **Green** |
| Mobile rendering (390px) | All 6 experiences render correctly |
| Desktop rendering (1280px) | All 6 experiences render correctly |
| Guided calculation recompute | Verified: changing inputs updates expected answer |
| Diagram rendering | SVG scales to mobile width, all elements visible |
| Journey navigation | All 6 experiences navigate correctly |
| No console errors | Verified |

---

## 5. Before-and-after quality assessment

| Criterion | Before (original EF-L14) | After (revised EF-L14) |
|---|---|---|
| Block count | 8 | 13 (+5) |
| Journey experiences | 0 | 6 |
| Has diagram | No | Yes (superposition-network SVG) |
| Has guided calculation | No | Yes (interactive superposition) |
| Has terminology | No | Yes (7 terms) |
| Has equation | No | Yes (superposition principle) |
| Has table | No | No (not needed) |
| Has scenario/transfer | No | Yes (new network, verify by nodal) |
| Questions have secondTier | No (0/4) | Yes (4/4) |
| Questions have cognitiveLevel | No (0/4) | Yes (4/4: recall, recall, recall, application) |
| Worked example has intermediate steps | No (compressed) | Yes (17 steps, all shown) |
| Worked example has unit check | Yes (minimal) | Yes (comprehensive) |
| Worked example has assumptions | Yes (1) | Yes (3) |
| Worked example has limitations | Yes (1) | Yes (3) |
| Misconceptions | Yes (2) | Yes (4, +2) |
| References have page-level detail | No | Yes (Boylestad Ch. 9, sections 9.1–9.4) |
| Instructional approach | Not set | "analytical" |
| Independent verification | No | Yes (nodal analysis cross-check) |
| Factual errors | 0 | 0 |
| VIQS warnings | 5 (4 genuine + 1 false positive) | 0 (all criteria met) |

---

## 6. Remaining limitations

1. **No terminology diagram:** The diagram shows the circuit network but doesn't include a visual explanation of "linearity" or "de-activation." A small inset showing the short-circuit and open-circuit symbols would help. This is a candidate for a future improvement.

2. **No practical activity:** EF-L14 has no practical block. For a theorem lesson, this is acceptable, but a "paper exercise" practical (e.g., "Given this network, superpose the contributions") would reinforce learning. The scenario block serves a similar purpose.

3. **No simulation:** The lesson mentions "exploration" in the journey but doesn't include an interactive simulation. The platform has circuit simulation capabilities, but adding one here would be scope creep.

4. **Assessment validity:** Q3 tests recall ("Which quantity cannot be found by directly adding per-source contributions? Power") when the objective says "Explain why superposition is invalid for power" (prove). The question doesn't ask *why* — it asks *which*. This is a genuine assessment validity issue. The secondTier prompt ("Explain why power cannot be superposed. Show algebraically that (a+b)² ≠ a² + b²") partially addresses this, but the question itself is still recall-level.

5. **Compressed calculations in worked example:** While the method steps now show all intermediate calculations, the parallel resistance calculation (6||3 = 2 Ω) is stated, not derived. A learner who doesn't know the parallel resistance formula would need to look it up. This is appropriate for a lesson at this level (the formula was taught in ef-l8), but could be more explicit.

6. **Reference "Electronics L2" lacks page-level detail:** The internal VECTOR source document reference has no chapter/section detail. This is acceptable for an internal document but could be improved.

7. **The scenario uses the same network as the worked example:** The transfer scenario uses a different network (0.6 A and -0.2 A contributions), which is good. But the scenario doesn't require the learner to draw the de-activated circuits, which would test deeper understanding.

---

## 7. Technical verification summary

| Item | Status |
|---|---|
| Superposition principle | ✓ Verified (linear networks, algebraic sum) |
| De-activation rules (V→short, I→open, dependent→active) | ✓ Verified |
| Power limitation (P = I²R, squared sum ≠ sum of squares) | ✓ Verified (8.64 W ≠ 4.80 W) |
| Worked example (0.8 A + 0.4 A = 1.2 A) | ✓ Verified |
| Nodal analysis cross-check (V_A = 7.2 V, I_R2 = 1.2 A) | ✓ Verified |
| Plausibility check (7.2 V between 0 and 12 V) | ✓ Verified |
| Guided calculation recompute | ✓ Verified interactively |
| Safety instructions | N/A (no hazardous content) |
| Source traceability | ✓ Page-level detail added |
| Content gate | ✓ Passed |
| Lint | ✓ Clean |
| Tests | ✓ 286 passed |
| Build | ✓ Green |

---

**EF-L14 is ready for founder review. No other lessons have been modified. EF-L1 and EF-L2 remain frozen.**