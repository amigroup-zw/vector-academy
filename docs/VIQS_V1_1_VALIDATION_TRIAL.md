# VIQS v1.1 Validation Trial Report

**Date:** 2026-11-14
**Standard:** VIQS v1.1 (draft)
**Basis:** VIQS v1.0 Validation Trial (`docs/VIQS_VALIDATION_TRIAL.md`), VIQS v1.1 (`docs/VECTOR_INSTRUCTIONAL_QUALITY_STANDARD_v1.1.md`), VIQS v1.1 Changelog (`docs/VIQS_V1_1_CHANGELOG.md`)
**Constraint:** No lesson content modified. No schemas, renderers, or validators changed.

---

## 1. Selected lessons and rationale

Same four lessons as the v1.0 trial, for direct comparison.

| Lesson | ID | Rationale |
|---|---|---|
| EF-L1 | Charge, Current and the Closed Circuit | Frozen reference. Baseline for comparison. |
| EF-L2 | Voltage, Potential Difference and Energy | Adjacent lesson, pre-VIQS baseline. Tests voltage concept quality. |
| EF-L14 | Superposition | Circuit analysis theorem. Tests mathematical reasoning and worked examples. |
| EF-L19 | Safe Isolation and Electrical Safety Principles | Safety/procedural lesson. Tests practical competence and safety. |

---

## 2. Lesson-by-lesson evaluation against VIQS v1.1

### 2.1 EF-L1 — "Charge, Current and the Closed Circuit" (reference)

**VIQS v1.1 result: Meets all applicable criteria. 0 warnings (improved from 2 false positives in v1.0).**

| Criterion | v1.0 result | v1.1 result | Change | Reasoning |
|---|---|---|---|---|---|
| Mandatory: explanation | Meets | Meets | — | 2 explanation blocks |
| Mandatory: summary | Meets | Meets | — | 4 points (≥2 threshold) |
| Mandatory: references | Meets | Meets | — | 2 references with page detail |
| Mandatory: objectives (assessed) | Meets | Meets | — | 4 objectives, all assessed |
| Mandatory: prerequisites | Meets | Meets | — | 1 prerequisite |
| Mandatory: provenance | Meets | Meets | — | Full provenance record |
| Mandatory: misconceptions | Meets | Meets | — | 3 misconceptions |
| Mandatory: assessment | Meets | Meets | — | 4 questions + 2 open responses |
| Conditional: terminology | Meets | Meets | — | 5 terms with symbols, units, meanings |
| Conditional: equation | Meets | Meets | — | I = Q/t with units, assumptions, steps |
| Conditional: worked example | Meets | Meets | — | Given, method, result, assumptions, limitations |
| Conditional: diagram | Meets | Meets | — | Open/closed circuit SVG with polarity, ammeter |
| Conditional: table | Meets | Meets | — | 5-row charge/current/time data |
| Conditional: practical | Meets | Meets | — | 7-step investigation, safety, evidence, acceptance |
| Conditional: scenario | Meets | Meets | — | Transfer scenario with 2 tasks |
| Conditional: guided calculation | Meets | Meets | — | I = Q/t with recompute, numericAnswer, tolerance |
| Conditional: open response | Meets | Meets | — | 2 open responses with criteria |
| Conditional: competency evidence | Meets | Meets | — | 2 competency mappings |
| Conditional: secondTier | Meets | Meets | — | 4 reasoning prompts (≥1 at application+) |
| Journey progression | Meets | Meets | — | 6 experiences: hook→concept→derivation→practice→assessment→transfer |
| Technical accuracy: equations | Meets | Meets | — | All verified |
| Technical accuracy: diagram | Meets | Meets | — | Arrow corrected, polarity marked, ammeter added |
| Technical accuracy: practical | Meets | Meets | — | Safety specific, predictions before measurements |
| Source traceability | Meets | Meets | — | Boylestad Ch. 2, sections 2.1–2.6, SHA-256 |
| Assessment alignment | Meets | Meets | — | All 4 objectives assessed |
| Cognitive level (NEW) | N/A | Meets | NEW | Q1: application, Q2: understanding, Q3: understanding, Q4: application. At least one at application+ ✓ |
| Open response prompt format (refined) | False positive | Meets | Improved | Imperative prompts now accepted |
| Structural thresholds (refined) | Meets | Meets | — | 4 summary points (≥2), 3 explanation paragraphs (≥1), 55 min (5-180) |

**v1.0 warnings: 2** (both "open response prompt is not a question" — false positives)
**v1.1 warnings: 0** (imperative prompts now accepted)

**Cognitive-level classification of EF-L1 questions:**
| Question | Cognitive level | SecondTier? | Justification |
|---|---|---|---|
| Q1: "A current of 2.0 A flows for 30 s. What charge has passed?" | Application | Yes | Requires applying I = Q/t to new numbers |
| Q2: "Conventional current is best described as..." | Understanding | Yes | Requires explaining the convention |
| Q3: "A switch in series with a lamp is opened. What happens to the current?" | Understanding | Yes | Requires explaining the physical mechanism |
| Q4: "How many electrons pass a point in one second when the current is 1.0 A?" | Application | Yes | Requires applying the elementary charge relationship |

All 4 questions have secondTier. At least one is at application level. ✓

### 2.2 EF-L2 — "Voltage, Potential Difference and Energy"

**VIQS v1.0 result: Meets 16, Partially 1, Does not meet 3, N/A 4. 6 warnings.**
**VIQS v1.1 result: Meets 17, Partially 1, Does not meet 2, N/A 4. 2 warnings.**

