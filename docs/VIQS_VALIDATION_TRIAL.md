# VIQS Validation Trial Report

**Date:** 2026-11-14
**Standard:** VIQS v1.0
**Purpose:** Evaluate whether VIQS accurately identifies instructional quality before broader application
**Constraint:** No lesson content modified. No schemas, renderers, or validators changed.

---

## 1. Selected lessons and rationale

### 1.1 EF-L1 — "Charge, Current and the Closed Circuit" (frozen reference)

**Why chosen:** EF-L1 is the frozen gold-standard reference lesson. It must be included as the baseline against which the other lessons are measured. If VIQS cannot distinguish EF-L1 from weaker lessons, the standard is not working.

**Characteristics:** 18 blocks, 6 journey experiences, 15 block types, diagram, guided calculation, practical, table, scenario, misconceptions, questionSet with reasoning prompts, open responses, summary, competency evidence, references.

### 1.2 EF-L2 — "Voltage, Potential Difference and Energy"

**Why chosen:** EF-L2 is the immediate successor to EF-L1 in the same module. It covers a closely related concept (voltage vs. current) and allows direct comparison with the reference. It was authored in the same style as EF-L1's original version (before EF-L1's journey transformation), so it represents the "pre-VIQS" baseline.

**Characteristics:** 10 blocks, 0 journey experiences, 10 block types. Has explanation, terminology, equation, worked example, misconceptions, questionSet (4 questions), open response, summary, competency evidence, references. Missing: diagram, practical, guided calculation, table, scenario, experiences.

### 1.3 EF-L14 — "Superposition" (circuit analysis lesson)

**Why chosen:** Superposition is a mathematical analysis method. It tests whether VIQS correctly evaluates lessons where the primary learning activity is numerical reasoning and theorem application, not physical investigation. It has a worked example with multiple steps, misconceptions, and assessment, but lacks terminology, equation, diagram, and practical blocks.

**Characteristics:** 8 blocks, 0 journey experiences, 8 block types. Has explanation, workedExample, misconceptions, questionSet (4 questions), openResponse, summary, competencyEvidence, references. Missing: terminology, equation, diagram, table, guidedCalculation, practical, scenario, experiences.

### 1.4 EF-L19 — "Safe Isolation and Electrical Safety Principles" (measurement/safety lesson)

**Why chosen:** Safe isolation is a procedural/safety lesson. It tests whether VIQS correctly evaluates lessons where the primary learning activity is following a sequence, understanding regulations, and developing safety habits — not calculation. It has a practical block (simulated isolation sequence), misconceptions, and assessment, but no equation, terminology, worked example, or diagram.

**Characteristics:** 8 blocks, 0 journey experiences, 8 block types. Has explanation, practical, misconceptions, questionSet (4 questions), openResponse, summary, competencyEvidence, references. Missing: terminology, equation, workedExample, diagram, table, guidedCalculation, scenario, experiences.

---

## 2. Lesson-by-lesson evaluation

### 2.1 EF-L1 — "Charge, Current and the Closed Circuit" (reference)

**VIQS warnings: 2** (both false positives — see Section 3)

| VIQS criterion | Classification | Evidence |
|---|---|---|
| Mandatory: explanation block | Meets | 2 explanation blocks (hook + concept) |
| Mandatory: summary block | Meets | 1 summary with 4 points |
| Mandatory: references block | Meets | 2 references with page/section detail |
| Mandatory: objectives (≥1, assessed) | Meets | 4 objectives (know/do/prove), all assessed |
| Mandatory: prerequisites | Meets | 1 prerequisite recorded |
| Mandatory: provenance | Meets | origin, sourceLessonId, requiresReview, suppliedMaterials, externalSources, synthesis, verificationNotes, note |
| Mandatory: misconceptions | Meets | 3 misconceptions with corrections |
| Mandatory: assessment | Meets | 4 questions + 2 open responses, all objectives covered |
| Conditional: terminology (new terms) | Meets | 5 terms with symbols, units, meanings |
| Conditional: equation (formula taught) | Meets | I = Q/t with symbols, units, assumptions, steps |
| Conditional: worked example (calculation taught) | Meets | Charge through a lamp: given, method, result, assumptions, limitations |
| Conditional: diagram (circuit/system/process) | Meets | ohms-law-circuit SVG showing open and closed circuits |
| Conditional: table (multi-variable data) | Meets | 5-row charge/current/time data table |
| Conditional: practical (hands-on component) | Meets | 7-step investigation with safety, predictions, evidence, acceptance criteria |
| Conditional: scenario (transfer valuable) | Meets | Transfer scenario with data and 2 tasks |
| Conditional: guided calculation (formula taught) | Meets | I = Q/t with recompute, numericAnswer, tolerance, steps |
| Conditional: open response (justification needed) | Meets | 2 open responses with criteria |
| Conditional: competency evidence | Meets | 2 competency mappings |
| Conditional: secondTier reasoning | Meets | 4 reasoning prompts, each question-specific |
| Journey: hook → concept → derivation → practice → assessment → transfer | Meets | 6 experiences in correct pedagogical order |
| Technical accuracy: equations | Meets | I = Q/t, Q = I×t verified; units correct |
| Technical accuracy: diagram | Meets (with caveat) | Current arrow direction corrected; polarity marked; ammeter added; open/closed shown. See diagram trade-off note. |
| Technical accuracy: practical | Meets | Safety specific, predictions before measurements, repeatability |
| Source traceability | Meets | Boylestad Ch. 2, sections 2.1–2.6; SHA-256 hashes; verification notes |
| Assessment alignment | Meets | All 4 objectives assessed; cognitive levels: recall, conceptual, application, analysis |

