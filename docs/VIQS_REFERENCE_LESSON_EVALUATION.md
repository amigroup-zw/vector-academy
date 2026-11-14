# VIQS Reference Lesson Evaluation

**Date:** 2026-11-14
**Scope:** Cross-lesson evaluation of the four Vector reference lessons under VIQS v1.2
**Lessons evaluated:** EF-L1, EF-L2, EF-L14, EF-L19
**Constraint:** No lesson content modified. Evaluation only.

---

## 1. Individual lesson evaluation

### 1.1 EF-L1 — "Charge, Current and the Closed Circuit" (frozen reference)

**Status:** Frozen reference lesson. Approved 2026-11-14.

| Criterion | Rating | Evidence |
|---|---|---|
| Technical correctness | Strong | All equations (I = Q/t, Q = I×t), units (A, C, s), numerical examples (210 C, 1.31×10²¹ electrons) verified against Boylestad Ch. 2. Charge conservation explicitly stated. |
| Conceptual clarity | Strong | Voltage introduced as energy per charge before formula. Conventional current vs. electron flow distinguished. "Voltage flows" misconception directly corrected. |
| Instructional sequencing | Strong | 6-experience journey: hook → concept → derivation → practice → assessment → transfer. Each builds on the previous. |
| Mathematical completeness | Strong | Equation block with symbols, units, assumptions, steps. Worked example with given, method, result, unit check, plausibility, assumptions, limitations. Guided calculation with recompute. |
| Worked-example quality | Strong | 4 method steps, 2 assumptions, 1 limitation. Intermediate steps visible. Unit check present. Plausibility check present. |
| Diagram accuracy | Strong | ohms-law-circuit SVG: correct current direction (left at bottom), polarity markings (+/−), ammeter in series, open/closed circuit comparison. |
| Assessment validity | Strong | 4 questions: application (Q1), recall (Q2), understanding (Q3), understanding (Q4). Q4 revised to analysis level. SecondTier on all 4. Open response with 4 criteria. |
| Cognitive-level alignment | Partially | No cognitiveLevel metadata (developed before the field existed). Manual classification: application, recall, understanding, analysis. |
| Feedback and misconception handling | Strong | 3 misconceptions with corrections. Progressive hints (3 per question). Misconception feedback for wrong answers. |
| Source traceability | Strong | Boylestad Ch. 2, sections 2.1–2.6. SHA-256 hashes. Verification notes. |
| Practical relevance | Strong | 7-step physical investigation with predictions, safety, evidence, acceptance criteria. |
| Transfer of knowledge | Strong | Scenario: different symptom, same principles. Open response requires multi-part reasoning. |

**VIQS warnings:** 0 (meets all automated criteria)

**Strengths:** EF-L1 is the gold standard. It demonstrates every VIQS principle: problem-first, first-principles teaching, prediction before revelation, reasoning requirements, safety, source traceability, and a complete journey. The diagram shows both open and closed circuits. The practical investigation distinguishes prediction from measurement.