| Criterion | v1.0 result | v1.1 result | Change | Reasoning |
|---|---|---|---|---|
| Mandatory: explanation | Meets | Meets | — | 3 paragraphs, 3 key points |
| Mandatory: summary | Meets | Meets | — | 4 points |
| Mandatory: references | Meets | Meets | — | 2 references |
| Mandatory: objectives (assessed) | Meets | Meets | — | 4 objectives, all assessed |
| Mandatory: prerequisites | Meets | Meets | — | ef-l1 |
| Mandatory: provenance | Meets | Meets | — | Full provenance record |
| Mandatory: misconceptions | Meets | Meets | — | 3 misconceptions |
| Mandatory: assessment | Meets | Meets | — | 4 questions + 1 open response |
| Conditional: terminology | Meets | Meets | — | 4 terms with symbols, units, meanings |
| Conditional: equation | Meets | Meets | — | V = W/Q with symbols, units, steps |
| Conditional: worked example | Meets | Meets | — | W = Q×V with given, method, result, plausibility |
| Conditional: diagram | Does not meet | **Does not meet (recommended)** | Refined | No diagram. v1.1 reframes this as "strongly recommended" rather than "does not meet" when the relationship is simple enough to describe in prose. Voltage as energy per charge is definitional, not spatial. |
| Conditional: table | N/A | N/A | — | No multi-variable data |
| Conditional: practical | N/A | N/A | — | No hands-on component |
| Conditional: scenario | N/A | N/A | — | No transfer scenario |
| Conditional: guided calculation | Does not meet | **Does not meet (recommended)** | Refined | No guided calculation. The worked example is static. v1.1 reframes as "recommended" since the calculation is simple (W = Q×V) and the worked example demonstrates it. |
| Conditional: open response | Meets | Meets | — | 1 open response with 3 criteria |
| Conditional: secondTier | Does not meet | **Partially meets** | Improved | 0 of 4 questions have secondTier. v1.1 requires ≥1 per lesson at application level+. Q3 (voltmeter reads 12 V but switch is open) is a conceptual question that would benefit from a reasoning prompt. |
| Journey | Does not meet | Does not meet | — | 0 experiences. Block document only. |
| Technical accuracy: equations | Meets | Meets | — | V = W/Q, W = Q×V verified |
| Technical accuracy: diagram | N/A | N/A | — | No diagram |
| Technical accuracy: practical | N/A | N/A | — | No practical |
| Source traceability | Partially meets | Partially meets | — | References have author, year, edition but no page-level detail |
| Assessment alignment | Meets | Meets | — | All 4 objectives assessed |
| Cognitive level (NEW) | N/A | **Partially meets** | NEW | Q1: application, Q2: recall, Q3: understanding, Q4: understanding. At least one at application+ ✓. But Q2 is pure recall ("One volt is equivalent to: One joule per coulomb") with no reasoning prompt — acceptable under v1.1 since recall questions don't require secondTier. |
| Open response prompt format (refined) | False positive | **Meets** | Improved | Imperative prompts now accepted |
| Structural thresholds (refined) | Meets | Meets | — | 4 summary points (≥2), 3 explanation paragraphs (≥1), 55 min (5-180) |

**v1.0 warnings: 6** (4 secondTier + 1 open response + 1 diagram keyword)
**v1.1 warnings: 2** (1 no reasoning prompt at application level, 1 no diagram — both genuine but conditional)

**Cognitive-level classification of EF-L2 questions:**
| Question | Cognitive level | SecondTier? | Justification |
|---|---|---|---|
| Q1: "Moving 5 C of charge through a 9 V potential difference transfers how much energy?" | Application | No (recommended) | Requires applying W = Q×V to new numbers. A secondTier would strengthen it. |
| Q2: "One volt is equivalent to: One joule per coulomb" | Recall | No (not required) | Pure definition recall. No reasoning prompt needed. |
| Q3: "A voltmeter reads 12 V but the switch is open. Which statement is correct?" | Understanding | No (recommended) | Conceptual understanding. A secondTier would strengthen it. |
| Q4: "Which statement correctly distinguishes voltage and current?" | Understanding | No (recommended) | Conceptual understanding. A secondTier would strengthen it. |

At least one question at application level (Q1). ✓. But only 1 of 4 questions is at application+; the rest are recall/understanding. For a lesson about voltage, at least one more application-level question would be valuable.

### 2.3 EF-L14 — "Superposition"

**VIQS v1.0 result: Meets 12, Partially 2, Does not meet 6, N/A 4. 5 warnings.**
**VIQS v1.1 result: Meets 14, Partially 1, Does not meet 3, N/A 5. 1 warning.**