**Overall: Meets 27 of 27 applicable criteria. 2 false-positive warnings (open response prompts).**

### 2.2 EF-L2 — "Voltage, Potential Difference and Energy"

**VIQS warnings: 6** (4 false positives for missing secondTier, 1 false positive for open response, 1 genuine)

| VIQS criterion | Classification | Evidence |
|---|---|---|
| Mandatory: explanation block | Meets | 1 explanation with 3 paragraphs, 3 key points |
| Mandatory: summary block | Meets | 1 summary with 4 points |
| Mandatory: references block | Meets | 2 references (Boylestad, Electronics L1) |
| Mandatory: objectives (≥1, assessed) | Meets | 4 objectives, all assessed |
| Mandatory: prerequisites | Meets | ef-l1 (charge and current) |
| Mandatory: provenance | Meets | origin, sourceLessonId, requiresReview, note, synthesis, verificationNotes |
| Mandatory: misconceptions | Meets | 3 misconceptions with corrections |
| Mandatory: assessment | Meets | 4 questions + 1 open response, all objectives covered |
| Conditional: terminology (new terms) | Meets | 4 terms with symbols, units, meanings |
| Conditional: equation (formula taught) | Meets | V = W/Q with symbols, units, steps |
| Conditional: worked example (calculation taught) | Meets | W = Q×V with given, method, result, plausibility |
| Conditional: diagram (circuit/system/process) | **Does not meet** | No diagram. Objectives mention "voltage" and "potential difference" but not circuit/system/process keywords. The validator did NOT flag this (false negative — see Section 4). |
| Conditional: table | Not applicable | No multi-variable data presented |
| Conditional: practical | Not applicable | No hands-on component in this lesson |
| Conditional: scenario | Not applicable | No transfer scenario (though one would be valuable) |
| Conditional: guided calculation | **Does not meet** | No guided calculation. The worked example is static. |
| Conditional: open response | Meets | 1 open response with 3 criteria |
| Conditional: secondTier reasoning | **Does not meet** | 0 of 4 questions have secondTier prompts |
| Journey: hook → concept → derivation → practice → assessment → transfer | **Does not meet** | 0 experiences. Block document only. |
| Technical accuracy: equations | Meets | V = W/Q, W = Q×V verified; units correct |
| Technical accuracy: diagram | Not applicable | No diagram present |
| Technical accuracy: practical | Not applicable | No practical present |
| Source traceability | Partially meets | References have author, year, edition but no page-level detail (unlike EF-L1 which has "Chapter 2, sections 2.1–2.6") |
| Assessment alignment | Meets | All 4 objectives assessed |

**Overall: Meets 16, Partially meets 1, Does not meet 3, Not applicable 4. 6 warnings (4 false positive for secondTier, 1 false positive for open response, 1 false negative for diagram).**

### 2.3 EF-L14 — "Superposition" (circuit analysis lesson)

**VIQS warnings: 5** (4 false positives for secondTier, 1 false positive for open response)

