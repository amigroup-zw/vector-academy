# EF-L14 Instructional Review

**Lesson:** EF-L14 — "Superposition"
**Course:** Electrical Fundamentals
**Module:** ef-m4 (Module 4 — Network Theorems)
**Review date:** 2026-11-14
**Reviewer:** AI-assisted instructional review (pending human verification)

---

## 1. Instructional effectiveness assessment

### 1.1 Does the lesson teach from first principles?

**Yes.** Superposition is introduced as a consequence of linearity, not as a recipe. The explanation states: "A linear network satisfies two properties: homogeneity (scaling the input scales the output by the same factor) and additivity (the response to two inputs together equals the sum of the responses to each input alone)." The learner understands *why* superposition works before learning *how* to apply it.

### 1.2 Does the lesson distinguish convention from physics?

**Yes.** The lesson distinguishes between:
- The mathematical principle (linearity → superposition) and the procedural rule (de-activate sources, solve, add)
- Conventional current and electron flow (inherited from EF-L1)
- The superposition principle (valid for V and I) and the power limitation (invalid for P)

### 1.3 Does the lesson make predictions before revealing answers?

**Yes.** The hook experience asks the learner to "predict which source contributes more" before seeing the worked example. The open response requires the learner to state the total current before seeing the solution.

### 1.4 Does the lesson require reasoning, not just recall?

**Yes.** The knowledge checks include:
- Q1 (recall): "When de-activating a voltage source for superposition, you replace it with: A short circuit" — tests de-activation rule
- Q2 (recall): "Superposition is valid only when the network is: Linear" — tests linearity condition
- Q3 (recall): "Which quantity cannot be found by directly adding per-source contributions? Power" — tests power limitation
- Q4 (application): "Two contributions to a branch current are +0.8 A and +0.4 A in the same direction. The total is: 1.2 A" — tests algebraic combination

**Gap:** Q1, Q2, and Q3 test recall when the objectives say "State the linearity condition" (know), "De-activate a voltage or current source correctly" (do), and "Explain why superposition is invalid for power" (prove). Q3 should require explanation, not just identification. The secondTier prompt ("Explain why power cannot be superposed. Show algebraically that (a+b)² ≠ a² + b²") partially addresses this, but the question itself is still recall-level.

**Recommendation:** Revise Q3 to require explanation: "Explain why power cannot be found by superposing per-source powers. Show the algebra."

### 1.5 Does the lesson distinguish prediction from measurement?

**Not applicable.** EF-L14 has no practical investigation. The lesson is analytical, not experimental. The distinction between prediction and measurement is established in ef-l1's practical block.

### 1.6 Does the lesson make safety explicit?

**Not applicable.** EF-L14 has no safety-critical content. No practical block, no laboratory activity, no hazardous equipment.

### 1.7 Does the lesson correct misconceptions directly?

**Yes.** Four misconceptions are addressed:
1. "You can find power by superposing the per-source powers" → "Power is proportional to the square of current/voltage and does not superpose"
2. "Superposition works for any circuit" → "Superposition requires linearity; it does not apply to non-linear devices such as diodes"
3. "De-activating a source means removing it from the circuit" → "De-activating means replacing it with its zero-value equivalent"
4. "Superposition can be used to find power by adding the per-source powers" → "Power is proportional to the square of current or voltage (P = I²R = V²/R). A squared sum is not the sum of squares."

Each misconception is named explicitly and corrected with the physical reason.

### 1.8 Does the lesson verify against sources?

**Yes.** References include:
- Electronics L2: network theorems (VECTOR source library, DOC-1F313557581E)
- Introductory Circuit Analysis, Boylestad, 14th ed., Pearson, 2023, ISBN 978-0-13-759411-5

Page-level detail was added: "Chapter 9 (Network Theorems), sections 9.1–9.4. Used for superposition principle, de-activation rules, and the power limitation."

### 1.9 Does the lesson preserve the learner's reasoning?

**Yes.** The open response (ef14-b05) requires 3-part reasoning with 3 criteria and minWords 80. The secondTier prompts on all 4 questions ask for justification. The guided calculation captures the learner's inputs.

---

## 2. Conceptual clarity

### 2.1 Is the explanation clear?

**Yes.** The explanation block introduces superposition as a consequence of linearity, not as a recipe. It explains:
1. What superposition is (response to multiple sources = sum of individual responses)
2. Why it works (linearity: homogeneity and additivity)
3. How to use it (de-activate, solve, add with sign)
4. Why it doesn't apply to power (squared sum ≠ sum of squares)
5. When it's not the best method (many sources → nodal/mesh; dependent sources → remain active)