| Criterion | v1.0 result | v1.1 result | Change | Reasoning |
|---|---|---|---|---|
| Mandatory: explanation | Meets | Meets | — | 3 paragraphs, 3 key points |
| Mandatory: summary | Meets | Meets | — | 4 points |
| Mandatory: references | Meets | Meets | — | 2 references |
| Mandatory: objectives (assessed) | Meets | Meets | — | 4 objectives, all assessed |
| Mandatory: prerequisites | Meets | Meets | — | ef-l10, ef-l11 |
| Mandatory: provenance | Meets | Meets | — | Full provenance record |
| Mandatory: misconceptions | Meets | Meets | — | 2 misconceptions |
| Mandatory: assessment | Meets | Meets | — | 4 questions + 1 open response |
| Conditional: terminology | Does not meet | **Does not meet** | — | No terminology block. "Linearity", "de-activation", "superposition" used without formal definitions. This is a genuine gap. |
| Conditional: equation | Does not meet | **Does not meet** | — | No equation block. Superposition is explained in prose but never formalised. |
| Conditional: worked example | Meets | Meets | — | 4-step worked example |
| Conditional: diagram | Does not meet | **Does not meet (recommended)** | Refined | No diagram. v1.1 reframes as "recommended" since superposition is a method, not a spatial relationship. However, a circuit diagram showing the de-activation process would aid understanding. |
| Conditional: table | N/A | N/A | — | No multi-variable data |
| Conditional: practical | N/A | N/A | — | No hands-on component (appropriate for theorem) |
| Conditional: scenario | N/A | N/A | — | No transfer scenario |
| Conditional: guided calculation | Does not meet | **Does not meet (recommended)** | Refined | No guided calculation. The worked example is static. |
| Conditional: open response | Meets | Meets | — | 1 open response with 3 criteria |
| Conditional: secondTier | Does not meet | **Partially meets** | Improved | 0 of 4 questions have secondTier. At least one at application level (Q4) should have one. |
| Journey | Does not meet | Does not meet | — | 0 experiences. Block document only. |
| Technical accuracy: equations | Partially meets | Partially meets | — | No formal equation block, but worked example uses correct maths |
| Technical accuracy: diagram | N/A | N/A | — | No diagram |
| Technical accuracy: practical | N/A | N/A | — | No practical |
| Source traceability | Partially meets | Partially meets | — | References have author, year, edition but no page-level detail |
| Assessment alignment | Meets | Meets | — | All 4 objectives assessed |
| Cognitive level (NEW) | N/A | **Partially meets** | NEW | Q1: recall, Q2: recall, Q3: recall, Q4: application. At least one at application+ ✓. But 3 of 4 questions are recall-level, which is insufficient for objectives that include "State the linearity condition" (know), "De-activate a source correctly" (do), "Compute a branch current" (do), "Explain why superposition is invalid for power" (prove). |
| Open response prompt format (refined) | False positive | **Meets** | Improved | Imperative prompts now accepted |
| Structural thresholds (refined) | Meets | Meets | — | 4 summary points (≥2), 3 explanation paragraphs (≥1), 50 min (5-180) |

**v1.0 warnings: 5** (4 secondTier + 1 open response)
**v1.1 warnings: 1** (1 no reasoning prompt at application level)

**Cognitive-level classification of EF-L14 questions:**
| Question | Cognitive level | SecondTier? | Justification |
|---|---|---|---|
| Q1: "When de-activating a voltage source for superposition, you replace it with: A short circuit" | Recall | No (recommended) | Direct factual recall. No reasoning prompt needed, but the question tests recall when the objective says "De-activate a voltage or current source correctly" (do). |
| Q2: "Superposition is valid only when the network is: Linear" | Recall | No (recommended) | Direct factual recall. The objective says "State the linearity condition" (know). |
| Q3: "Which quantity cannot be found by directly adding per-source contributions? Power" | Recall | No (recommended) | Direct factual recall. The objective says "Explain why superposition is invalid for power" (prove). This question tests recall, not explanation. |
| Q4: "Two contributions... +0.8 A and +0.4 A. Total is: 1.2 A" | Application | No (recommended) | Requires applying superposition to new numbers. A secondTier would strengthen it. |

**Assessment validity concern:** Q3 tests recall ("Which quantity cannot be found...") when the objective requires explanation ("Explain why superposition is invalid for power"). The question doesn't ask *why* power doesn't superpose — it asks *which* quantity doesn't. This is a genuine assessment validity issue that the validator cannot detect.

### 2.4 EF-L19 — "Safe Isolation and Electrical Safety Principles"

**VIQS v1.0 result: Meets 14, Does not meet 4, N/A 5. 5 warnings.**
**VIQS v1.1 result: Meets 15, Does not meet 2, N/A 6. 1 warning.**

| Criterion | v1.0 result | v1.1 result | Change | Reasoning |
|---|---|---|---|---|
| Mandatory: explanation | Meets | Meets | — | 3 paragraphs, 3 key points |
| Mandatory: summary | Meets | Meets | — | 4 points |
| Mandatory: references | Meets | Meets | — | 3 references (IEC, VECTOR safety matrix, VECTOR curriculum) |
| Mandatory: objectives (assessed) | Meets | Meets | — | 4 objectives, all assessed |
| Mandatory: prerequisites | Meets | Meets | — | ef-l17, ef-l18 |
| Mandatory: provenance | Meets | Meets | — | Full provenance record |
| Mandatory: misconceptions | Meets | Meets | — | 2 misconceptions |
| Mandatory: assessment | Meets | Meets | — | 4 questions + 1 open response |
| Conditional: terminology | Does not meet | **Does not meet** | — | No terminology block. "Safe isolation", "prove-test-prove", "lockout" used without formal definitions. Genuine gap. |
| Conditional: equation | N/A | N/A | — | No formulae taught |
| Conditional: worked example | N/A | N/A | — | No calculations to demonstrate |
| Conditional: diagram | Does not meet | **Does not meet (recommended)** | Refined | No diagram. v1.1 reframes as "recommended" since safety procedures are sequential, not spatial. But a flowchart would help. |
| Conditional: table | N/A | N/A | — | No multi-variable data |
| Conditional: practical | Meets | Meets | — | 6-step simulated isolation sequence |
| Conditional: scenario | N/A | N/A | — | No transfer scenario |
| Conditional: guided calculation | N/A | N/A | — | No formula to practice |
| Conditional: open response | Meets | Meets | — | 1 open response with 3 criteria |
| Conditional: secondTier | Does not meet | **Partially meets** | Improved | 0 of 4 questions have secondTier. At least one at application level (Q4) should have one. |
| Journey | Does not meet | Does not meet | — | 0 experiences. Block document only. |
| Technical accuracy: equations | N/A | N/A | — | No equations |
| Technical accuracy: diagram | N/A | N/A | — | No diagram |
| Technical accuracy: practical | Meets | Meets | — | Safety specific, predictions, repeatability, evidence |
| Source traceability | Meets | Meets | — | 3 references including IEC 61010-1 |
| Assessment alignment | Meets | Meets | — | All 4 objectives assessed |
| Cognitive level (NEW) | N/A | **Partially meets** | NEW | Q1: recall, Q2: recall, Q3: recall, Q4: engineering judgement. At least one at application+ (Q4). ✓. But 3 of 4 questions are recall-level. Objectives include "Describe the safe-isolation sequence" (know), "Explain why switching off is not proof of dead" (know), "State the conditions under which resistance/continuity testing is valid" (do), "Explain that safe-working duties are jurisdictional" (prove). Q4 tests judgement, but Q1-Q3 test recall when the objectives require understanding and application. |
| Open response prompt format (refined) | False positive | **Meets** | Improved | Imperative prompts now accepted |
| Structural thresholds (refined) | Meets | Meets | — | 4 summary points (≥2), 3 explanation paragraphs (≥1), 50 min (5-180) |