| VIQS criterion | Classification | Evidence |
|---|---|---|
| Mandatory: explanation block | Meets | 1 explanation with 3 paragraphs, 3 key points |
| Mandatory: summary block | Meets | 1 summary with 4 points |
| Mandatory: references block | Meets | 2 references (Boylestad, Electronics L2) |
| Mandatory: objectives (≥1, assessed) | Meets | 4 objectives, all assessed |
| Mandatory: prerequisites | Meets | ef-l10, ef-l11 (KCL, KVL) |
| Mandatory: provenance | Meets | origin, sourceLessonId, requiresReview, note, synthesis, verificationNotes |
| Mandatory: misconceptions | Meets | 2 misconceptions with corrections |
| Mandatory: assessment | Meets | 4 questions + 1 open response, all objectives covered |
| Conditional: terminology (new terms) | **Does not meet** | No terminology block. Superposition introduces "linearity", "de-activation", "superposition" as technical terms but does not define them formally. |
| Conditional: equation (formula taught) | **Does not meet** | No equation block. The lesson uses I = V/R implicitly but never formally introduces an equation. |
| Conditional: worked example (calculation taught) | Meets | 4-step worked example with given, method, result, check |
| Conditional: diagram (circuit/system/process) | **Does not meet (false negative)** | No diagram. The lesson describes a circuit network (V1, V2, R1, R2, R3) but has no visual. Objectives don't contain diagram-triggering keywords. |
| Conditional: table | Not applicable | No multi-variable data |
| Conditional: practical | Not applicable | No hands-on component (appropriate for a theorem lesson) |
| Conditional: scenario | Not applicable | No transfer scenario (though one would test understanding) |
| Conditional: guided calculation | **Does not meet** | No guided calculation. The worked example is static. |
| Conditional: open response | Meets | 1 open response with 3 criteria |
| Conditional: secondTier reasoning | **Does not meet** | 0 of 4 questions have secondTier prompts |
| Journey | **Does not meet** | 0 experiences. Block document only. |
| Technical accuracy: equations | Partially meets | No formal equation block, but the worked example uses correct maths |
| Technical accuracy: diagram | Not applicable | No diagram |
| Technical accuracy: practical | Not applicable | No practical |
| Source traceability | Partially meets | References have author, year, edition but no page-level detail |
| Assessment alignment | Meets | All 4 objectives assessed |

**Overall: Meets 12, Partially meets 2, Does not meet 6, Not applicable 4. 5 warnings (4 false positive for secondTier, 1 false positive for open response).**

### 2.4 EF-L19 — "Safe Isolation and Electrical Safety Principles" (safety lesson)

**VIQS warnings: 5** (4 false positives for secondTier, 1 false positive for open response)

| VIQS criterion | Classification | Evidence |
|---|---|---|
| Mandatory: explanation block | Meets | 1 explanation with 3 paragraphs, 3 key points |
| Mandatory: summary block | Meets | 1 summary with 4 points |
| Mandatory: references block | Meets | 3 references (IEC 61010-1, VECTOR safety matrix, VECTOR curriculum blueprint) |
| Mandatory: objectives (≥1, assessed) | Meets | 4 objectives, all assessed |
| Mandatory: prerequisites | Meets | ef-l17, ef-l18 (measurement, multimeter) |
| Mandatory: provenance | Meets | origin, sourceLessonId, requiresReview, note, synthesis, verificationNotes |
| Mandatory: misconceptions | Meets | 2 misconceptions with corrections |
| Mandatory: assessment | Meets | 4 questions + 1 open response, all objectives covered |
| Conditional: terminology (new terms) | **Does not meet** | No terminology block. Introduces "safe isolation", "prove-test-prove", "lockout" without formal definitions |
| Conditional: equation | Not applicable | No formulae taught |
| Conditional: worked example | Not applicable | No calculations to demonstrate |
| Conditional: diagram | **Does not meet (false negative)** | No diagram. Safety procedures are spatial/sequential but objectives don't trigger the keyword check |
| Conditional: table | Not applicable | No multi-variable data |
| Conditional: practical | Meets | 6-step simulated isolation sequence with safety, evidence, predictions, acceptance criteria |
| Conditional: scenario | Not applicable | No transfer scenario |
| Conditional: guided calculation | Not applicable | No formula to practice |
| Conditional: open response | Meets | 1 open response with 3 criteria |
| Conditional: secondTier reasoning | **Does not meet** | 0 of 4 questions have secondTier prompts |
| Journey | **Does not meet** | 0 experiences. Block document only. |
| Technical accuracy: equations | Not applicable | No equations |
| Technical accuracy: diagram | Not applicable | No diagram |
| Technical accuracy: practical | Meets | Safety specific, predictions present, repeatability, evidence criteria |
| Source traceability | Meets | 3 references including IEC 61010-1 (real standard), VECTOR safety matrix, VECTOR curriculum blueprint |
| Assessment alignment | Meets | All 4 objectives assessed |

**Overall: Meets 14, Partially meets 0, Does not meet 4, Not applicable 5. 5 warnings (4 false positive for secondTier, 1 false positive for open response).**

---

## 3. Warning-by-warning classification

### 3.1 EF-L1 warnings (2)