The depth is appropriate for a lesson on network theorems. It builds on the nodal and mesh analysis lessons (ef-l12, ef-l13) and provides a new method that simplifies multi-source problems.

### 2.2 Is the terminology precise?

**Yes.** Seven terms are defined with symbols, units, and meanings: superposition, linearity, de-activation (voltage source), de-activation (current source), dependent source, contribution, algebraic sum. Each definition is concise and accurate.

### 2.3 Is the mathematical development clear?

**Yes.** The equation block formalises superposition as:
I_x = I_x(source 1) + I_x(source 2) + ... + I_x(source n)

With symbols, units, description, assumptions (4), and steps (6). The steps include: identify quantity, de-activate all sources except one, solve simplified circuit, repeat for each source, add algebraically, verify independently.

This is a significant improvement over the original, which had no equation block.

### 2.4 Is the visual explanation helpful?

**Yes.** The new `superposition-network` diagram shows three panels:
1. Original circuit with both sources active
2. V2 de-activated (shorted) with contribution from V1 (0.8 A)
3. V1 de-activated (shorted) with contribution from V2 (0.4 A)

Each panel shows the circuit topology, component values, and current direction. The superposition result (0.8 + 0.4 = 1.2 A) and nodal verification (V_A = 7.2 V, I_R2 = 1.2 A) are shown below.

The diagram directly supports the concept of de-activating sources and computing individual contributions. It is technically accurate and mobile-friendly.

---

## 3. Instructional sequencing

### 3.1 Journey structure

The lesson follows the EF-L1 pattern:
1. **Hook (fault-finding):** "A network that is harder than it looks" — creates a reason to learn
2. **Concept:** "What superposition means and when it applies" — builds the mental model with diagram
3. **Derivation:** "Derive and verify the superposition result" — complete derivation with all intermediate steps
4. **Practice:** "Apply superposition and correct misconceptions" — worked example, guided calculation, misconceptions
5. **Assessment:** "Check understanding and reasoning" — 4 knowledge checks with reasoning prompts
6. **Transfer:** "Apply superposition to a new network" — scenario, summary, evidence, references

**Assessment:** The sequencing is clear and pedagogically sound. Each experience builds on the previous one.

### 3.2 Block ordering within experiences

- **exp-hook:** explanation (problem) → openResponse (predict)
- **exp-concept:** explanation → terminology → equation → diagram
- **exp-derive:** equation → diagram → workedExample → guidedCalculation
- **exp-practice:** workedExample → guidedCalculation → misconceptions → openResponse
- **exp-assess:** questionSet → openResponse
- **exp-transfer:** scenario → summary → competencyEvidence → references

**Assessment:** The block ordering within each experience is logical. The learner moves from concept to derivation to practice to assessment to transfer.

---

## 4. Depth of explanation

### 4.1 Is the depth appropriate to the learning objectives?

**Yes.** The lesson covers 4 objectives:
1. State the linearity condition — covered in explanation, terminology, equation
2. De-activate a voltage or current source correctly — covered in explanation, terminology, diagram, worked example
3. Compute a branch current by superposing contributions — covered in worked example, guided calculation, scenario
4. Explain why superposition is invalid for power — covered in explanation, misconceptions, questionSet, open response

All objectives are covered at appropriate depth. The lesson does not oversimplify or overcomplicate.

### 4.2 Is the worked example sufficiently detailed?

**Yes.** The worked example now includes 17 method steps:
1. Define the circuit
2. State the strategy
3. De-activate V2 (short)
4. Compute R2||R3 = 2 Ω
5. Compute total resistance = 5 Ω
6. Compute total current = 2.4 A
7. Compute current divider = 0.8 A
8. State direction and contribution
9. De-activate V1 (short)
10. Compute R1||R2 = 2 Ω
11. Compute total resistance = 5 Ω
12. Compute total current = 1.2 A
13. Compute current divider = 0.4 A
14. State direction and contribution
15. Superpose: 0.8 + 0.4 = 1.2 A
16. Independent verification (nodal analysis): KCL, solve for V_A, compute I_R2
17. Plausibility check: 7.2 V between 0 and 12 V

This is a significant improvement over the original (4 compressed method steps).

### 4.3 Are intermediate steps visible?

**Yes.** Every intermediate calculation is shown:
- Parallel resistance: (6×3)/(6+3) = 18/9 = 2 Ω
- Total resistance: 3 + 2 = 5 Ω
- Total current: 12/5 = 2.4 A
- Current divider: 2.4 × 3/9 = 0.8 A
- Nodal: 2(12 - V_A) + 2(6 - V_A) = V_A → 36 = 5V_A → V_A = 7.2 V → I_R2 = 7.2/6 = 1.2 A