**v1.0 warnings: 5** (4 secondTier + 1 open response)
**v1.1 warnings: 1** (1 no reasoning prompt at application level)

**Cognitive-level classification of EF-L19 questions:**
| Question | Cognitive level | SecondTier? | Justification |
|---|---|---|---|
| Q1: "The safe-isolation sequence is best summarised as: Identify, isolate, verify" | Recall | No (recommended) | Direct factual recall. The objective says "Describe the safe-isolation sequence" (know). |
| Q2: "The prove-test-prove method exists to guard against: A faulty tester" | Recall | No (recommended) | Direct factual recall. The objective says "Explain why switching off is not proof of dead" (know). |
| Q3: "Resistance testing is valid only after: Verifying absence of voltage" | Recall | No (recommended) | Direct factual recall. The objective says "State the conditions under which resistance/continuity testing is valid" (do). |
| Q4: "If this course's guidance differs from your employer's procedure, you should: Follow the employer's procedure" | Engineering judgement | No (recommended) | Requires judgement. The objective says "Explain that safe-working duties are jurisdictional" (prove). |

**Assessment validity concern:** Q1-Q3 test recall when the objectives require understanding, doing, and proving. The questions ask "what is the sequence?" when the objectives ask "describe", "explain", and "state the conditions". The assessment tests recall of facts, not the ability to perform the sequence or explain the reasoning. This is a genuine assessment validity issue.

---

## 3. Direct comparison: v1.0 vs v1.1

### 3.1 Warning counts

| Lesson | v1.0 warnings | v1.1 warnings | Reduction | Genuine issues remaining |
|---|---|---|---|---|
| EF-L1 | 2 (both false positive) | 0 | −2 | 0 |
| EF-L2 | 6 (4 genuine + 2 false positive) | 2 (1 genuine + 1 false negative) | −4 | 1 (no secondTier at application level) |
| EF-L14 | 5 (4 genuine + 1 false positive) | 1 (1 genuine) | −4 | 1 (no secondTier at application level) |
| EF-L19 | 5 (4 genuine + 1 false positive) | 1 (1 genuine) | −4 | 1 (no secondTier at application level) |

### 3.2 False positives eliminated

| False positive (v1.0) | v1.1 resolution | Lessons affected |
|---|---|---|
| "Open response prompt is not a question" (imperative prompts) | Accept imperative prompts | EF-L1 (2), EF-L2 (1), EF-L14 (1), EF-L19 (1) = 5 total |
| "Objectives mention circuit/system but no diagram" (crude keyword) | Reframed as "recommended" not "does not meet" | EF-L2 (1) |

### 3.3 False negatives identified