**Weaknesses:** No cognitiveLevel metadata (field didn't exist when authored). No page-level detail in references (added in later lessons but not backported to EF-L1). No instructionalApproach field set. The scenario (tungsten filament dims then brightens) lacks a brief explanation of the temperature coefficient effect.

### 1.2 EF-L2 — "Voltage, Potential Difference and Energy"

**Status:** Developed under VIQS v1.2. Approved with Q4 revision.

| Criterion | Rating | Evidence |
|---|---|---|
| Technical correctness | Strong | All equations (V = W/Q, W = Q×V), units (V, J, C), numerical examples (2520 J, 45 J, 60 C, 6.24×10¹⁸) verified. Factual error corrected (2 minutes → 7 minutes). |
| Conceptual clarity | Strong | Voltage as energy per charge. "Voltage flows" misconception directly corrected. EMF distinguished from terminal voltage. |
| Instructional sequencing | Strong | 6-experience journey: hook → concept → derivation → practice → assessment → transfer. |
| Mathematical completeness | Strong | Equation with symbols, units, assumptions, steps. Worked example with 6 method steps, unit check, plausibility, assumptions, limitations. Guided calculation with recompute. |
| Worked-example quality | Strong | Given, method (6 steps), result, unit check, assumptions (3), limitations (2). Intermediate steps visible. |
| Diagram accuracy | Strong | voltage-potential-difference SVG: two points at different potential, charge movement, energy transfer, voltage as difference, conventional current direction. |
| Assessment validity | Strong (with one gap) | 4 questions: application (Q1), recall (Q2), understanding (Q3), analysis (Q4, revised). SecondTier on all 4. Open response with 4 criteria. Q4 revised to require analysis. |
| Cognitive-level alignment | Strong | Q1: application, Q2: recall, Q3: understanding, Q4: analysis. At least one at application+. |
| Feedback and misconception handling | Strong | 3 misconceptions with corrections. Progressive hints (3 per question). Misconception feedback for wrong answers. |
| Source traceability | Strong | Boylestad Ch. 2, sections 2.1–2.6. SHA-256 hashes. Verification notes with page-level detail. |
| Practical relevance | Partial | No practical block. For a conceptual lesson, this is acceptable. Measurement activity deferred. |
| Transfer of knowledge | Strong | Scenario: battery shows 12 V but lamp is dark. Open response requires 4-part reasoning. |

**VIQS warnings:** 0 (meets all automated criteria)

**Strengths:** EF-L2 is a strong second reference lesson. It follows the EF-L1 pattern, corrects the identified factual error, adds the missing elements (diagram, guided calculation, table, scenario, reasoning prompts, cognitive levels), and maintains technical accuracy. The new diagram kind (voltage-potential-difference) is pedagogically effective.

**Weaknesses:** Q4 tests analysis but could be stronger (the objective requires "prove"). No practical investigation (acceptable for conceptual lesson). No diagram for EMF vs. terminal voltage (candidate for future improvement).

### 1.3 EF-L14 — "Superposition"

**Status:** Developed under VIQS v1.2. Approved with Q3 revision.

| Criterion | Rating | Evidence |
|---|---|---|
| Technical correctness | Strong | Superposition principle, de-activation rules, power limitation all verified. Worked example verified by nodal analysis (1.2 A). |
| Conceptual clarity | Strong | Superposition introduced as consequence of linearity (homogeneity, additivity). Physical reasoning before procedural rules. |
| Instructional sequencing | Strong | 6-experience journey: hook → concept → derivation → practice → assessment → transfer. |
| Mathematical completeness | Strong | Equation block with symbols, units, assumptions, steps. 17-step worked example with all intermediate calculations. Guided calculation with recompute. |
| Worked-example quality | Strong | 17 method steps, all intermediate results shown, unit check, plausibility, assumptions (3), limitations (3). |
| Diagram accuracy | Strong | superposition-network SVG: 3 panels (original, V2 deactivated, V1 deactivated) with polarity, current arrows, nodal verification. |
| Assessment validity | Strong (with one gap) | 4 questions: recall (Q1), recall (Q2), analysis (Q3, revised), application (Q4). SecondTier on all 4. Open response with 3 criteria. Q3 revised to require analysis. |
| Cognitive-level alignment | Strong | Q1: recall, Q2: recall, Q3: analysis (revised), Q4: application. At least one at application+. |
| Feedback and misconception handling | Strong | 4 misconceptions with corrections. Progressive hints (3 per question). Misconception feedback for wrong answers. |
| Source traceability | Strong | Boylestad Ch. 9, sections 9.1–9.4. SHA-256 hashes. Verification notes with independent nodal check. |
| Practical relevance | N/A | No practical block. Appropriate for theorem lesson. |
| Transfer of knowledge | Strong | Scenario: new network with superposition task. Open response requires 3-part reasoning. |

**VIQS warnings:** 0 (meets all automated criteria)

**Strengths:** EF-L14 is a strong third reference lesson. It follows the EF-L1/EF-L2 pattern, adds a new diagram kind (superposition-network), includes independent verification (nodal analysis cross-check), and maintains technical accuracy. The 17-step worked example shows every intermediate calculation. The power limitation is demonstrated algebraically.

**Weaknesses:** Q3 assessment validity improved (revised to analysis) but could be further strengthened. No practical activity (appropriate for theorem lesson). No simulation (deferred). Compressed parallel resistance calculation could be more explicit. Reference "Electronics L2" lacks page-level detail (internal document).

### 1.4 EF-L19 — "Safe Isolation and Electrical Safety Principles"

**Status:** Developed under VIQS v1.2 with Zimbabwe jurisdictional alignment.

| Criterion | Rating | Evidence |
|---|---|---|
| Technical correctness | Strong | Safe-isolation sequence (identify, isolate, secure, verify, work, restore) verified against S.I. 177 of 2018. Prove-test-prove method verified. |
| Conceptual clarity | Strong | Hazard understanding (shock, burns, stored energy, multiple supplies) before sequence. "Switching off is not proof of dead" as fundamental principle. |
| Instructional sequencing | Strong | 6-experience journey: hook → concept → derivation → practice → assessment → transfer. |
| Mathematical completeness | N/A | No formulae taught (procedural lesson). |
| Worked-example quality | N/A | No worked example (procedural lesson). |
| Diagram accuracy | Strong | safe-isolation-sequence SVG: 6-step flowchart with left/right side notes, verification highlighted. |
| Assessment validity | Strong (with one gap) | 4 questions: analysis (Q1, Q2), application (Q3), engineering judgement (Q4). SecondTier on all 4. Open response with 5 criteria. Q3 revised to require stating conditions. |
| Cognitive-level alignment | Strong | Q1: analysis, Q2: analysis, Q3: application (revised), Q4: engineering judgement. At least one at application+. |
| Feedback and misconception handling | Strong | 5 misconceptions with corrections. Progressive hints (3 per question). Misconception feedback for wrong answers. |
| Source traceability | Strong | 11 references: IEC 61010-1, IEC 60364, Electricity Act [Chapter 13:19], S.I. 177 of 2018, S.I. 121 of 2026, ZWS 400, ZESA Safety Rules 1998, Grid Code 2017, NSSA, VECTOR safety matrix, VECTOR curriculum blueprint. |
| Practical relevance | Strong | 7-step simulated investigation with predictions, safety, evidence, acceptance criteria. |
| Transfer of knowledge | Strong | Scenario: multi-source isolation challenge with 4 tasks. |

**VIQS warnings:** 0 (meets all automated criteria)

**Strengths:** EF-L19 is a strong fourth reference lesson. It follows the EF-L1/EF-L2/EF-L14 pattern, adds a new diagram kind (safe-isolation-sequence), includes a practical investigation with predictions and safety, and maintains technical accuracy. The Zimbabwe jurisdictional alignment adds real regulatory depth. The 5 misconceptions are well-chosen and technically accurate.

**Weaknesses:** No worked example (appropriate for procedural lesson). No external standard for core safe-isolation principles (IEC 60364 added but no clause numbers). Some safety instructions remain generic. Q3 assessment validity improved (revised to application) but could be further strengthened. Practical is simulated, not interactive.

---

## 2. Cross-lesson progression analysis

### 2.1 Concept dependency chain

```
EF-L1: Charge, Current, Closed Circuit
  ↓ (prerequisite for EF-L2)
EF-L2: Voltage, Potential Difference, Energy
  ↓ (prerequisite for EF-L3: Resistance)
EF-L3: Resistance, Resistivity, Real Components
  ↓ (prerequisite for EF-L4: Ohm's Law)
EF-L4: Ohm's Law and Conductance
  ↓ (prerequisite for EF-L5: Power)
EF-L5: Power, Energy and Heating
  ↓ (prerequisite for EF-L6: Series Circuits)
...
EF-L10: Kirchhoff's Current Law
EF-L11: Kirchhoff's Voltage Law
  ↓ (prerequisite for EF-L12, EF-L13, EF-L14)
EF-L12: Nodal Analysis
EF-L13: Mesh Analysis
EF-L14: Superposition ← (prerequisite: ef-l10, ef-l11)
...
EF-L17: Voltage and Current Measurement
EF-L18: Resistance, Continuity, Multimeter
  ↓ (prerequisite for EF-L19)
EF-L19: Safe Isolation ← (prerequisite: ef-l17, ef-l18)
```

### 2.2 Does EF-L1 establish concepts needed by EF-L2?

**Yes.** EF-L1 establishes charge (Q), current (I), and the closed-circuit requirement. EF-L2 builds on these by introducing voltage (V = W/Q) as energy per charge, and uses the charge/current model to explain why voltage can exist without current. The worked example in EF-L2 references the charge calculation from EF-L1 (210 C). The cross-reference is explicit: "210 C (from ef-l1 example)."

### 2.3 Does EF-L2 adequately prepare learners for EF-L14?

**Partially.** EF-L2 teaches voltage and energy. EF-L14 (superposition) requires understanding of voltage, current, resistance, and Ohm's law. EF-L2 covers voltage but not resistance or Ohm's law (those are EF-L3 and EF-L4). The prerequisite chain is: EF-L14 requires EF-L10 (KCL) and EF-L11 (KVL), which require EF-L6-EF-L9 (series/parallel), which require EF-L1-EF-L5 (fundamentals). So EF-L2 is an indirect prerequisite, not a direct one.

**Gap:** There is no explicit knowledge bridge between EF-L2 (voltage) and EF-L14 (superposition). The learner must traverse 8 intermediate lessons. The course structure implies the connection but doesn't make it explicit.

### 2.4 Does EF-L19 appropriately apply foundational electrical concepts?

**Yes.** EF-L19 applies concepts from EF-L1 (current requires a closed loop), EF-L2 (voltage can exist without current), EF-L17 (voltage measurement), and EF-L18 (multimeter use). The lesson correctly states that "voltage can exist across an open circuit with no current" — a direct application of EF-L2's concept. The prove-test-prove method uses the multimeter skills from EF-L18.

### 2.5 Are prerequisites explicit and justified?

**Yes.** All four lessons have explicit prerequisites:
- EF-L1: "Scientific notation and SI prefixes (refreshed in this lesson)"
- EF-L2: "ef-l1 (charge and current)"
- EF-L14: "ef-l10, ef-l11" (KCL, KVL)
- EF-L19: "ef-l17, ef-l18" (measurement, multimeter)

The prerequisites are justified by the knowledge dependencies. EF-L14 requires KCL and KVL (which require series/parallel, which require fundamentals). EF-L19 requires measurement skills (which require voltage/current understanding).

### 2.6 Are important concepts repeated constructively?

**Yes, with one exception.**
- **Charge conservation:** Introduced in EF-L1, reinforced in EF-L2 ("charge is conserved, so what enters a load also leaves it"), and applied in EF-L14 (current is the same at every point in a series path).
- **Voltage as energy per charge:** Introduced in EF-L2, used in EF-L14 (voltage as the driving force in a network).
- **Open circuit:** Introduced in EF-L1 ("no closed path means no current"), reinforced in EF-L2 ("voltage can exist with no current"), and applied in EF-L19 ("switching off is not proof of dead").
- **Conventional current vs. electron flow:** Introduced in EF-L1, reinforced in EF-L2, and referenced in EF-L14.

**Exception:** The concept of "voltage can exist without current" is explained in EF-L2's misconceptions block but not in the main explanation. EF-L19's explanation references this concept but doesn't explicitly link back to EF-L2. A cross-reference would strengthen the connection.

### 2.7 Are there missing knowledge bridges?

**One gap identified:** There is no explicit bridge between EF-L2 (voltage) and EF-L14 (superposition). The learner must traverse 8 intermediate lessons (EF-L3 through EF-L11) without a clear statement of how voltage concepts connect to network analysis. The course structure implies the connection but doesn't make it explicit.

**Recommendation:** Add a "knowledge bridge" note to EF-L14's prerequisites or explanation: "This lesson builds on the voltage and current concepts from Module 1 and the circuit analysis methods from Module 3."

---

## 3. VIQS v1.2 evaluation

### 3.1 Which requirements consistently improve learning?

| Requirement | Evidence of improvement | Assessment |
|---|---|---|
| Journey experiences (6-stage progression) | EF-L1, EF-L2, EF-L14, EF-L19 all use the same 6-experience structure. Learners move from hook → concept → derivation → practice → assessment → transfer. | **Consistently improves learning.** The structured progression is the single most impactful VIQS requirement. |
| Diagrams with correct technical details | EF-L1 (open/closed circuit), EF-L2 (voltage-potential-difference), EF-L14 (superposition-network), EF-L19 (safe-isolation-sequence) all have technically accurate diagrams. | **Consistently improves learning.** Visual explanations reduce cognitive load and prevent misconceptions. |
| Worked examples with intermediate steps | EF-L1 (4 steps), EF-L2 (6 steps), EF-L14 (17 steps) all show every intermediate calculation. | **Consistently improves learning.** Compressed calculations (as in original EF-L14) were identified as a weakness. |
| SecondTier reasoning prompts | All 4 lessons have secondTier on all questions. Prompts ask for justification, not recall. | **Consistently improves learning.** The "Why?" prompts reveal understanding. |
| Misconception correction | All 4 lessons have misconceptions with corrections. EF-L19 has 5 (most of any lesson). | **Consistently improves learning.** Naming and correcting errors directly is more effective than presenting only correct information. |
| Open-response questions | All 4 lessons have open responses with multi-part criteria. | **Consistently improves learning.** Capturing learner reasoning is essential for assessing understanding. |
| Guided calculations | EF-L1, EF-L2, EF-L14 have guided calculations with recompute. | **Consistently improves learning.** Interactive practice reinforces formula application. |
| Source traceability | All 4 lessons have references with page/section detail (added in revisions). | **Consistently improves learning.** Traceability builds trust and enables verification. |
| Practical investigations | EF-L1 and EF-L19 have practical blocks with predictions, safety, evidence. | **Consistently improves learning.** Distinguishing prediction from measurement develops scientific discipline. |

### 3.2 Which requirements are unnecessarily prescriptive?

| Requirement | Assessment | Recommendation |
|---|---|---|
| "Summary must have at least 2 points" | Reasonable. All 4 lessons have 4+ points. | Keep. |
| "Explanation must have at least 1 paragraph" | Reasonable. All 4 lessons have 3+ paragraphs. | Keep. |
| "estimatedMinutes between 5 and 180" | Reasonable. All 4 lessons are 50-55 minutes. | Keep. |
| "Every question must have hints (≥1)" | Reasonable. All questions have 3 hints. | Keep. |
| "Every question must have misconceptions (≥1)" | Reasonable. All questions have 3 misconceptions. | Keep. |
| "At least one question at application level+" | Reasonable. All 4 lessons have at least one application-level question. | Keep. |
| "At least one secondTier per lesson" | Reasonable. All 4 lessons have secondTier on all questions. | Keep. |
| "Every equation must have a unit" | Reasonable. All equations have units. | Keep. |
| "Every worked example must have assumptions" | Reasonable. All worked examples have assumptions. | Keep. |
| "Every practical must have safety instructions" | Reasonable. All practicals have safety. | Keep. |

**Conclusion:** No VIQS requirement is unnecessarily prescriptive for these four lessons. All thresholds are met comfortably. The refinements in v1.1 and v1.2 (relaxed thresholds, conditional requirements) have addressed the prescriptiveness concerns from the validation trial.

### 3.3 Which quality dimensions cannot be automated?

| Quality dimension | Can it be automated? | How it's currently handled |
|---|---|---|
| Technical accuracy of claims | No | Human technical review |
| Quality of explanations | No | Human instructional review |
| Appropriateness of diagrams | No | Human visual review |
| Effectiveness of practical activities | No | Human domain review |
| Depth of assessment questions | No | Human cognitive review |
| Overall instructional effectiveness | No | Human instructional review |
| Factual errors in plausibility checks | No | Human technical review |
| Compressed calculations | No | Human technical review |
| Generic safety instructions | No | Human safety review |
| Cognitive level accuracy | Partially | Human classification + validator presence check |

**Conclusion:** The four acceptance gates (structural validation, automated quality checks, human technical review, human instructional review) correctly separate what automation can and cannot do. The VIQS document explicitly states this separation.

### 3.4 Is cognitiveLevel metadata meaningful in actual assessments?

**Yes, with caveats.**

The cognitive-level classification reveals assessment validity issues that were invisible before:
- EF-L14 Q3 tests recall when the objective requires proof (analysis) — the classification (recall vs. prove) makes this gap visible
- EF-L19 Q1-Q3 test recall when objectives require understanding, doing, and proving — the classification reveals the gap

However:
- The classification is done manually and requires human judgement
- The validator only checks for presence and distribution, not accuracy
- Wording alone is insufficient — "What is the SI unit of current?" is recall, but "A current of 2.0 A flows for 30 s. What charge has passed?" is application, even though both are short questions

**Conclusion:** Cognitive-level metadata is meaningful and valuable, but requires human classification and review. The validator's role is to check that at least one question is at application level or above.

### 3.5 Does instructionalApproach provide useful information?

**Yes, with caveats.**

The field is set on EF-L2 (conceptual), EF-L14 (analytical), and EF-L19 (procedural). It is not set on EF-L1 (developed before the field existed). The field:
- Helps authors choose appropriate block types (conceptual → diagram + equation; procedural → practical + safety; analytical → worked example + guided calculation)
- Helps reviewers evaluate whether the lesson's structure matches its stated approach
- Is not yet used by the validator (no approach-specific checks)

**Conclusion:** The field is useful for authoring and reviewing but not yet for automated validation. It should be required when VIQS is applied to a lesson.

### 3.6 Is source traceability sufficient?

**Partially.**

- EF-L1: Boylestad Ch. 2, sections 2.1–2.6 (Level 3: traceable to chapter/section). No Level 4 (claim verified with specific page). Verification notes state "Numerical examples recomputed independently" but don't cite specific pages.
- EF-L2: Boylestad Ch. 2, sections 2.1–2.6 (Level 3). Verification notes now include page-level detail (added in revision).
- EF-L14: Boylestad Ch. 9, sections 9.1–9.4 (Level 3). Verification notes include independent nodal analysis check.
- EF-L19: IEC 61010-1, IEC 60364, Electricity Act, S.I. 177 of 2018, S.I. 121 of 2026, ZWS 400, ZESA Safety Rules, Grid Code 2017, NSSA (Level 3). Verification notes include specific regulatory references.

**Conclusion:** Source traceability is good (Level 3) for all four lessons. Level 4 (claim verified with specific page/table/figure) is partially achieved (verification notes describe what was checked but not always where). The VIQS v1.2 traceability hierarchy (4 levels) is a useful framework.

### 3.7 Are the four acceptance gates operationally useful?

**Yes.**

The four gates (structural validation, automated quality checks, human technical review, human instructional review) are clearly defined and operationally useful. They correctly separate what automation can do (structure, presence, metadata) from what requires human judgement (accuracy, clarity, effectiveness).

The gates are currently documented but not enforced by the platform. A lesson can pass the content gate (structural validation + automated quality checks) without human review. The `review.status` field tracks whether a lesson has been reviewed, but there's no enforcement that all four gates are passed before publication.

**Conclusion:** The four gates are operationally useful as a framework. They should be enforced in the publication workflow (a lesson should not be published unless all four gates are passed).

---

## 4. Safety-specific evaluation (EF-L19)

### 4.1 Instructional approval

EF-L19 teaches the principles of safe isolation. It does not authorise or qualify the learner to perform live electrical work. The lesson explicitly states: "The course teaches principles only and never authorises live work."

**Assessment:** The lesson is instructionally sound. It teaches the correct sequence, explains the rationale for each step, addresses misconceptions, and requires reasoning through assessments. The jurisdictional caveat is prominent and repeated.

### 4.2 Technical safety review

The safe-isolation sequence (identify, isolate, secure, verify, work, restore) is technically correct. The prove-test-prove method is correctly described. The safety instructions are specific to the activity (12 V DC, current-limited, ammeter placement warning).

**Assessment:** Technically sound. The safety instructions are specific and appropriate for a 12 V DC simulation. The real-world application (mains voltage isolation) is clearly distinguished from the simulation.

### 4.3 Regulatory verification

EF-L19 references 11 sources, including 8 Zimbabwe regulatory documents:
- Electricity Act [Chapter 13:19]
- S.I. 177 of 2018 (Electricity Public Safety Regulations)
- S.I. 121 of 2026 (Amendment)
- ZWS 400 (SAZ Wiring Rules)
- ZESA Electrical Safety Rules, 1998
- Electricity (Grid Code) Regulations, 2017
- NSSA workplace safety requirements
- IEC 60364 (external standard)

**Outstanding regulatory uncertainties:**
1. ZWS 400 edition: S.I. 177 of 2018 references ZWS 400:2006, but SAZ has published a 2024/2025 edition. The relationship between the statutory reference and the current edition requires verification with SAZ.
2. IEC 60364 clause numbers: The reference provides general orientation but no specific clause numbers.
3. NSSA requirements: Referenced but specific provisions not cited.

**Assessment:** The regulatory framework is well-researched and documented. The outstanding uncertainties are explicitly flagged, not concealed. The lesson correctly distinguishes between premises isolation (S.I. 177 of 2018, ZWS 400) and transmission/distribution isolation (Grid Code 2017, ZESA Safety Rules 1998).

### 4.4 Publication readiness

EF-L19 is not ready for publication as a standalone safety qualification. It is ready as an **educational resource** that teaches safety principles. The lesson explicitly states that it does not authorise live work and that employer procedures prevail.

**Assessment:** Ready for publication as an educational resource. Not ready as a safety qualification (which would require supervised practice and local authorisation).

---

## 5. Outstanding risks

| Risk | Severity | Mitigation |
|---|---|---|
| Only 4 of 23 Electrical Fundamentals lessons are reference-quality | Medium | Scale using VIQS after approval |
| 105 lessons remain as block documents without journeys | Medium | Incremental migration, not bulk |
| No diagrams in 103 of 109 lessons | Medium | Add diagrams during remediation |
| No practical blocks in 56 of 109 lessons | Medium | Add practicals where appropriate |
| CognitiveLevel not populated on any lesson | Low | Add during remediation |
| instructionalApproach not populated on most lessons | Low | Add during remediation |
| External standard references missing for core safety principles | Low | Add IEC 60364 clause numbers |
| ZWS 400 edition uncertainty | Low | Verify with SAZ |
| EF-L1 has no cognitiveLevel metadata | Low | Field didn't exist when authored; add during re-review |
| EF-L1 has no instructionalApproach | Low | Field didn't exist when authored; add during re-review |
| EF-L1 references lack page-level detail | Low | Add during re-review |
| No automated enforcement of four acceptance gates | Medium | Implement in publication workflow |
| Validator cannot detect factual errors | High | Requires human technical review |
| Validator cannot detect compressed calculations | Medium | Requires human technical review |
| Validator cannot detect generic safety instructions | Medium | Requires human safety review |

---

## 6. Go/no-go recommendation

### Go: Complete-course development is recommended, with conditions.

The four reference lessons (EF-L1, EF-L2, EF-L14, EF-L19) demonstrate that:

1. **The VIQS standard works.** It produces consistently high-quality lessons when applied with human judgement. The four lessons follow the same structure (6-experience journey), use the same block types, and maintain the same quality bar.

2. **The platform supports the standard.** The content schema, rendering engine, validation pipeline, and authoring tools all support the VIQS requirements. Two new diagram kinds were added without breaking existing infrastructure.

3. **The quality is verifiable.** Technical reviews, instructional reviews, and automated validation all confirm that the lessons meet the standard. The four acceptance gates (structural, automated quality, human technical, human instructional) are operationally useful.

4. **The lessons are technically accurate.** All equations, calculations, safety instructions, and source references have been verified. One factual error was found and corrected (EF-L2: "two minutes" → "seven minutes").

### Conditions

1. **Resolve the Q4 assessment validity issue** in EF-L2 (understanding vs. prove). The question should be revised to require analysis.

2. **Resolve the Q3 assessment validity issue** in EF-L14 (recall vs. prove). The question should be revised to require explanation.

3. **Resolve the Q3 assessment validity issue** in EF-L19 (recall vs. do). The question should be revised to require stating conditions.

4. **Add cognitiveLevel metadata** to EF-L1's questions (the field didn't exist when EF-L1 was authored).

5. **Add instructionalApproach** to EF-L1 (the field didn't exist when EF-L1 was authored).

6. **Verify the ZWS 400 edition** with SAZ before EF-L19 is published.

7. **Implement the four acceptance gates** in the publication workflow (a lesson should not be published unless all four gates are passed).

8. **Add page-level citations** to EF-L1's verification notes.

### Recommendation

**Proceed with complete-course development** using the four reference lessons as the standard. Apply VIQS v1.2 to the remaining 19 lessons in Electrical Fundamentals, one at a time, with founder review after each batch of 3-5 lessons.

The four reference lessons demonstrate that Vector can produce genuinely outstanding engineering learning experiences. The standard is sound, the platform supports it, and the quality is verifiable. The remaining work is to scale the standard to the rest of the course, one lesson at a time, with the same level of care and review.

**No bulk transformation is authorised. Each lesson must be developed individually, reviewed independently, and approved by the founder before proceeding.**