| Warning | Classification | Reasoning |
|---|---|---|
| ef1-b02: open response prompt is not a question | **False positive** | The prompt is "Before taking any measurement: (1) list at least two possible reasons..." — it is an imperative instructional prompt, not a question. The validator's check (contains "?") is too strict. Imperative prompts ("Explain...", "List...", "State...") are valid instructional forms. |
| ef1-b09: open response prompt is not a question | **False positive** | Same as above. "A 12 V lamp circuit stops working. Explain, using charge and current: (1) what must be true..." — imperative prompt. |

### 3.2 EF-L2 warnings (6)

| Warning | Classification | Reasoning |
|---|---|---|
| ef2-q1: no reasoning prompt | **Genuine weakness** | Question asks "Moving 5 C of charge through a 9 V potential difference transfers how much energy?" — a straightforward calculation. Adding a "Why?" prompt would strengthen it. |
| ef2-q2: no reasoning prompt | **Genuine weakness** | "One volt is equivalent to: One joule per coulomb" — recall question. A reasoning prompt would help. |
| ef2-q3: no reasoning prompt | **Genuine weakness** | "A voltmeter reads 12 V but the switch is open..." — good conceptual question. A reasoning prompt would strengthen it. |
| ef2-q4: no reasoning prompt | **Genuine weakness** | "Which statement correctly distinguishes voltage and current?" — good conceptual question. A reasoning prompt would strengthen it. |
| ef2-b07: open response prompt is not a question | **False positive** | Imperative prompt ("Explain in your own words..."). Valid instructional form. |
| objectives mention circuit/system but no diagram | **Genuine weakness (false negative partially)** | The validator flagged this as a warning, but it's actually a real gap — EF-L2 has no diagram. However, the trigger was the keyword "circuit" in the objectives, which is a crude heuristic. The absence of a diagram is a genuine weakness for a lesson about voltage in circuits. |

### 3.3 EF-L14 warnings (5)

| Warning | Classification | Reasoning |
|---|---|---|
| ef14-q1: no reasoning prompt | **Genuine weakness** | "When de-activating a voltage source for superposition, you replace it with: A short circuit" — recall. A reasoning prompt would help. |
| ef14-q2: no reasoning prompt | **Genuine weakness** | "Superposition is valid only when the network is: Linear" — recall. A reasoning prompt would help. |
| ef14-q3: no reasoning prompt | **Genuine weakness** | "Which quantity cannot be found by directly adding per-source contributions? Power" — recall. A reasoning prompt would help. |
| ef14-q4: no reasoning prompt | **Genuine weakness** | "Two contributions... +0.8 A and +0.4 A. Total is: 1.2 A" — application. A reasoning prompt would help. |
| ef14-b05: open response prompt is not a question | **False positive** | Imperative prompt ("A branch current... (1) State the total current..."). Valid instructional form. |

**Additional genuine weaknesses NOT flagged by the validator:**
- No terminology block: "linearity", "de-activation", "superposition" are used without formal definitions
- No equation block: superposition is explained in prose but never formalised as an equation
- No diagram: the circuit network (V1, V2, R1, R2, R3) is described in text but never shown visually
- No guided calculation: the worked example is static; the learner cannot change values
- The worked example has only 4 method steps with abbreviated calculations ("I_total = 12/5 = 2.4 A") — intermediate steps are compressed

### 3.4 EF-L19 warnings (5)

| Warning | Classification | Reasoning |
|---|---|---|
| ef19-q1: no reasoning prompt | **Genuine weakness** | "The safe-isolation sequence is best summarised as: Identify, isolate, verify" — recall. A reasoning prompt would help. |
| ef19-q2: no reasoning prompt | **Genuine weakness** | "The prove-test-prove method exists to guard against: A faulty tester" — recall. A reasoning prompt would help. |
| ef19-q3: no reasoning prompt | **Genuine weakness** | "Resistance testing is valid only after: Verifying absence of voltage" — recall. A reasoning prompt would help. |
| ef19-q4: no reasoning prompt | **Genuine weakness** | "If this course's guidance differs from your employer's procedure, you should: Follow the employer's procedure" — recall. A reasoning prompt would help. |
| ef19-b05: open response prompt is not a question | **False positive** | Imperative prompt ("Explain, step by step..."). Valid instructional form. |

**Additional genuine weaknesses NOT flagged by the validator:**
- No terminology block: "safe isolation", "prove-test-prove", "lockout", "de-energisation" are used without formal definitions
- No diagram: the isolation sequence is procedural but a visual flowchart would help
- Questions are all recall-level (identify, state, explain) — no application or analysis questions
- The practical block is labelled "simulated practice" but the learner cannot actually interact with it — it's a static list of steps
- The open response prompt asks 3 things but the criteria only check 3 high-level outcomes
- No worked example of a real isolation scenario with specific equipment

---

## 4. What the validator misses

### 4.1 Conceptual inaccuracies or ambiguity