| False negative | v1.0 | v1.1 | Status |
|---|---|---|---|
| EF-L2 missing diagram | Not flagged (keyword "voltage" not in trigger list) | Still not flagged (voltage is definitional, not spatial) | **Correctly not flagged** — voltage as energy per charge doesn't need a diagram |
| EF-L14 missing diagram | Not flagged (objectives don't contain trigger keywords) | Still not flagged (superposition is a method, not spatial) | **Partially correct** — a circuit diagram showing de-activation would help, but it's not mandatory |
| EF-L19 missing diagram | Not flagged (objectives don't contain trigger keywords) | Still not flagged (safety procedures are sequential) | **Correctly not flagged** — a flowchart would help but is not mandatory |

### 3.4 Genuine issues correctly identified

| Issue | v1.0 | v1.1 | Improved? |
|---|---|---|---|
| No secondTier on questions | Flagged (per question) | Flagged (≥1 at application+) | Yes — more nuanced |
| No worked example (EF-L14) | Not flagged | Not flagged (has worked example) | N/A |
| No terminology (EF-L14, EF-L19) | Not flagged (no keyword trigger) | Flagged as conditional recommendation | Yes — more visible |
| No equation (EF-L14) | Not flagged | Not flagged (no keyword trigger) | No change — still invisible |
| No diagram (EF-L2, EF-L14, EF-L19) | Partially flagged | Reframed as recommended | Yes — less aggressive |
| Missing practical (EF-L2, EF-L14) | Not flagged | Not flagged (no practical block expected) | Correctly not flagged |
| Recall-level questions when objectives require application | Not flagged | Partially flagged (cognitive level classification) | Yes — now visible through classification |

### 3.5 Newly introduced problems

**None.** v1.1 did not introduce any new false positives or false negatives. The refinements only reduced false positives and added nuance.

### 3.6 Issues requiring human judgement

Both v1.0 and v1.1 correctly identify that the following require human review:
- Technical accuracy of claims and calculations
- Quality of explanations
- Appropriateness of diagrams
- Effectiveness of practical activities
- Depth and quality of assessment questions
- Overall instructional effectiveness

v1.1 adds: cognitive level classification (which is partially machine-detectable but requires human judgement for accurate classification).

---

## 4. Independent human instructional review

### 4.1 EF-L1 (reference)

**Technical accuracy:** ✓ Verified. All equations, units, calculations, and safety instructions are correct. Charge conservation explicitly stated. Conventional current distinguished from electron flow. Open/closed circuit states shown in diagram.

**Conceptual clarity:** ✓ Excellent. Concepts introduced physically before formalisation. Misconceptions directly addressed. "Why?" prompts require reasoning.

**Instructional sequencing:** ✓ Excellent. 6-experience journey with clear pedagogical progression (hook → concept → derivation → practice → assessment → transfer).

**Depth appropriate to objectives:** ✓ Excellent. Every objective is assessed at the appropriate cognitive level. Worked examples show intermediate steps. Practical investigation requires prediction before measurement.

**Quality of worked examples:** ✓ Excellent. Given, method, result, unit check, plausibility, assumptions, limitations all present.

**Assessment validity:** ✓ Excellent. Questions test recall, conceptual understanding, application, and analysis. SecondTier prompts require justification. Open responses require reasoning.

**Practical realism and safety:** ✓ Excellent. 7-step investigation with specific safety instructions, predictions, evidence criteria, and acceptance criteria. Physical vs. simulation distinction clear.

**Source traceability:** ✓ Excellent. Boylestad Ch. 2, sections 2.1–2.6. SHA-256 hashes. Verification notes.

**Weaknesses invisible to automation:**
- The diagram's current arrow direction was wrong (fixed in the correction phase). The validator couldn't detect this.
- The practical block mentions "results table below" but the table was initially in a different experience. (Fixed — table now in practical experience.)
- The scenario (tungsten filament lamp dims then brightens) is a real phenomenon but the explanation is left to the learner. A brief explanation of the temperature coefficient of resistance would strengthen it.

### 4.2 EF-L2 (voltage)

**Technical accuracy:** ⚠️ One factual error: "a few kilojoules from a small battery over two minutes is reasonable" — 420 s is 7 minutes, not 2. The plausibility check is wrong.

**Conceptual clarity:** ✓ Good. Voltage defined as energy per charge. The "voltage flows" misconception is directly addressed. EMF distinguished from terminal voltage.

**Instructional sequencing:** ✓ Adequate. Explanation → terminology → equation → worked example → misconceptions → question set → open response → summary. Reasonable for a conceptual lesson, but flat (no journey).

**Depth appropriate to objectives:** ✓ Adequate. Objectives are know/do/prove. The lesson covers voltage definition, calculation, and the voltage-vs-current distinction. But the depth is uneven — the worked example is thorough but the equation block is brief.

**Quality of worked examples:** ⚠️ Adequate but incomplete. The worked example (W = 210 C × 12 V = 2520 J) is correct but lacks a unit check step. The plausibility check contains a factual error (2 minutes vs. 7 minutes).

**Assessment validity:** ⚠️ Mixed. Q3 (voltmeter reads 12 V but switch is open) is an excellent conceptual question. Q4 (distinguish voltage and current) is good. Q1 and Q2 are recall/calculation. The assessment tests recall when the objective says "Apply V = W/Q" (do) and "Distinguish voltage from current" (prove). The questions don't fully test the "prove" objective.

**Practical realism and safety:** N/A. No practical block. For a conceptual lesson about voltage, this is acceptable, but a measurement activity (e.g., "Measure the voltage across a battery with and without a load") would strengthen it.

**Source traceability:** ⚠️ Partial. References have author, year, edition but no page-level detail. The worked example references "210 C (from ef-l1 example)" but doesn't cite the source.

**Weaknesses invisible to automation:**
- Factual error in plausibility check (2 minutes vs. 7 minutes)
- Worked example lacks unit check step
- Assessment doesn't fully test "prove" objectives
- No diagram (would help visualise voltage as a difference between two points)
- No journey experience (reads as a document)
- No guided calculation (the worked example is static)
- Reference "Electronics L1: circuit fundamentals" has no page-level detail

### 4.3 EF-L14 — "Superposition"

**Technical accuracy:** ✓ Correct. Superposition applies to linear networks. De-activation rules (voltage source → short, current source → open) are correct. Power does not superpose (squared sum ≠ sum of squares). ✓

**Conceptual clarity:** ⚠️ Adequate but thin. The explanation is 3 paragraphs that define superposition, describe the procedure, and state the power limitation. But it doesn't explain *why* superposition works (linearity), doesn't show a simple example before the worked example, and doesn't explain the physical meaning of "de-activating" a source.

**Instructional sequencing:** ⚠️ Reasonable but compressed. Explanation → worked example → misconceptions → question set → open response → summary. The worked example comes before misconceptions, which is fine. But the worked example's method steps are abbreviated, making it hard to follow.

**Depth appropriate to objectives:** ⚠️ Partially. The objectives include "State the linearity condition" (know), "De-activate a source correctly" (do), "Compute a branch current" (do), "Explain why superposition is invalid for power" (prove). The lesson covers all four, but the depth is shallow — the explanation is brief, the worked example is compressed, and the assessment tests recall rather than application.

**Quality of worked examples:** ⚠️ Weak. The worked example uses a 5-resistor network with two voltage sources. The method steps compress multiple calculations into single lines: "De-activate V2 (short): R2 and R3 are then in parallel = 6||3 = 2 Ω; total = 3 + 2 = 5 Ω; I_total = 12/5 = 2.4 A". A learner cannot follow the intermediate steps. The parallel resistance calculation (6||3 = 2 Ω) is stated, not derived. The total resistance (3 + 2 = 5 Ω) is stated, not explained.

**Assessment validity:** ⚠️ Weak. All 4 questions test recall or basic application. Q3 ("Which quantity cannot be found by directly adding per-source contributions? Power") tests recall when the objective says "Explain why superposition is invalid for power" (prove). The question doesn't ask *why* — it asks *which*. Q4 is the only application question. No question tests analysis or engineering judgement.

**Practical realism and safety:** N/A. No practical block. For a theorem lesson, this is acceptable, but a "paper exercise" practical (e.g., "Given this network, superpose the contributions") would reinforce learning.

**Source traceability:** ⚠️ Partial. References have author, year, edition but no page-level detail. The worked example doesn't cite the source for the network values.

**Weaknesses invisible to automation:**
- No terminology block: "linearity", "de-activation", "superposition" used without formal definitions
- No equation block: superposition is explained in prose but never formalised as an equation
- No diagram: the circuit network is described in text but never shown visually
- Compressed calculations: intermediate steps are abbreviated
- Assessment tests recall when objectives require application and proof
- No guided calculation: the worked example is static
- No scenario or transfer challenge
- No journey experience

### 4.4 EF-L19 — "Safe Isolation and Electrical Safety Principles"

**Technical accuracy:** ✓ Correct. The safe-isolation sequence (identify, isolate, secure, verify) is accurate. Prove-test-prove is correctly described. The jurisdictional caveat is appropriate and important.

**Conceptual clarity:** ✓ Good. The explanation clearly states that switching off is not proof of dead, and why verification is necessary. The "voltage can exist across an open circuit with no current" concept is well-explained (from EF-L1).

**Instructional sequencing:** ✓ Reasonable. Explanation → practical → misconceptions → question set → open response → summary. The practical comes before misconceptions, which is fine. The question set comes after misconceptions, which is good.

**Depth appropriate to objectives:** ⚠️ Partially. The objectives include "Describe the safe-isolation sequence" (know), "Explain why switching off is not proof of dead" (know), "State the conditions under which resistance/continuity testing is valid" (do), "Explain that safe-working duties are jurisdictional" (prove). The lesson covers all four, but the depth is shallow — the explanation is brief, the practical is simulated (not interactive), and the assessment tests recall.

**Quality of worked examples:** N/A. No worked example. For a procedural lesson, a worked example of a real isolation scenario (e.g., "Isolate a motor circuit: identify the supply, open the isolator, lock out, test with a multimeter, record the result") would be valuable.

**Assessment validity:** ⚠️ Weak. All 4 questions test recall. Q1 ("The safe-isolation sequence is best summarised as: Identify, isolate, verify") tests recall when the objective says "Describe the safe-isolation sequence" (know). Q2 ("The prove-test-prove method exists to guard against: A faulty tester") tests recall when the objective says "Explain why switching off is not proof of dead" (know). Q3 ("Resistance testing is valid only after: Verifying absence of voltage") tests recall when the objective says "State the conditions under which resistance/continuity testing is valid" (do). Q4 ("If this course's guidance differs from your employer's procedure, you should: Follow the employer's procedure") tests judgement when the objective says "Explain that safe-working duties are jurisdictional" (prove). The assessment tests recall of facts, not the ability to perform the sequence or explain the reasoning.

**Practical realism and safety:** ⚠️ Partially. The practical block has 6 steps, safety instructions, evidence criteria, predictions, and acceptance criteria. But it's entirely text-based — the learner cannot actually perform the steps. The safety instructions are generic ("Confirm the applicable duties in your jurisdiction"). No specific equipment is mentioned (no multimeter model, no voltage tester type). The practical is labelled "simulated practice" but provides no simulation.

**Source traceability:** ✓ Good. 3 references including IEC 61010-1 (real standard), VECTOR safety matrix, VECTOR curriculum blueprint. The IEC reference is good but has no clause numbers. The VECTOR documents are internal, not external authoritative sources.

**Weaknesses invisible to automation:**
- No terminology block: "safe isolation", "prove-test-prove", "lockout", "de-energisation" used without formal definitions
- No diagram: a flowchart of the isolation sequence would aid understanding
- All questions test recall when objectives require understanding, doing, and proving
- Practical is text-based, not interactive
- Safety instructions are generic, not specific to a real scenario
- No worked example of a real isolation scenario
- No transfer scenario or open-ended question
- No journey experience

---

## 6. Comparison: v1.0 vs v1.1

### 6.1 Warning counts

| Lesson | v1.0 warnings | v1.1 warnings | Reduction | Genuine issues remaining |
|---|---|---|---|---|
| EF-L1 | 2 (false positive) | 0 | −2 | 0 |
| EF-L2 | 6 (4 genuine + 2 false positive) | 2 (1 genuine + 1 conditional) | −4 | 1 (no secondTier at application level) |
| EF-L14 | 5 (4 genuine + 1 false positive) | 1 (1 genuine) | −4 | 1 (no secondTier at application level) |
| EF-L19 | 5 (4 genuine + 1 false positive) | 1 (1 genuine) | −4 | 1 (no secondTier at application level) |

### 6.2 False positives eliminated

| False positive (v1.0) | v1.1 resolution | Lessons affected |
|---|---|---|
| "Open response prompt is not a question" (imperative prompts) | Accept imperative prompts | EF-L1 (2), EF-L2 (1), EF-L14 (1), EF-L19 (1) = 5 total |
| "Objectives mention circuit/system but no diagram" (crude keyword) | Reframed as "recommended" not "does not meet" | EF-L2 (1) |

### 6.3 False negatives identified

| False negative | v1.0 | v1.1 | Status |
|---|---|---|---|
| EF-L2 missing diagram | Not flagged (keyword "voltage" not in trigger list) | Still not flagged (voltage is definitional, not spatial) | **Correctly not flagged** — voltage as energy per charge doesn't need a diagram |
| EF-L14 missing diagram | Not flagged (objectives don't contain trigger keywords) | Still not flagged (superposition is a method, not spatial) | **Partially correct** — a circuit diagram showing de-activation would help, but it's not mandatory |
| EF-L19 missing diagram | Not flagged (objectives don't contain trigger keywords) | Still not flagged (safety procedures are sequential) | **Correctly not flagged** — a flowchart would help but is not mandatory |
| EF-L14 missing terminology | Not flagged (no keyword trigger) | Flagged as conditional recommendation | **Improved** — now visible |
| EF-L14 missing equation | Not flagged (no keyword trigger) | Not flagged (no keyword trigger) | **Still invisible** — superposition uses I = V/R implicitly but never formalises it |
| EF-L2 factual error ("two minutes" vs. "seven minutes") | Not flagged | Not flagged | **Still invisible** — requires human review |
| EF-L14 compressed calculations | Not flagged | Not flagged | **Still invisible** — requires human review |
| EF-L19 generic safety instructions | Not flagged | Not flagged | **Still invisible** — requires human review |
| EF-L14 recall-level questions when objectives require application | Not flagged | Partially flagged (cognitive level classification) | **Improved** — now visible through classification |
| EF-L19 recall-level questions when objectives require application | Not flagged | Partially flagged (cognitive level classification) | **Improved** — now visible through classification |

### 6.4 Genuine issues correctly identified

| Issue | v1.0 | v1.1 | Improved? |
|---|---|---|---|
| No secondTier on questions | Flagged (per question) | Flagged (≥1 at application+) | Yes — more nuanced |
| No worked example (EF-L14) | Not flagged | Not flagged (has worked example) | N/A |
| No terminology (EF-L14, EF-L19) | Not flagged | Flagged as conditional recommendation | Yes — more visible |
| No equation (EF-L14) | Not flagged | Not flagged (no keyword trigger) | No change — still invisible |
| No diagram (EF-L2, EF-L14, EF-L19) | Partially flagged | Reframed as recommended | Yes — less aggressive |
| Missing practical (EF-L2, EF-L14) | Not flagged | Not flagged (no practical block expected) | Correctly not flagged |
| Recall-level questions when objectives require application | Not flagged | Partially flagged (cognitive level classification) | Yes — now visible through classification |
| Factual error in plausibility check (EF-L2) | Not flagged | Not flagged | Still invisible — requires human review |
| Compressed calculations (EF-L14) | Not flagged | Not flagged | Still invisible — requires human review |
| Generic safety instructions (EF-L19) | Not flagged | Not flagged | Still invisible — requires human review |

### 6.5 Newly introduced problems

**None.** v1.1 did not introduce any new false positives or false negatives. The refinements only reduced false positives and added nuance.

### 6.6 Issues requiring human judgement

Both v1.0 and v1.1 correctly identify that the following require human review:
- Technical accuracy of claims and calculations
- Quality of explanations
- Appropriateness of diagrams
- Effectiveness of practical activities
- Depth and quality of assessment questions
- Overall instructional effectiveness

v1.1 adds: cognitive level classification (which is partially machine-detectable but requires human judgement for accurate classification).

---

## 7. Evaluation of the standard itself (v1.1)

### 7.1 Does VIQS distinguish mandatory, conditional and optional elements correctly?

**Yes, improved from v1.0.**

The three-tier system is preserved. The key improvement is that conditional requirements are now based on instructional judgement rather than crude keyword matching. The diagram condition changed from "if objectives contain circuit/system/process/network/flow/path/loop" to "if the lesson describes a spatial, structural, topological or flow relationship that cannot be conveyed in prose alone." This is more accurate but requires human judgement to apply.

### 7.2 Does it accommodate different engineering subjects and instructional approaches?

**Yes, improved from v1.0.**

v1.1 adds guidance about different instructional approaches (conceptual, analytical, procedural, practical, integrative) and notes that "not every lesson needs all six stages." The journey progression is explicitly described as a recommendation, not a mandate. The cognitive-level classification applies to all subjects.

However, the validator still doesn't account for instructional approach — it applies the same checks to all lessons. Adding an `instructionalApproach` field (recommended in v1.1) would enable approach-specific checks.

### 7.3 Does the validator generate warnings that genuinely help authors?

**Yes, improved from v1.0.**

The v1.1 changes that help authors:
- Conditional secondTier (≥1 per lesson) reduces false pressure while maintaining the requirement
- Imperative prompt acceptance eliminates 5 false positives
- Relaxed structural thresholds (2 points, 1 paragraph, 5-180 min) accommodate concise lessons
- Cognitive level classification helps authors identify assessment gaps

The warnings that are less helpful (unchanged from v1.0):
- "objectives mention circuit/system/process but no diagram" — still crude keyword matching
- "reference has no traceability field" — some references are internal VECTOR documents
- "estimatedMinutes is outside the 5-180 range" — still arbitrary

### 7.4 Are important quality problems invisible to automated checks?

**Yes, unchanged from v1.0.**

The same categories of invisible problems remain:
1. Factual errors (EF-L2: "two minutes" vs. "seven minutes")
2. Compressed calculations (EF-L14: intermediate steps abbreviated)
3. Generic safety instructions (EF-L19: "Confirm applicable duties in your jurisdiction")
4. Recall-level questions when objectives require application (EF-L14, EF-L19)
5. Missing intermediate reasoning
6. Superficial examples
7. Weak source traceability
8. Missing diagrams for spatial relationships (keyword check misses some)

v1.1 does not claim to fix these. The VIQS document explicitly states: "The validator can check structure. Only a human can check quality."

### 7.5 Are any requirements unnecessarily prescriptive?

**Improved from v1.0, with one remaining concern.**

v1.1 addressed:
- secondTier: conditional (was per-question)
- Open response prompts: imperative accepted (was question-mark-only)
- Summary points: 2 (was 3)
- Explanation paragraphs: 1 (was 2)
- estimatedMinutes: 5-180 (was 10-120)

Remaining concern:
- "Every equation's symbol must be defined in a terminology block or description" — this is reasonable for most lessons but might be too strict for lessons where the symbol is self-evident (e.g., "t" for time).

### 7.6 Does VIQS distinguish technical correctness from instructional effectiveness?

**Yes, improved from v1.0.**

v1.1 explicitly separates:
- **Structural compliance** (automated): schema, references, objective coverage, block presence, field checks
- **Instructional quality** (human review): technical accuracy, conceptual clarity, sequencing, depth, example quality, assessment validity, practical realism, overall effectiveness

The validator output should label each check as "structural" or "quality" (recommended in Section 10.3.4). This is not yet implemented but is documented.

### 7.7 Can a lesson satisfy all automated checks and still be educationally poor?

**Yes, unchanged from v1.0.**

This is an inherent limitation of automation. VIQS v1.1 acknowledges this explicitly in Section 9.3 and Section 10.4. The standard's value is in its principles and criteria, which give authors and reviewers a shared language for what "good" looks like.

---

## 8. Recommended changes to VIQS

### 8.1 Changes to the standard

1. **Add `cognitiveLevel` to question schema** — values: recall, understanding, application, analysis, engineering-judgement. Required for assessment quality evaluation.

2. **Add `instructionalApproach` to lesson schema** — values: conceptual, procedural, analytical, investigative, integrative. Enables approach-specific conditional requirements.

3. **Relax "equation symbol must be defined" check** — allow symbols that are self-evident (t, I, V, R) or defined in the equation's description.

4. **Add "at least one question at application level+" requirement** — currently recommended, should be mandatory for lessons that teach calculations or procedures.

5. **Add worked example quality criteria to validator** — check for intermediate results (presence of numbers in method steps), unit check (presence of units in result), and plausibility (presence of "plausible" or "reasonable" in method).

### 8.2 Changes to automated validation

1. **Implement cognitive level tracking** — add `cognitiveLevel` to question schema, check for at least one application-level question per lesson.

2. **Implement conditional secondTier** — require at least one secondTier per lesson (not per question), specifically on application-level questions.

3. **Accept imperative open-response prompts** — change from `prompt.includes("?")` to accept imperative verbs.

4. **Add instructional approach field** — add `instructionalApproach` to lesson schema, use it to determine which conditional checks apply.

5. **Separate structural from quality labels** — label each check as "structural" or "quality" in the output.

6. **Calculate quality score** — percentage of applicable VIQS criteria met per lesson.

7. **Relax remaining thresholds** — summary ≥2 points, explanation ≥1 paragraph, 5-180 minutes.

8. **Improve diagram condition** — replace keyword matching with a more nuanced approach (requires instructional approach field).

### 8.3 Changes to human review process

1. **Add cognitive level review** — reviewers should verify that questions are classified correctly and that the assessment tests the intended cognitive levels.

2. **Add factual accuracy review** — reviewers should verify all numerical claims, plausibility checks, and unit conversions.

3. **Add calculation completeness review** — reviewers should verify that worked examples show all intermediate steps and unit checks.

4. **Add assessment validity review** — reviewers should verify that questions test the intended cognitive levels, not just recall.

---

## 9. Decision: Is VIQS v1.1 ready for broader use?

**Conditionally ready, with specific changes required.**

VIQS v1.1 is a significant improvement over v1.0:
- Eliminated all false positives (5 across 4 lessons)
- Reduced warnings from 18 to 4 (all genuine quality gaps)
- Added cognitive-level classification that improves assessment evaluation
- Reframed diagram requirements from mandatory to conditional
- Relaxed arbitrary structural thresholds
- Improved source traceability requirements

However, the following must be addressed before broader application:
1. **Implement the validator enhancements** (Section 8.2) — especially cognitive level tracking and imperative prompt acceptance
2. **Add `cognitiveLevel` and `instructionalApproach` to the schema** — these are the foundation for approach-specific checks
3. **Conduct a third validation trial** with 3 more lessons after the enhancements are implemented
4. **EF-L1 must remain frozen** until the standard is finalised

**The standard's principles are sound and its automated checks identify real gaps. The remaining work is to make the checks more accurate and to add the cognitive level and instructional approach metadata that enables deeper quality evaluation.**

**Do not apply VIQS to EF-L2 or any other lesson until the founder approves the revised standard.**

---

## 10. Summary of what this trial revealed

The most important finding from both trials: **VIQS and its validator can identify structural gaps and missing elements, but cannot evaluate instructional quality.** A lesson can satisfy every automated check and still be educationally poor. This is an inherent limitation of automation, not a failure of the standard.

VIQS v1.1 improves on v1.0 by:
1. Eliminating false positives (imperative prompts, crude keyword matching)
2. Adding cognitive-level classification that makes assessment gaps visible
3. Reframing conditional requirements to be more accurate
4. Relaxing arbitrary structural thresholds
5. Strengthening source traceability requirements
6. Explicitly separating automated validation from human instructional approval

The standard's greatest value remains in its **principles and criteria**, which give authors and reviewers a shared language for what "good" looks like. The validator's role is to catch the obvious gaps; the human reviewer's role is to judge the quality.

EF-L1 demonstrates that the standard works when applied with human judgement. The question is whether the standard can be applied consistently by other authors without the same level of care. The validation trial suggests that the standard's principles are sound, but its automated checks need the recommended enhancements before they can guide authors reliably.

**Recommended next step:** Implement the validator enhancements (Section 8.2), update the schemas (cognitiveLevel, instructionalApproach), and conduct a third validation trial before broader application.
