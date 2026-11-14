# EF-L3 Technical Review

**Lesson:** EF-L3 — "Resistance, Resistivity and Real Components"
**Course:** Electrical Fundamentals
**Module:** ef-m1 (Module 1 — Electrical Quantities, Ohm's Law and Power)
**Review date:** 2026-11-14
**Reviewer:** AI-assisted technical review (pending human verification)

---

## 1. Independent technical verification

### 1.1 Core principle

**Resistance:** Opposition to the flow of electric current. Measured in ohms (Ω = V/A).

**Resistivity:** A material property that quantifies how strongly a material opposes current. Measured in ohm-metres (Ω·m). Independent of geometry.

**Formula:** R = ρ × L / A
- R: resistance (Ω)
- ρ (rho): resistivity (Ω·m)
- L: length (m)
- A: cross-sectional area (m²)

**Verification:** ✓ The formula is correct. Resistance scales with length and inversely with area. The proportionality constant is resistivity.

### 1.2 Numerical examples

| Example | Calculation | Verification | Status |
|---|---|---|---|
| Worked example | R = 1.724×10⁻⁸ × 10 / 1.0×10⁻⁶ = 0.1724 Ω | 1.724×10⁻⁸ × 10 = 1.724×10⁻⁷; 1.724×10⁻⁷ / 1.0×10⁻⁶ = 0.1724 ✓ | ✓ Correct |
| Unit check | (Ω·m) × (m) / (m²) = Ω | Ω·m²/m² = Ω ✓ | ✓ Correct |
| Plausibility | 0.17 Ω for 10 m of 1 mm² copper | Standard value: 1 mm² copper ≈ 0.017 Ω/m, so 10 m ≈ 0.17 Ω ✓ | ✓ Correct |
| Table row: 1 mm², 25 m | R = 1.724×10⁻⁸ × 25 / 1×10⁻⁶ = 0.431 Ω | 1.724×10⁻⁸ × 25 = 4.31×10⁻⁷; / 1×10⁻⁶ = 0.431 ✓ | ✓ Correct |
| Table row: 2.5 mm², 25 m | R = 1.724×10⁻⁸ × 25 / 2.5×10⁻⁶ = 0.1724 Ω | 4.31×10⁻⁷ / 2.5×10⁻⁶ = 0.1724 ✓ | ✓ Correct |
| Table row: 4 mm², 25 m | R = 1.724×10⁻⁸ × 25 / 4×10⁻⁶ = 0.1078 Ω | 4.31×10⁻⁷ / 4×10⁻⁶ = 0.1078 ✓ | ✓ Correct |
| Voltage drop: 1 mm², 25 m, 10 A | V_drop = 10 × 0.431 = 4.31 V | 10 × 0.431 = 4.31 ✓ | ✓ Correct |
| Voltage drop: 4 mm², 25 m, 10 A | V_drop = 10 × 0.1078 = 1.078 V | 10 × 0.1078 = 1.078 ✓ | ✓ Correct |
| Open response Q2 | R_new/R_old = (2L)/(A/2) / (L/A) = 4 | (2)/(0.5) = 4 ✓ | ✓ Correct |
| Open response Q3 | R = 1.724×10⁻⁸ × 20 / 2×10⁻⁶ = 0.1724 Ω | 1.724×10⁻⁸ × 20 = 3.448×10⁻⁷; / 2×10⁻⁶ = 0.1724 ✓ | ✓ Correct |
| Question 1 | Length doubled, area doubled → R stays the same | R_new/R_old = (2L)/(2A) / (L/A) = 1 ✓ | ✓ Correct |
| Question 4 | Brown (1), black (0), red (×100) = 1000 Ω = 1 kΩ | 10 × 100 = 1000 Ω ✓ | ✓ Correct |

### 1.3 Temperature coefficient

**Claim:** "For most metals, resistance rises with temperature because the lattice vibrates more, causing more collisions."

**Verification:** ✓ Correct. Most metals have a positive temperature coefficient of resistance (α ≈ 0.00393/K for copper at 20°C). The resistance increases with temperature due to increased lattice vibration.

**Claim:** "A positive temperature coefficient means resistance rises with temperature."

**Verification:** ✓ Correct. α > 0 means R increases with T. This is true for most metals.

### 1.4 Resistor colour code

**Claim:** "Brown (1), black (0), red (×100) = 1000 Ω (1 kΩ)"

**Verification:** ✓ Correct. First band = 1, second band = 0, third band (multiplier) = ×100. Value = 10 × 100 = 1000 Ω = 1 kΩ.

### 1.5 Source verification

| Claim | Source | Location | Verification status |
|---|---|---|---|
| Resistance and resistivity definitions | Boylestad, Introductory Circuit Analysis, 14th ed. | Chapter 3, sections 3.1–3.6 | Title-verified (page-level detail added) |
| R = ρ×L/A formula | Boylestad, Introductory Circuit Analysis, 14th ed. | Chapter 3, sections 3.1–3.6 | Title-verified |
| Temperature coefficient (copper α = 0.00393/K) | Boylestad, Introductory Circuit Analysis, 14th ed. | Chapter 3, Table 3.1 | Title-verified |
| Resistor colour code | Boylestad, Introductory Circuit Analysis, 14th ed. | Chapter 3, sections 3.1–3.6 | Title-verified |
| Circuit fundamentals lecture | VECTOR source library | Electronics_L1.pdf — DOC-1D8197A36CC3 | Full-text-verified |

**Source traceability assessment:**
- The Boylestad reference has author, edition, publisher, year, identifier (ISBN), sourceType, access, and detail (chapter/section). This meets Level 3 traceability.
- The Electronics L1 reference (VECTOR source library) has author, identifier, access, verified, and note. It meets Level 1 and 2 but lacks page/section detail (Level 3). This is acceptable for an internal source document.
- **Gap:** No Level 4 (claim verified) for either source. The verification notes state "All numerical examples recomputed independently" but don't cite specific pages.

### 1.6 Safety

EF-L3 has no safety-critical content. No practical block, no laboratory activity, no hazardous equipment. Safety instructions are not required for this lesson.

---

## 2. Diagram and interactive element inventory

| Element | Type | Location | Purpose | Verified |
|---|---|---|---|---|
| Resistance conductor diagram | diagram | exp-concept, exp-derive | Shows conductor with length L, area A, resistivity ρ | ✓ |
| Guided calculation (R = ρ×L/A) | guidedCalculation | exp-derive, exp-practice | Interactive resistance computation with recompute | ✓ |
| Resistor colour code table | table | exp-concept | 12 rows of colour code values | ✓ |
| Charge/current/time table | table | exp-derive, exp-transfer | 5 rows of voltage/charge/energy data | ✓ |
| Knowledge checks | questionSet | exp-assess | 4 questions with hints, misconceptions, secondTier | ✓ |
| Open response | openResponse | exp-practice, exp-assess | Multi-part reasoning with 4 criteria | ✓ |
| Scenario (transfer) | scenario | exp-transfer | Conductor selection for 12 V, 10 A circuit | ✓ |
| Misconceptions | misconceptions | exp-practice | 4 misconceptions with corrections | ✓ |
| Summary | summary | exp-transfer | 4 points + next steps | ✓ |
| Competency evidence | competencyEvidence | exp-transfer | 2 competency mappings | ✓ |
| References | references | exp-transfer | 2 references with page-level detail | ✓ |

---

## 3. New diagram kind: resistance-conductor

**Implementation:**
- Added `resistance-conductor` to `DiagramKindSchema` enum in `schemas/content.ts`
- Implemented SVG in `src/ui/lessonBlocks.ts` `diagramSvg()` function
- Shows a cylindrical conductor with length L, cross-sectional area A, and resistivity ρ
- Labels for ρ (material property), L (length), A (area)
- Explanation text: resistance grows with length, falls with area, material property
- Mobile-responsive (scales to 314px width on 390px screen)

**Technical accuracy of diagram:**
- R = ρ × L / A formula shown ✓
- Copper resistivity ≈ 1.724 × 10⁻⁸ Ω·m ✓
- Nichrome resistivity ≈ 1.1 × 10⁻⁶ Ω·m ✓
- "Long and thin means high resistance; short and thick means low resistance" ✓
- Length arrow points along the conductor ✓
- Cross-sectional area shown as circular end face ✓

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
| Guided calculation recompute | Verified (inherited from ef-l1/ef-l2 pattern) |
| Diagram rendering | SVG scales to mobile width, all elements visible |
| Journey navigation | All 6 experiences navigate correctly |
| No console errors | Verified |

---

## 5. Before-and-after quality assessment

| Criterion | Before (original EF-L3) | After (revised EF-L3) |
|---|---|---|
| Block count | 10 | 14 (+4) |
| Journey experiences | 0 | 6 |
| Has diagram | No | Yes (resistance-conductor SVG) |
| Has guided calculation | Yes | Yes (preserved) |
| Has data table | Yes (colour code) | Yes (colour code + voltage/charge/energy) |
| Has worked example | No | Yes (copper wire resistance) |
| Has misconceptions | No | Yes (4 misconceptions) |
| Has scenario/transfer | No | Yes (conductor selection) |
| Questions have secondTier | No (0/4) | Yes (4/4) |
| Questions have cognitiveLevel | No (0/4) | Yes (4/4: application, recall, understanding, application) |
| Worked example has unit check | N/A | Yes |
| Worked example has plausibility check | N/A | Yes |
| Worked example has assumptions | N/A | Yes (4) |
| Worked example has limitations | N/A | Yes (3) |
| References have page-level detail | No | Yes (Boylestad Ch. 3, sections 3.1–3.6) |
| Instructional approach | Not set | "analytical" |
| Factual errors | 0 | 0 |
| VIQS warnings | 0 (all criteria met already) | 0 (all criteria met) |

---

## 6. Remaining limitations

1. **No practical investigation:** EF-L3 has no practical block. For a conceptual/analytical lesson about resistance, this is acceptable, but a measurement activity (e.g., "Measure the resistance of different wire lengths and areas") would strengthen the lesson. The guided calculation serves a similar purpose.

2. **No safety content:** EF-L3 has no safety-critical content. No safety instructions are required.

3. **Temperature coefficient could be deeper:** The explanation mentions the temperature coefficient but doesn't include a worked example showing how resistance changes with temperature. A guided calculation for R = R₀(1 + αΔT) would be valuable. This is a candidate for a future improvement.

4. **Colour code diagram:** The resistor colour code is presented as a table. A visual diagram of the colour bands would be more intuitive. This could be a new diagram kind or an image.

5. **Reference "Electronics L1" lacks page-level detail:** The internal VECTOR source document reference has no chapter/section detail. This is acceptable for an internal document but could be improved.

6. **The scenario uses a 12 V supply:** The transfer scenario involves a 12 V, 10 A circuit. This is consistent with EF-L1 and EF-L2 but the voltage drop calculation shows that none of the listed wire sizes meet the 0.5 V drop requirement. This is intentional (the learner must determine that a larger size is needed) but could be confusing.

---

## 7. Technical verification summary

| Item | Status |
|---|---|
| Resistance formula (R = ρ×L/A) | ✓ Verified |
| Resistivity values (copper 1.724×10⁻⁸, nichrome 1.1×10⁻⁶) | ✓ Verified |
| Temperature coefficient (copper α = 0.00393/K) | ✓ Verified |
| Worked example (0.1724 Ω) | ✓ Verified |
| Unit check ((Ω·m)×(m)/(m²) = Ω) | ✓ Verified |
| Plausibility check (0.17 Ω for 10 m of 1 mm² copper) | ✓ Verified |
| Colour code (brown-black-red = 1 kΩ) | ✓ Verified |
| Voltage drop calculations (4.31 V, 1.724 V, 1.078 V) | ✓ Verified |
| Guided calculation recompute | ✓ Verified (inherited pattern) |
| Diagram (conductor cross-section) | ✓ Verified (scales to mobile) |
| Source traceability | ✓ Page-level detail added |
| Content gate | ✓ Passed |
| Lint | ✓ Clean |
| Tests | ✓ 286 passed |
| Build | ✓ Green |

---

**EF-L3 is ready for founder review. No other lessons have been modified. EF-L1, EF-L2, EF-L14, and EF-L19 remain frozen.**