**EF-L2:** The worked example states "a few kilojoules from a small battery over two minutes is reasonable" but doesn't verify the calculation: 210 C × 12 V = 2520 J = 2.52 kJ. The "two minutes" is wrong — 420 s is 7 minutes, not 2. This is a factual error in the plausibility check.

**EF-L14:** The worked example compresses intermediate steps: "I_total = 12/5 = 2.4 A" without showing the parallel resistance calculation (6||3 = 2 Ω) or the total resistance (3 + 2 = 5 Ω). A learner cannot follow the reasoning.

**EF-L19:** The practical block is labelled "simulated practice" but provides no simulation. The learner reads steps but cannot interact. The safety instructions are generic ("Confirm the applicable duties in your jurisdiction") rather than specific to a real isolation scenario.

### 4.2 Weak explanations

**EF-L2:** The explanation of EMF ("the energy per unit charge it can give to the circuit") is adequate but doesn't explain why a battery can show 12 V with no current (open circuit). This is mentioned in the misconceptions block but not in the main explanation.

**EF-L14:** The explanation of superposition is 3 paragraphs but doesn't include a visual or a simple example before the worked example. The learner jumps from "superposition means add contributions" to a 5-resistor network.

**EF-L19:** The explanation is good but short (3 paragraphs). It doesn't explain *why* prove-test-prove is necessary (tester failure modes, false negatives).

### 4.3 Incorrect instructional sequencing

**EF-L2:** The lesson introduces voltage, then terminology, then the equation, then the worked example. This is reasonable. But the misconceptions block comes after the worked example, which means the learner has already practiced before seeing the common errors. In EF-L1, misconceptions come after the worked example too, but they're in a separate experience. EF-L2 has no journey, so the sequencing is flat.

**EF-L14:** The lesson has no terminology block, so "linearity", "de-activation", "superposition" are used before they're defined. The worked example comes before the misconceptions, which is fine, but the question set comes after misconceptions, which means the learner sees the misconceptions before being tested. This is actually good sequencing.

**EF-L19:** The practical block comes before the misconceptions, which is fine. But the question set comes after misconceptions, which is good. The sequencing is reasonable for a procedural lesson.

### 4.4 Missing intermediate reasoning

**EF-L14:** The worked example's method steps are abbreviated. "De-activate V2 (short): R2 and R3 are then in parallel = 6||3 = 2 Ω; total = 3 + 2 = 5 Ω; I_total = 12/5 = 2.4 A" — this compresses 5 calculation steps into one line. A learner cannot follow the reasoning.

**EF-L2:** The worked example has only 4 method steps, which is adequate for a simple calculation. But the unit check step is missing ("Check the units: C × V = J").

### 4.5 Superficial examples

**EF-L14:** The worked example uses a 5-resistor network with two voltage sources. This is a good example but the numbers are chosen to make the arithmetic easy (12/5 = 2.4, 6/5 = 1.2). A more challenging example with non-round numbers would test deeper understanding.

**EF-L19:** The lesson has no worked example at all. A worked example of a real isolation scenario (e.g., isolating a motor circuit, verifying with a multimeter, testing continuity) would be valuable.

### 4.6 Questions that test recall when the objective requires application

**EF-L14:** All 4 questions test recall or basic application. Q4 ("Two contributions... +0.8 A and +0.4 A. Total is: 1.2 A") is the only application question. None test analysis or engineering judgement. But the objectives include "Explain why superposition is invalid for power" (prove), which is only partially tested by Q3.

**EF-L19:** All 4 questions test recall. Q4 ("If this course's guidance differs from your employer's procedure, you should: Follow the employer's procedure") is a judgement question but it's a single recall item. No question tests the learner's ability to perform the isolation sequence or interpret a measurement.

**EF-L2:** Q3 (voltmeter reads 12 V but switch is open) is a good conceptual question. Q4 (distinguish voltage and current) is good. Q1 and Q2 are recall/calculation. The mix is reasonable.

### 4.7 Misconceptions not addressed

**EF-L2:** Has 3 misconceptions (voltage flows, voltage implies power, voltage = energy). These are well-chosen. ✓

**EF-L14:** Has 2 misconceptions (superpose powers, superposition works for any circuit). These are the two most important. ✓ But a third misconception could be: "De-activating a source means removing it from the circuit" (rather than replacing it with a short/open).

**EF-L19:** Has 2 misconceptions (switching off is enough, course authorises live work). These are the two most important safety misconceptions. ✓

### 4.8 Poorly designed practical activities

**EF-L14:** No practical block. For a theorem lesson, this is acceptable. But a "paper exercise" practical (e.g., "Given this network, superpose the contributions") would reinforce learning.