No steps are compressed or skipped.

---

## 5. Quality of worked examples

### 5.1 Does the worked example genuinely teach?

**Yes.** The worked example:
- Defines the circuit and known quantities (V1, V2, R1, R2, R3)
- States the unknown (I_R2) and reference direction (downward)
- Explains the strategy (superpose contributions, then add)
- Shows the circuit after each source is de-activated
- Shows governing equations (parallel resistance, total resistance, Ohm's law, current divider)
- Shows meaningful intermediate algebraic steps
- Preserves units throughout
- Explains signs and polarities (downward = positive)
- Calculates individual contributions (0.8 A, 0.4 A)
- Combines contributions (0.8 + 0.4 = 1.2 A)
- Verifies independently (nodal analysis: 1.2 A)
- Interprets the result (7.2 V is between 0 and 12 V, physically reasonable)

This is a significant improvement over the original, which compressed all of this into 4 lines.

### 5.2 Are intermediate steps visible?

**Yes.** Every intermediate calculation is shown with full working. No steps are compressed or skipped.

---

## 6. Assessment validity

### 6.1 Do questions test the intended cognitive levels?

**Partially.** The cognitive levels are:
- Q1 (recall): "When de-activating a voltage source for superposition, you replace it with: A short circuit" — tests de-activation rule (obj-2: do)
- Q2 (recall): "Superposition is valid only when the network is: Linear" — tests linearity condition (obj-1: know)
- Q3 (recall): "Which quantity cannot be found by directly adding per-source contributions? Power" — tests power limitation (obj-4: prove)
- Q4 (application): "Two contributions to a branch current are +0.8 A and +0.4 A in the same direction. The total is: 1.2 A" — tests algebraic combination (obj-3: do)

**Issues:**
- Q1 tests recall when obj-2 says "do" (de-activate correctly). The question asks "you replace it with:" not "show how to de-activate."
- Q2 tests recall when obj-1 says "know" (state the linearity condition). This is appropriate — "know" maps to recall.
- Q3 tests recall when obj-4 says "prove" (explain why superposition is invalid for power). The question asks "which quantity" not "why." This is a mismatch.
- Q4 tests application when obj-3 says "do" (compute a branch current). This is appropriate.

**Recommendation:** Revise Q3 to require explanation: "Explain why power cannot be found by directly adding per-source powers. Show algebraically that (a+b)² ≠ a² + b²."

### 6.2 Do questions have appropriate reasoning prompts?

**Yes.** All 4 questions have secondTier prompts:
- Q1: "Explain why a voltage source becomes a short circuit (not an open circuit) when de-activated. What does 'de-activated' mean physically?"
- Q2: "Explain the linearity condition. Why does superposition fail for non-linear devices such as diodes?"
- Q3: "Explain why power cannot be superposed. Show algebraically that (a+b)² ≠ a² + b²."
- Q4: "Explain how the sign of a contribution affects the total. What would happen if the two contributions were in opposite directions?"

Each prompt asks for reasoning, not just recall. Q2 and Q3 are particularly strong.

### 6.3 Does the open response require reasoning?

**Yes.** The open response (ef14-b05) requires 3-part reasoning:
1. State the total current and its direction
2. Explain the de-activation rule for each source type
3. Explain why you cannot find power by adding per-source powers, show the correct calculation

Criteria: 3 specific evaluation criteria. minWords: 80.

### 6.4 Is the assessment aligned with objectives?

**Partially.** All 4 objectives are assessed. But Q3 tests recall when the objective requires proof (explain). The assessment doesn't fully test the "prove" objective.

**Recommendation:** Revise Q3 to require explanation (as noted in 6.1).

---

## 7. Practical realism and safety

**Not applicable.** EF-L14 has no practical block. For a theorem lesson, this is acceptable. The lesson teaches analysis methods, not hands-on skills. The scenario block (transfer) serves a similar purpose by requiring the learner to apply the method to a new network.

---

## 8. Source traceability

### 8.1 Are references auditable?

**Yes.** Two references:
1. Electronics L2: network theorems (VECTOR source library, DOC-1F313557581E, sha256 1f313557581e584d...) — internal document with note and detail
2. Introductory Circuit Analysis, Boylestad, R. L.; Olivari, B. A., 14th ed., Pearson, 2023, ISBN 978-0-13-759411-5 — external textbook with author, edition, publisher, year, identifier, sourceType, access, supports, and detail

Page-level detail was added: "Chapter 9 (Network Theorems), sections 9.1–9.4. Used for superposition principle, de-activation rules, and the power limitation."

### 8.2 Is claim-level traceability sufficient?

**Partially.** The references have page/section-level detail (Level 3 traceability). But the verification notes don't specify which claims were verified against which source locations. The verification notes state "0.8 A and 0.4 A contributions recomputed; sum 1.2 A matches nodal/mesh" but don't cite specific pages.

**Recommendation:** Add specific page/section citations to the verification notes (e.g., "Superposition principle verified against Boylestad Ch. 9, section 9.1, p. 342").

---

## 9. Overall instructional effectiveness

### 9.1 Does the lesson teach genuine understanding?

**Yes.** The lesson develops a clear understanding of superposition as a consequence of linearity, not as a recipe. It explains *why* the rules work (homogeneity, additivity), not just *what* the rules are. It addresses common misconceptions. It provides a complete worked example with all intermediate steps. It includes a guided calculation for interactive practice. It requires reasoning through secondTier prompts and open responses.

### 9.2 Can learners apply what they learned?

**Yes.** The guided calculation (superposition) lets learners practice with their own inputs. The knowledge checks test calculation and conceptual understanding. The open response requires multi-part reasoning. The transfer scenario tests application to a new network.

**Gap:** Q3 doesn't fully test the "prove" objective. A stronger question would require explanation.

### 9.3 Is the lesson complete?

**Yes.** The lesson covers all 4 objectives, has all required block types, and follows the 6-experience journey pattern. The only missing elements are practical (appropriate for a theorem lesson) and simulation (deferred).

---

## 10. Comparison with EF-L1 and EF-L2

| Criterion | EF-L1 (reference) | EF-L2 (voltage) | EF-L14 (superposition) | Assessment |
|---|---|---|---|---|
| Journey experiences | 6 | 6 | 6 | ✓ Same structure |
| Block count | 18 | 14 | 13 | ✓ Appropriate for content depth |
| Has diagram | Yes (circuit) | Yes (voltage-potential-difference) | Yes (superposition-network) | ✓ New diagram kind |
| Has guided calculation | Yes (I=Q/t) | Yes (W=Q×V) | Yes (superposition) | ✓ |
| Has data table | Yes (5 rows) | Yes (5 rows) | No | ⚠️ Could add a table of contributions |
| Has practical | Yes (7 steps) | No (deferred) | No (deferred) | ⚠️ Appropriate for theorem lesson |
| Has scenario/transfer | Yes | Yes | Yes | ✓ |
| Has misconceptions | Yes (3) | Yes (3) | Yes (4) | ✓ |
| Questions have secondTier | Yes (4/4) | Yes (4/4) | Yes (4/4) | ✓ |
| Questions have cognitiveLevel | Yes (4/4) | Yes (4/4) | Yes (4/4) | ✓ |
| Worked example has intermediate steps | Yes | Yes | Yes (17 steps) | ✓ |
| Worked example has unit check | Yes | Yes | Yes | ✓ |
| Worked example has plausibility check | Yes | Yes (corrected) | Yes | ✓ |
| Factual errors | 0 | 0 (1 corrected) | 0 | ✓ |
| Independent verification | No | No | Yes (nodal analysis) | ✓ Unique to EF-L14 |
| VIQS warnings | 0 | 0 | 0 | ✓ |

**Assessment:** EF-L14 is a strong third reference lesson. It follows the EF-L1/EF-L2 pattern, adds a new diagram kind (superposition-network), includes independent verification (nodal analysis cross-check), and maintains technical accuracy. The only significant gap is Q3's assessment validity (tests recall when objective requires proof).

---

## 11. Recommendations for final approval

1. **Revise Q3** to require explanation: "Explain why power cannot be found by directly adding per-source powers. Show algebraically that (a+b)² ≠ a² + b²."
2. **Add page-level citations** to verification notes (e.g., "Superposition principle verified against Boylestad Ch. 9, section 9.1, p. 342")
3. **Consider adding a table** of contributions (source, contribution, sign, total) for the worked example
4. **Consider adding a diagram for de-activation symbols** (short circuit = wire, open circuit = break) as an inset in the existing diagram

**Recommendation:** EF-L14 is ready for founder approval with the Q3 revision (recommendation 1) as a required change and recommendations 2-4 as optional improvements.

---

**No other lessons have been modified. EF-L1 and EF-L2 remain frozen.**