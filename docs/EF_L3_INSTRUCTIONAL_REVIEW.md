# EF-L3 Instructional Review

**Lesson:** EF-L3 — "Resistance, Resistivity and Real Components"
**Course:** Electrical Fundamentals
**Module:** ef-m1 (Module 1 — Electrical Quantities, Ohm's Law and Power)
**Review date:** 2026-11-14
**Reviewer:** AI-assisted instructional review (pending human verification)

---

## 1. Instructional effectiveness assessment

### 1.1 Does the lesson teach from first principles?

**Yes.** Resistance is introduced as opposition to current, caused by electron collisions with the lattice. Resistivity is introduced as a material property. The formula R = ρ×L/A is derived from these physical ideas: resistance grows with length (more collisions) and falls with area (more paths for current).

### 1.2 Does the lesson distinguish convention from physics?

**Yes.** The lesson distinguishes:
- **Resistance** (geometry-dependent: R = ρ×L/A) from **resistivity** (material property: ρ)
- **Temperature coefficient** (positive for metals, negative for semiconductors) from **resistance** (changes with temperature but is not the coefficient itself)
- **Colour code** (a manufacturing convention) from **resistance value** (a physical property)

### 1.3 Does the lesson make predictions before revealing answers?

**Yes.** The transfer scenario asks the learner to predict which wire size meets the voltage drop requirement before seeing the solution. The guided calculation requires the learner to compute before checking.

### 1.4 Does the lesson require reasoning, not just recall?

**Partially.** The knowledge checks include:
- Q1 (application): "A wire's length is doubled and its cross-sectional area is doubled. Its resistance:" — requires applying R = ρ×L/A
- Q2 (recall): "Which material property determines the resistance of a unit cube?" — recall
- Q3 (understanding): "For a typical metal, as temperature rises its resistance:" — conceptual
- Q4 (application): "A resistor has bands brown (1), black (0), red (×100). Its value is:" — application

Q1 and Q4 test application. Q2 tests recall. Q3 tests understanding. The open response requires multi-part reasoning. The secondTier prompts require justification.

**Gap:** The assessment doesn't test analysis or engineering judgement. A question like "A wire is carrying 10 A and getting hot. Explain what is happening to its resistance and what the consequences are for the circuit" would test analysis.

### 1.5 Does the lesson distinguish prediction from measurement?

**Not applicable.** EF-L3 has no practical investigation. The lesson is conceptual and mathematical. The distinction between prediction and measurement is established in ef-l1's practical block.

### 1.6 Does the lesson make safety explicit?

**Not applicable.** EF-L3 has no safety-critical content. No practical block, no laboratory activity, no hazardous equipment.

### 1.7 Does the lesson correct misconceptions directly?

**Yes.** Four misconceptions are addressed:
1. "Thicker wire has higher resistance" → "Thicker wire has LOWER resistance (R is inversely proportional to A)"
2. "Resistance depends only on the material" → "Resistance depends on both material (ρ) and geometry (L, A)"
3. "Resistance does not change with temperature" → "For most metals, resistance increases with temperature"
4. "Resistivity and resistance are the same thing" → "Resistivity is a material property; resistance depends on geometry"

Each misconception is named explicitly and corrected with the physical reason.

### 1.8 Does the lesson verify against sources?

**Yes.** References include:
- Electronics L1: circuit fundamentals (VECTOR source library, DOC-1D8197A36CC3)
- Introductory Circuit Analysis, Boylestad, 14th ed., Pearson, 2023, ISBN 978-0-13-759411-5

Page-level detail was added: "Chapter 3 (Resistance), sections 3.1–3.6. Used for resistance definition, resistivity, temperature coefficient, and colour code."

### 1.9 Does the lesson preserve the learner's reasoning?

**Yes.** The open response (ef3-b07) requires 4-part reasoning with 4 criteria and minWords 100. The secondTier prompts on all 4 questions ask for justification. The guided calculation captures the learner's inputs. The transfer scenario requires multi-step calculation and explanation.

---

## 2. Conceptual clarity

### 2.1 Is the explanation clear?

**Yes.** The explanation block introduces resistance as opposition to current, caused by electron collisions with the lattice. It then introduces resistivity as a material property. Finally, it explains the temperature effect. The progression is logical and builds on ef-l1/ef-l2's charge/current/voltage model.

### 2.2 Is the terminology precise?

**Yes.** Four terms are defined with symbols, units, and meanings: resistance (R, Ω), resistivity (ρ, Ω·m), conductivity (σ, S/m), temperature coefficient (α, 1/K). Each definition is concise and accurate.

### 2.3 Is the mathematical development clear?

**Yes.** The equation block defines R = ρ×L/A with symbols, units, description, assumptions (3), and steps (4). The unit check ((Ω·m)×(m)/(m²) = Ω) is included. The assumptions (uniform conductor, even current distribution, negligible contact resistance) are clearly stated.

### 2.4 Is the visual explanation helpful?

**Yes.** The new `resistance-conductor` diagram shows:
- A cylindrical conductor with length L and cross-sectional area A
- Labels for ρ (material property), L (length), A (area)
- Explanation text: resistance grows with length, falls with area, material property
- Resistivity values: copper ≈ 1.724 × 10⁻⁸ Ω·m, nichrome ≈ 1.1 × 10⁻⁶ Ω·m
- Summary: "Long and thin means high resistance; short and thick means low resistance"

The diagram directly supports the concept of R = ρ×L/A. It is technically accurate and mobile-friendly.

---

## 3. Instructional sequencing

### 3.1 Journey structure

The lesson follows the EF-L1/EF-L2 pattern:
1. **Hook (fault-finding):** "A wire that gets hot" — creates a reason to learn
2. **Concept:** "What resistance and resistivity mean" — builds the mental model with diagram
3. **Derivation:** "From material property to working resistance" — derives R = ρ×L/A, practices with guided calculation
4. **Practice:** "Calculate with resistance and resistivity" — worked example, misconceptions, open response
5. **Assessment:** "Check understanding and reasoning" — 4 knowledge checks with reasoning prompts
6. **Transfer:** "Apply the model to a new case" — conductor selection scenario, summary, evidence, references

**Assessment:** The sequencing is clear and pedagogically sound. Each experience builds on the previous one.

### 3.2 Block ordering within experiences

- **exp-hook:** explanation (problem) → openResponse (predict)
- **exp-concept:** explanation → terminology → diagram
- **exp-derive:** equation → guidedCalculation → diagram
- **exp-practice:** workedExample → misconceptions → openResponse
- **exp-assess:** questionSet → openResponse
- **exp-transfer:** scenario → summary → competencyEvidence → references

**Assessment:** The block ordering within each experience is logical. The learner moves from concept to derivation to practice to assessment to transfer.

---

## 4. Depth of explanation

### 4.1 Is the depth appropriate to the learning objectives?

**Yes.** The lesson covers 4 objectives:
1. Define resistance and resistivity — covered in explanation, terminology, equation, diagram
2. Calculate R = ρ×L/A — covered in equation, guided calculation, worked example, table, scenario
3. Predict temperature effect on resistance — covered in explanation, misconceptions
4. Read a four-band resistor colour code — covered in table, questionSet

All objectives are covered at appropriate depth. The lesson does not oversimplify or overcomplicate.

### 4.2 Is the worked example sufficiently detailed?

**Yes.** The worked example now includes:
- Given: Resistivity of copper (1.724×10⁻⁸ Ω·m), Length (10 m), Cross-sectional area (1.0 mm²)
- Unknown: The resistance R of the wire
- Method: 6 steps (write formula, substitute, multiply numerator, divide by area, unit check, plausibility)
- Result: R = 0.1724 Ω (about 0.17 Ω)
- Unit check: (Ω·m) × (m) / (m²) = Ω
- Assumptions: 4 (uniform conductor, even current distribution, negligible contact resistance, standard temperature)
- Limitations: 3 (temperature effect, skin effect, manufacturing tolerances)

This is a significant improvement over the original (which had no worked example).

---

## 5. Quality of worked examples

### 5.1 Does the worked example genuinely teach?

**Yes.** The worked example:
- States the given values with units
- States the unknown
- Shows each step with explanation
- Includes unit verification
- Checks plausibility ("0.17 Ω for 10 m of 1 mm² copper is reasonable")
- States assumptions (4)
- States limitations (3)

The learner can follow every step and understand why each step is necessary.

### 5.2 Are intermediate steps visible?

**Yes.** The method now shows:
1. Write the formula: R = ρ × L / A
2. Substitute: R = (1.724 × 10⁻⁸ Ω·m) × (10 m) / (1.0 × 10⁻⁶ m²)
3. Multiply the numerator: 1.724 × 10⁻⁸ × 10 = 1.724 × 10⁻⁷ Ω·m²
4. Divide by the area: (1.724 × 10⁻⁷) / (1.0 × 10⁻⁶) = 0.1724 Ω
5. Unit check: (Ω·m) × (m) / (m²) = Ω
6. Plausibility: 0.17 Ω for 10 m of 1 mm² copper is reasonable

Each step is separate and explained. The learner can follow the reasoning.

---

## 6. Assessment validity

### 6.1 Do questions test the intended cognitive levels?

**Partially.** The cognitive levels are:
- Q1 (application): "A wire's length is doubled and its cross-sectional area is doubled. Its resistance:" — requires applying R = ρ×L/A
- Q2 (recall): "Which material property determines the resistance of a unit cube?" — recall
- Q3 (understanding): "For a typical metal, as temperature rises its resistance:" — conceptual
- Q4 (application): "A resistor has bands brown (1), black (0), red (×100). Its value is:" — application

Q1 and Q4 test application. Q2 tests recall. Q3 tests understanding. The open response requires multi-part reasoning. The secondTier prompts require justification.

**Gap:** The assessment doesn't test analysis or engineering judgement. A question like "A wire is carrying 10 A and getting hot. Explain what is happening to its resistance and what the consequences are for the circuit" would test analysis.

### 6.2 Do questions have appropriate reasoning prompts?

**Yes.** All 4 questions have secondTier prompts:
- Q1: "Explain why doubling both length and area leaves resistance unchanged. What happens to the ratio L/A?"
- Q2: "Explain the difference between resistance and resistivity. Why is resistivity a material property while resistance depends on geometry?"
- Q3: "Explain why resistance increases with temperature for metals. What is happening to the lattice?"
- Q4: "Explain how the colour code encodes value and tolerance. Why is tolerance important in engineering?"

Each prompt asks for reasoning, not just recall. Q2 and Q4 are particularly strong.

### 6.3 Does the open response require reasoning?

**Yes.** The open response (ef3-b07) requires 4-part reasoning:
1. Explain how length, area and resistivity determine resistance
2. Calculate the factor when length is doubled and area is halved
3. Calculate the resistance of a 20 m length of 2 mm² copper wire
4. Explain why thicker wire is used for high-current circuits and state the trade-off

Criteria: 4 specific evaluation criteria. minWords: 100.

### 6.4 Is the assessment aligned with objectives?

**Partially.** All 4 objectives are assessed. But the assessment doesn't test analysis or engineering judgement. The objectives are know/do/prove, and the questions test recall/understanding/application but not prove (analysis/judgement).

**Recommendation:** Add a question that requires analysis: "A 10 A current is flowing through a copper wire. The wire is getting hot. (1) Explain what is happening to the wire's resistance. (2) What will happen to the current if the voltage is held constant? (3) What are the safety implications?"

---

## 7. Practical realism and safety

**Not applicable.** EF-L3 has no practical block. For a conceptual/analytical lesson about resistance, this is acceptable. The guided calculation serves a similar purpose by letting the learner practice with their own inputs.

---

## 8. Source traceability

### 8.1 Are references auditable?

**Yes.** Two references:
1. Electronics L1: circuit fundamentals (VECTOR source library, DOC-1D8197A36CC3) — internal document with note and detail
2. Introductory Circuit Analysis, Boylestad, 14th ed., Pearson, 2023, ISBN 978-0-13-759411-5 — external textbook with author, edition, publisher, year, identifier, sourceType, access, supports, and detail

Page-level detail was added: "Chapter 3 (Resistance), sections 3.1–3.6. Used for resistance definition, resistivity, temperature coefficient, and colour code."

### 8.2 Is claim-level traceability sufficient?

**Partially.** The references have page/section-level detail (Level 3 traceability). But the verification notes don't specify which claims were verified against which source locations. The verification notes state "All numerical examples recomputed independently" but don't cite specific pages.

**Recommendation:** Add specific page/section citations to the verification notes (e.g., "R = ρ×L/A verified against Boylestad Ch. 3, section 3.2, p. 78").

---

## 9. Overall instructional effectiveness

### 9.1 Does the lesson teach genuine understanding?

**Yes.** The lesson develops a clear understanding of resistance as opposition to current, caused by electron collisions with the lattice. It introduces resistivity as a material property. It derives R = ρ×L/A from physical principles. It addresses common misconceptions. It provides a worked example with all intermediate steps. It includes a guided calculation for interactive practice. It requires reasoning through secondTier prompts and open responses.

### 9.2 Can learners apply what they learned?

**Yes.** The guided calculation (R = ρ×L/A) lets learners practice with their own inputs. The knowledge checks test calculation and conceptual understanding. The open response requires multi-part reasoning. The transfer scenario tests application to a new conductor selection problem.

### 9.3 Is the lesson complete?

**Yes.** The lesson covers all 4 objectives, has all required block types, and follows the 6-experience journey pattern. The only missing elements are:
- Practical investigation (appropriate for a conceptual/analytical lesson, but a measurement activity would strengthen it)
- Diagram for colour code (the table covers this, but a visual would be more intuitive)

---

## 10. Comparison with EF-L1, EF-L2, and EF-L14

| Criterion | EF-L1 | EF-L2 | EF-L14 | EF-L3 | Assessment |
|---|---|---|---|---|---|
| Journey experiences | 6 | 6 | 6 | 6 | ✓ Same structure |
| Block count | 18 | 14 | 13 | 14 | ✓ Appropriate for content depth |
| Has diagram | Yes (circuit) | Yes (voltage) | Yes (superposition) | Yes (resistance-conductor) | ✓ New diagram kind |
| Has guided calculation | Yes (I=Q/t) | Yes (W=Q×V) | Yes (superposition) | Yes (R=ρ×L/A) | ✓ |
| Has data table | Yes (5 rows) | Yes (5 rows) | No | Yes (colour code + 5 rows) | ✓ |
| Has practical | Yes (7 steps) | No (deferred) | No (deferred) | No (deferred) | ⚠️ Appropriate for analytical lesson |
| Has scenario/transfer | Yes | Yes | Yes | Yes | ✓ |
| Has misconceptions | Yes (3) | Yes (3) | Yes (4) | Yes (4) | ✓ |
| Questions have secondTier | Yes (4/4) | Yes (4/4) | Yes (4/4) | Yes (4/4) | ✓ |
| Questions have cognitiveLevel | No (0/4) | Yes (4/4) | Yes (4/4) | Yes (4/4) | ⚠️ EF-L1 missing |
| Worked example has intermediate steps | Yes | Yes | Yes (17 steps) | Yes (6 steps) | ✓ |
| Worked example has unit check | Yes | Yes (added) | Yes | Yes | ✓ |
| Worked example has plausibility check | Yes | Yes (corrected) | Yes | Yes | ✓ |
| Factual errors | 0 | 0 (1 corrected) | 0 | 0 | ✓ |
| VIQS warnings | 0 | 0 | 0 | 0 | ✓ |

**Assessment:** EF-L3 is a strong fifth reference lesson. It follows the EF-L1/EF-L2/EF-L14 pattern, adds a new diagram kind (resistance-conductor), includes a worked example with all intermediate steps, and maintains technical accuracy. The only significant gap is the assessment doesn't test analysis or engineering judgement.

---

## 11. Recommendations for final approval

1. **Add an analysis-level question** (e.g., "A wire is carrying 10 A and getting hot. Explain what is happening to its resistance and what the consequences are for the circuit")
2. **Add page-level citations** to verification notes (e.g., "R = ρ×L/A verified against Boylestad Ch. 3, section 3.2, p. 78")
3. **Consider adding a temperature coefficient guided calculation** in a future version (R = R₀(1 + αΔT))
4. **Consider adding a colour code diagram** in a future version (visual of the colour bands)

**Recommendation:** EF-L3 is ready for founder approval with recommendation 1 (add analysis-level question) as a required change and recommendations 2-4 as optional improvements.

---

**No other lessons have been modified. EF-L1, EF-L2, EF-L14, and EF-L19 remain frozen.**