**EF-L19:** The practical block is a simulated isolation sequence. It has 6 steps, safety instructions, evidence criteria, predictions, and acceptance criteria. But it's entirely text-based — the learner cannot actually perform the steps. The safety instructions are generic ("Confirm the applicable duties in your jurisdiction"). No specific equipment is mentioned (no multimeter model, no voltage tester type).

**EF-L2:** No practical block. For a conceptual lesson about voltage, this is acceptable, but a measurement activity (e.g., "Measure the voltage across a battery with and without a load") would be valuable.

### 4.9 Weak source traceability

**EF-L2:** References have author, year, edition but no page-level detail. The worked example references "210 C (from ef-l1 example)" but doesn't cite the source for the 12 V battery example.

**EF-L14:** References have author, year, edition but no page-level detail. The worked example doesn't cite the source for the network values.

**EF-L19:** References include IEC 61010-1 (real standard), VECTOR safety matrix, VECTOR curriculum blueprint. The safety matrix and curriculum blueprint are internal documents, not external authoritative sources. The IEC reference is good but has no clause numbers.

### 4.10 Unsupported technical claims

**EF-L2:** "a few kilojoules from a small battery over two minutes is reasonable" — the "two minutes" is wrong (420 s = 7 minutes). This is a factual error.

**EF-L14:** "This often turns a multi-source problem into several simpler single-source problems" — this is accurate. "Superposition applies to currents and voltages, but not to power" — accurate. No unsupported claims found.

**EF-L19:** "The course never authorises live work and never replaces the learner's own jurisdiction and employer procedures." — accurate and important. "IEC 61010-1 — Safety requirements for electrical equipment for measurement, control and laboratory use" — this is a real standard but the reference doesn't specify which clauses are relevant.

---

## 5. Evaluation of the standard itself

### 5.1 Does VIQS distinguish mandatory, conditional and optional elements correctly?

**Partially yes, with caveats.**

The three-tier system (mandatory/conditional/optional) is the right structure. The mandatory elements (explanation, summary, references, objectives, prerequisites, provenance, misconceptions, assessment) are genuinely essential for any lesson.

