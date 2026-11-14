# EF-L2 Instructional Review

**Lesson:** EF-L2 — "Voltage, Potential Difference and Energy"
**Course:** Electrical Fundamentals
**Module:** ef-m1 (Module 1 — Electrical Quantities, Ohm's Law and Power)
**Review date:** 2026-11-14
**Reviewer:** AI-assisted instructional review (pending human verification)

---

## 1. Instructional effectiveness assessment

### 1.1 Does the lesson teach from first principles?

**Yes.** Voltage is introduced as "energy transferred per unit charge" — a physical concept — before the formula V = W/Q is stated. The learner understands what voltage *is* before learning its symbol and unit. The analogy to "energy per unit charge" builds on the charge/current model from ef-l1.

### 1.2 Does the lesson distinguish convention from physics?

**Yes.** The terminology block defines "conventional current" as "flow of positive charge, from higher to lower potential; opposite to electron drift." The misconceptions block explicitly addresses the confusion. The diagram caption states "Conventional current (positive charge flow) points from + to −, opposite to electron drift."

### 1.3 Does the lesson make predictions before revealing answers?

**Yes.** The practical investigation (in ef-l1) establishes the pattern of predicting before measuring. In ef-l2, the open-response question asks the learner to predict what happens when a switch is opened. The guided calculation requires the learner to compute before checking.

### 1.4 Does the lesson require reasoning, not just recall?

**Partially.** The knowledge checks include:
- Q1 (application): "Moving 5 C of charge through a 9 V potential difference transfers how much energy?" — requires calculation
- Q2 (recall): "One volt is equivalent to: One joule per coulomb" — recall
- Q3 (understanding): "A voltmeter reads 12 V but the switch is open. Which statement is correct?" — conceptual
- Q4 (understanding): "Which statement correctly distinguishes voltage and current?" — conceptual

Q3 and Q4 are good conceptual questions. Q1 tests application. Q2 tests recall. The open response requires multi-part reasoning. The secondTier prompts require justification.

**Gap:** Q4 tests understanding when the objective says "prove" (analysis/judgement). A stronger question would require the learner to *justify* why "voltage flows" is wrong.

### 1.5 Does the lesson distinguish prediction from measurement?

**Not applicable.** EF-L2 has no practical investigation. The lesson is conceptual and mathematical, not experimental. The distinction between prediction and measurement is established in ef-l1's practical block and reinforced in ef-l4's simulation.

### 1.6 Does the lesson make safety explicit?

**Not applicable.** EF-L2 has no safety-critical content. No practical block, no laboratory activity, no hazardous equipment.

### 1.7 Does the lesson correct misconceptions directly?

**Yes.** Three misconceptions are addressed:
1. "Voltage flows around the circuit like current" → "Current is the flow of charge; voltage is a potential difference between two points."
2. "If the source shows 12 V, the load must be receiving power" → "Voltage can be present with no current (an open circuit). Power requires both voltage and current."
3. "Voltage and energy are the same thing" → "Voltage is energy per unit charge; total energy depends on how much charge."

Each misconception is named explicitly and corrected with the physical reason.

### 1.8 Does the lesson verify against sources?

**Yes.** References include:
- Electronics L1: circuit fundamentals (VECTOR source library, DOC-1D8197A36CC3)
- Introductory Circuit Analysis, Boylestad, 14th ed., Pearson, 2023, ISBN 978-0-13-759411-5

Page-level detail was added: "Chapter 2 (Voltage and Current), sections 2.1–2.6. Used for voltage definition, EMF, and the voltage-versus-current distinction."

### 1.9 Does the lesson preserve the learner's reasoning?

**Yes.** The open response (ef2-b07) requires 4-part reasoning with 4 criteria and minWords 80. The secondTier prompts on all 4 questions ask for justification. The guided calculation captures the learner's inputs.

---

## 2. Conceptual clarity

### 2.1 Is the explanation clear?

**Yes.** The explanation block introduces voltage as "energy transferred per unit charge between two points" — a physical concept. It then clarifies that voltage is a difference, not a substance. Finally, it introduces EMF as the source's contribution. The progression is logical and builds on ef-l1's charge/current model.

### 2.2 Is the terminology precise?

**Yes.** Four terms are defined with symbols, units, and meanings: potential difference (voltage), EMF, reference point (common), energy. Each definition is concise and accurate.

### 2.3 Is the mathematical development clear?

**Yes.** The equation block defines V = W/Q as a definition (not a derived result), with symbols, units, description, assumptions, and step-by-step derivation. The unit check (J/C = V) is included.

### 2.4 Is the visual explanation helpful?

**Yes.** The new `voltage-potential-difference` diagram shows:
- Two points at different potential (12 V and 0 V)
- A charge moving from high to low potential
- Energy transfer (W = q × V)
- Voltage as a difference (V = 12 V − 0 V = 12 V)
- Conventional current direction relative to electron drift

The diagram directly supports the concept of voltage as a difference between two points. It is technically accurate and mobile-friendly (scales to 314px width on a 390px screen).

---

## 3. Instructional sequencing

### 3.1 Journey structure

The lesson follows the EF-L1 pattern:
1. **Hook (fault-finding):** "A battery shows 12 V but the lamp is dark" — creates a reason to learn
2. **Concept:** "What voltage means" — builds the mental model with diagram
3. **Derivation:** "From definition to working relationship" — derives V = W/Q, practices with guided calculation
4. **Practice:** "Calculate with voltage and energy" — worked example, misconceptions, open response
5. **Assessment:** "Check understanding and reasoning" — 4 knowledge checks with reasoning prompts
6. **Transfer:** "Apply the model to a new case" — scenario, summary, evidence, references

**Assessment:** The sequencing is clear and pedagogically sound. Each experience builds on the previous one. The learner moves from symptom to concept to formula to calculation to assessment to transfer.

### 3.2 Block ordering within experiences

- **exp-hook:** explanation (problem) → openResponse (predict)
- **exp-concept:** explanation (voltage) → terminology → diagram → equation
- **exp-derive:** equation → guidedCalculation → table
- **exp-practice:** workedExample → misconceptions → openResponse
- **exp-assess:** questionSet → openResponse
- **exp-transfer:** scenario → summary → competencyEvidence → references

**Assessment:** The block ordering within each experience is logical and follows the pedagogical progression.

---

## 4. Depth of explanation

### 4.1 Is the depth appropriate to the learning objectives?

**Yes.** The lesson covers 4 objectives:
1. Define potential difference (voltage) as energy per unit charge — covered in explanation, terminology, equation
2. Apply V = W/Q and W = Q×V to calculate voltage, energy and charge — covered in equation, worked example, guided calculation, table, questions
3. Explain why voltage is a difference between two points and why a source can show voltage with no current — covered in explanation, misconceptions, open response
4. Distinguish voltage from current and correct "voltage flows" — covered in explanation, misconceptions, questions, open response

All objectives are covered at appropriate depth. The lesson does not oversimplify or overcomplicate.

### 4.2 Is the worked example sufficiently detailed?

**Yes.** The worked example now includes:
- Given: Battery EMF 12 V, Charge delivered 210 C
- Unknown: The energy the battery transfers to the circuit
- Method: 5 steps (use W=Q×V, substitute, multiply, unit check, convert, plausibility)
- Result: W = 2520 J (2.52 kJ)
- Unit check: C × V = C × (J/C) = J
- Assumptions: 3 (constant EMF, 210 C at 12 V, ideal battery)
- Limitations: 2 (terminal voltage sag, Peukert effect)

This is a significant improvement over the original (4 method steps, no unit check, incorrect plausibility check).

---

## 5. Quality of worked examples

### 5.1 Does the worked example genuinely teach?

**Yes.** The worked example:
- States the given values with units
- States the unknown
- Shows each step with explanation
- Includes unit verification
- Checks plausibility with correct duration (7 minutes, not 2)
- States assumptions (constant EMF, ideal battery)
- States limitations (terminal voltage sag, Peukert effect)

The learner can follow every step and understand why each step is necessary.

### 5.2 Are intermediate steps visible?

**Yes.** The method now shows:
1. Use W = Q × V
2. Substitute: W = 210 C × 12 V
3. Multiply: 210 × 12 = 2520
4. Unit check: C × V = C × (J/C) = J
5. Convert: 2520 J = 2.52 kJ
6. Plausibility: 2.52 kJ from a 12 V battery over 7 minutes is reasonable

Each step is separate and explained. The learner can follow the reasoning.

---

## 6. Assessment validity

### 6.1 Do questions test the intended cognitive levels?

**Partially.** The cognitive levels are:
- Q1: Application (calculate charge from current and time)
- Q2: Recall (define one volt)
- Q3: Understanding (voltmeter reads 12 V but switch is open)
- Q4: Understanding (distinguish voltage from current)

Q1 tests application (✓ matches "do" objective). Q2 tests recall (✓ matches "know" objective). Q3 tests understanding (✓ matches "know" objective). Q4 tests understanding when the objective says "prove" (analysis/judgement). **This is a mismatch.**

**Recommendation:** Q4 should be revised to require analysis or judgement. For example: "A student says 'voltage flows around the circuit like current.' Evaluate this claim: is it correct? If not, explain the error and state what actually flows." This would test analysis (prove objective) rather than understanding.

### 6.2 Do questions have appropriate reasoning prompts?

**Yes.** All 4 questions have secondTier prompts:
- Q1: "Explain why multiplying current by time gives charge. What does each factor physically represent?"
- Q2: "Explain the difference between a volt and a joule. Why is voltage 'per unit charge' rather than total energy?"
- Q3: "State the physical reason, not just the rule. What is actually happening to the charge?"
- Q4: "Distinguish voltage (energy per charge) from current (charge flow rate). Why does saying 'voltage flows' confuse the two?"

Each prompt asks for reasoning, not just recall. Q1 and Q3 are particularly strong.

### 6.3 Does the open response require reasoning?

**Yes.** The open response (ef2-b07) requires 4-part reasoning:
1. What a volt physically measures and why it is always a difference between two points
2. How to compute the energy transferred when 10 C moves through 12 V
3. Why a battery can show 12 V while no current flows
4. Correct the statement "voltage flows around the circuit"

Criteria: 4 specific evaluation criteria. minWords: 80.

### 6.4 Is the assessment aligned with objectives?

**Partially.** All 4 objectives are assessed. But Q4 tests understanding when the objective requires proof (analysis). The assessment doesn't fully test the "prove" objective.

**Recommendation:** Revise Q4 to require analysis or judgement, not just understanding.

---

## 7. Practical realism and safety

**Not applicable.** EF-L2 has no practical block. For a conceptual lesson about voltage, this is acceptable. The lesson teaches theory, not hands-on skills. The practical investigation is deferred to ef-l4 (Ohm's Law) and ef-l18 (Resistance, Continuity and the Multimeter).

---

## 8. Source traceability

### 8.1 Are references auditable?

**Yes.** Two references:
1. Electronics L1: circuit fundamentals (VECTOR source library, DOC-1D8197A36CC3, sha256 1d8197a36cc3425c...) — internal document, note added with chapter/section detail
2. Introductory Circuit Analysis, Boylestad, R. L.; Olivari, B. A., 14th ed., Pearson, 2023, ISBN 978-0-13-759411-5 — external textbook with author, edition, publisher, year, identifier, sourceType, access, supports, and detail (Chapter 2, sections 2.1–2.6)

### 8.2 Is claim-level traceability sufficient?

**Partially.** The references have page/section-level detail (Level 3 traceability). But the verification notes don't specify which claims were verified against which source locations. The provenance record says "Numerical examples recomputed independently" but doesn't cite specific pages.

**Recommendation:** Add specific page/section citations to the verification notes (e.g., "V = W/Q definition verified against Boylestad Ch. 2, section 2.1, p. 47").

---

## 9. Overall instructional effectiveness

### 9.1 Does the lesson teach genuine understanding?

**Yes.** The lesson develops a clear mental model of voltage as energy per unit charge, builds on the charge/current model from ef-l1, and addresses common misconceptions. The worked example and guided calculation reinforce the formula. The diagram provides a visual anchor. The assessment tests understanding and application.

### 9.2 Can learners apply what they learned?

**Yes, with one gap.** The guided calculation (W = Q×V) lets learners practice with their own inputs. The knowledge checks test calculation. The open response requires multi-part reasoning. The transfer scenario tests application to a new case.

**Gap:** Q4 doesn't fully test the "prove" objective. A stronger question would require justification.

### 9.3 Is the lesson complete?

**Yes.** The lesson covers all 4 objectives, has all required block types, and follows the 6-experience journey pattern. The only missing elements are practical (deferred) and simulation (deferred), both appropriate for a conceptual lesson.

---

## 10. Comparison with EF-L1

| Criterion | EF-L1 (reference) | EF-L2 (revised) | Assessment |
|---|---|---|---|
| Journey experiences | 6 | 6 | ✓ Same structure |
| Block count | 18 | 14 | ✓ Fewer blocks but appropriate for a simpler concept |
| Has diagram | Yes (circuit) | Yes (voltage-potential-difference) | ✓ New diagram kind |
| Has guided calculation | Yes (I=Q/t) | Yes (W=Q×V) | ✓ |
| Has data table | Yes (5 rows) | Yes (5 rows) | ✓ |
| Has practical | Yes (7 steps) | No (deferred) | ⚠️ Acceptable for conceptual lesson |
| Has scenario/transfer | Yes | Yes | ✓ |
| Has misconceptions | Yes (3) | Yes (3) | ✓ |
| Questions have secondTier | Yes (4/4) | Yes (4/4) | ✓ |
| Questions have cognitiveLevel | Yes (4/4) | Yes (4/4) | ✓ |
| Worked example has unit check | Yes | Yes (added) | ✓ |
| Worked example has plausibility check | Yes | Yes (corrected) | ✓ |
| Factual errors | 0 | 0 (1 corrected) | ✓ |
| VIQS warnings | 0 | 0 | ✓ |

**Assessment:** EF-L2 is a strong second reference lesson. It follows the EF-L1 pattern, corrects the identified factual error, adds the missing elements (diagram, guided calculation, table, scenario, reasoning prompts, cognitive levels), and maintains technical accuracy. The only significant gap is Q4's assessment validity (tests understanding when objective requires proof).

---

## 11. Recommendations for final approval

1. **Revise Q4** to require analysis or judgement (e.g., "Evaluate the claim 'voltage flows around the circuit' and explain the error")
2. **Add page-level citations** to verification notes (e.g., "V = W/Q verified against Boylestad Ch. 2, section 2.1, p. 47")
3. **Consider adding a practical measurement activity** in a future version (measure voltage across a battery with and without a load)
4. **Consider adding a diagram for EMF vs. terminal voltage** in a future version (battery with and without load)

**Recommendation:** EF-L2 is ready for founder approval with the Q4 revision (recommendation 1) as a required change and recommendations 2-4 as optional improvements.

---

**No other lessons have been modified. EF-L1 remains frozen.**