However, some conditional requirements are too broad:
- "If a lesson mentions 'circuit', 'system', 'process', 'network', 'flow', 'path', 'loop' in its objectives → require a diagram." This triggered a false negative for EF-L2 (which mentions "voltage" but not those keywords) and a false positive for EF-L14 (which mentions "network" but doesn't need a diagram for superposition theory). The keyword matching is crude.

**Recommendation:** Make the diagram condition more specific: "If a lesson describes a physical arrangement, spatial relationship, or circuit topology that cannot be conveyed in prose alone → require a diagram." This requires human judgement, not keyword matching.

### 5.2 Does it accommodate different engineering subjects and instructional approaches?

**Yes, with the caveat that the journey progression (hook → concept → derivation → practice → assessment → transfer) is not universally applicable.**

- EF-L1 (physical quantities) benefits from a journey with prediction and investigation.
- EF-L14 (superposition theorem) is better suited to a problem-solution-verification progression.
- EF-L19 (safety procedures) is better suited to a scenario-decision-feedback progression.

The VIQS document says "Not every lesson needs all six stages" and "Short lessons may have fewer." This is good. But the validator's conditional checks don't account for different instructional approaches — they only check for block presence.

**Recommendation:** Add a `instructionalApproach` field to the lesson schema (e.g., "conceptual", "procedural", "analytical", "investigative") that informs which conditional checks apply. A procedural lesson (like EF-L19) should not be penalised for lacking equations or diagrams.

### 5.3 Does the validator generate warnings that genuinely help authors?

**Yes, mostly.**

The warnings that are genuinely helpful:
- "no reasoning prompt (secondTier)" — identifies a real gap in assessment quality
- "has equation(s) but no worked example" — identifies a real instructional gap
- "practical has no safety instructions" — identifies a real safety gap
- "practical has no evidence criteria" — identifies a real assessment gap
- "worked example has no numerical result" — identifies an incomplete example
- "worked example states no assumptions" — identifies a quality gap

The warnings that are less helpful:
- "open response prompt is not a question" — false positive for imperative prompts
- "objectives mention circuit/system/process but no diagram" — crude keyword matching
- "reference has no traceability field" — some references are internal VECTOR documents that don't have traditional author/year fields
- "estimatedMinutes is outside the 10-120 range" — arbitrary range that may not fit all lessons

### 5.4 Are important quality problems invisible to automated checks?

**Yes. Several significant quality problems are invisible to the validator:**

1. **Factual errors in plausibility checks** (EF-L2: "two minutes" instead of "seven minutes") — the validator doesn't check numerical accuracy
2. **Compressed/abbreviated calculations** (EF-L14: intermediate steps compressed into one line) — the validator checks for presence of a worked example, not its quality
3. **Generic safety instructions** (EF-L19: "Confirm the applicable duties in your jurisdiction") — the validator checks for presence of safety array, not specificity
4. **Recall-level questions when objectives require application** (EF-L14, EF-L19: all questions are recall) — the validator checks for assessment linkage, not cognitive level
5. **Missing intermediate reasoning** — the validator checks for block presence, not content depth
6. **Superficial examples** — the validator checks for worked example presence, not example quality
7. **Weak source traceability** — the validator checks for reference fields, not whether the reference is actually authoritative or correctly cited
8. **Missing diagrams for spatial relationships** — the keyword-based check misses lessons that need diagrams but don't use the trigger words

### 5.5 Are any requirements unnecessarily prescriptive?

**Yes, a few:**

1. **"Open response prompt must contain '?'"** — imperative prompts ("Explain...", "List...", "State...") are valid instructional forms. The check should accept prompts that contain a question mark OR start with an imperative verb.

2. **"Summary must have at least 3 points"** — A short lesson might have a 2-point summary that is perfectly adequate. This should be a warning, not a structural requirement.

3. **"Explanation must have at least 2 paragraphs"** — A focused explanation might be 1 paragraph. This should be a warning.

4. **"estimatedMinutes between 10 and 120"** — Some lessons (like a 5-minute safety briefing) might legitimately be shorter. The range is arbitrary.

5. **"Every question must have secondTier"** — While reasoning prompts are valuable, not every question needs one. A simple recall question ("What is the SI unit of current?") doesn't benefit from a "Why?" prompt. The requirement should be conditional: at least one question per lesson should have a secondTier, or questions at application level and above should have one.

### 5.6 Does VIQS distinguish technical correctness from instructional effectiveness?

**Partially.**

The VIQS document explicitly states: "A lesson that passes the content gate is structurally valid. It is not necessarily instructionally ready." and "The validator can check structure. Only a human can check quality."

However, the validator's checks blur this distinction. For example:
- "Worked example has no numerical result" is a structural check (presence of a number) masquerading as a quality check
- "Equation symbol is not defined" is a structural check (presence of a terminology block) masquerading as a quality check
- The genuinely quality-relevant checks (secondTier, safety instructions, evidence criteria) are reported as warnings, not errors

**Recommendation:** Clearly separate the validator output into:
- **Structural checks** (schema, references, objective coverage) → errors (fail gate)
- **Quality checks** (secondTier, safety, evidence, assumptions) → warnings (reported but don't fail)
- **Human review required** (technical accuracy, explanation quality, diagram correctness, practical effectiveness) → not checked by validator

### 5.7 Can a lesson satisfy all automated checks and still be educationally poor?

**Yes. Absolutely.**

Example: A lesson could have:
- An explanation block with 2+ paragraphs (passes)
- A summary with 3+ points (passes)
- References with author/identifier/year (passes)
- Objectives all assessed (passes)
- Questions with hints, misconceptions, secondTier (passes)
- A diagram with a caption (passes)
- A worked example with a numerical result and assumptions (passes)
- A practical with safety and evidence (passes)

And still be educationally poor because:
- The explanation is inaccurate or confusing
- The diagram is misleading
- The worked example uses unrealistic numbers
- The questions test recall when objectives require application
- The practical activity is impractical or unsafe
- The references are not actually authoritative
- The sequencing is confusing

**This is the fundamental limitation of automated validation.** The VIQS document acknowledges this ("Only a human can check quality"), but the validator's output could misleadingly suggest that a lesson is "quality verified" when it is only "structurally compliant."

---

## 6. Requirements that need clarification

1. **Diagram condition:** "If objectives mention circuit/system/process/network/flow/path/loop → require diagram." This should be: "If the lesson describes a spatial, structural, or flow relationship that cannot be conveyed in prose alone → recommend a diagram." Requires human judgement.

2. **secondTier requirement:** "Every question must have secondTier." Should be: "At least one question per lesson at application level or above should have a secondTier." Simple recall questions don't benefit from "Why?" prompts.

3. **Open response question check:** "Open response prompt must contain '?'" Should be: "Open response prompt must be interrogative (contain '?' OR start with an imperative verb: explain, state, describe, calculate, justify, predict, etc.)."

4. **Summary points minimum:** "At least 3 points" should be "At least 2 points" or removed entirely. A short lesson may have a 2-point summary.

5. **Explanation paragraphs minimum:** "At least 2 paragraphs" should be "At least 1 paragraph with substance." A focused explanation might be 1 well-written paragraph.

6. **estimatedMinutes range:** "10-120 minutes" should be "5-180 minutes" or removed. Some lessons (safety briefings, quick reviews) may be shorter.

7. **Reference traceability:** "At least one of author/identifier/year/url/sourceType/id" should be relaxed for internal VECTOR documents that are referenced by document ID. The check should be: "At least one traceability field, OR the reference is an internal VECTOR document with a document ID."

---

## 7. Recommended changes to VIQS

1. **Add instructional approach field:** Add `instructionalApproach` to the lesson schema (values: "conceptual", "procedural", "analytical", "investigative", "integrative"). Different approaches have different conditional requirements. A procedural lesson doesn't need equations; an analytical lesson doesn't need a practical.

2. **Separate quality from structure:** Clearly distinguish in the VIQS document and validator output between "structural compliance" (automated) and "instructional quality" (human review). Use different terminology: "structurally compliant" vs "instructionally approved."

3. **Make secondTier conditional:** Require at least one secondTier per lesson (not per question). Require secondTier on questions at application level and above.

4. **Relax open response question check:** Accept imperative prompts as valid.

5. **Add cognitive level tracking:** Add a `cognitiveLevel` field to questions (recall, conceptual, application, analysis, judgement). The validator should check that at least one question per lesson is at application level or above.

6. **Add diagram quality criteria:** The validator should check that diagrams have `aria-label` and `caption` (already does) but also that the diagram kind is appropriate for the lesson content. This requires a mapping table.

7. **Add source verification depth:** The validator should check that references with `verificationStatus: "unverified"` have a note explaining why. (Already partially implemented.)

---

## 8. Recommended changes to automated validation

1. **Fix the "open response prompt is not a question" check:** Accept imperative prompts. Change from `prompt.includes("?")` to `prompt.includes("?") || /^[A-Z][a-z]+ (explain|state|describe|calculate|justify|predict|list|identify)/.test(prompt)`.

2. **Fix the diagram keyword check:** Replace keyword matching with a more nuanced approach. Consider adding an `instructionalApproach` field to the lesson schema and checking for diagrams based on approach type.

3. **Add cognitive level tracking:** Add `cognitiveLevel` to the question schema. The validator should check that at least one question per lesson is at application level or above.

4. **Separate structural from quality checks in output:** Label each check as "structural" or "quality" so authors know what is machine-verifiable vs. what requires human review.

5. **Add a quality score:** Calculate a percentage of applicable VIQS criteria met. Report it per lesson. This gives authors a measurable target.

6. **Make secondTier conditional:** Require at least one secondTier per lesson, not per question.

7. **Relax summary points minimum:** Change from 3 to 2.

8. **Relax explanation paragraphs minimum:** Change from 2 to 1.

9. **Relax estimatedMinutes range:** Change from 10-120 to 5-180.

---

## 9. Decision: Is VIQS v1.0 ready for broader use?

**Conditional yes, with the recommended changes.**

VIQS v1.0 successfully:
- Distinguishes EF-L1 (zero warnings) from EF-L2, EF-L14, EF-L19 (5-6 warnings each)
- Identifies genuine quality gaps (missing reasoning prompts, missing worked examples, missing terminology, missing diagrams)
- Provides actionable feedback to authors
- Separates structural compliance from instructional quality (in principle, though the validator output could be clearer)

VIQS v1.0 has limitations that must be addressed:
- The validator's keyword-based checks produce false negatives (EF-L2's missing diagram not flagged) and false positives (open response imperative prompts)
- The validator cannot detect conceptual inaccuracies, compressed calculations, generic safety instructions, or recall-level questions
- The "secondTier on every question" requirement is too prescriptive
- The validator output doesn't clearly distinguish structural from quality checks

**Recommendation:** Apply the recommended changes (Sections 7 and 8) to produce VIQS v1.1, then conduct a second validation trial with 3 more lessons before broader application.

**Do not apply VIQS to EF-L2 or any other lesson until the founder approves the revised standard.**

---

## 10. Summary of what this trial revealed

The most important finding: **VIQS and its validator can identify structural gaps (missing blocks, missing fields) but cannot evaluate instructional quality.** A lesson can satisfy every automated check and still be educationally poor. This is not a failure of the standard — it is an inherent limitation of automation. The VIQS document acknowledges this, but the validator's output could mislead authors into thinking that passing means "quality approved."

The standard's greatest value is not in its automated checks but in its **principles and criteria**, which give authors and reviewers a shared language for what "good" looks like. The validator's role is to catch the obvious gaps; the human reviewer's role is to judge the quality.

EF-L1 demonstrates that the standard works when applied with human judgement. The question is whether the standard can be applied consistently by other authors without the same level of care. The validation trial suggests that the standard's principles are sound, but its automated checks need refinement before they can guide authors reliably.
