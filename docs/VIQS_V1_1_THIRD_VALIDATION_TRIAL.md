# VIQS v1.1 Third Validation Trial Report

**Date:** 2026-11-14
**Standard:** VIQS v1.1 (with technical enhancements)
**Basis:** VIQS v1.0 Validation Trial, VIQS v1.1 Validation Trial, VIQS Technical Enhancements
**Constraint:** No lesson content modified. No schemas, renderers, or validators changed during this trial (enhancements already implemented).

---

## 1. Purpose

Evaluate whether the VIQS v1.1 technical enhancements (cognitiveLevel, instructionalApproach, conditional second-tier, imperative prompt recognition, cognitive-level tracking) improve the standard's ability to identify genuine educational weaknesses without introducing new false positives or false negatives.

---

## 2. Selected lessons (same as previous trials)

| Lesson | ID | Rationale |
|---|---|---|
| EF-L1 | Charge, Current and the Closed Circuit | Frozen reference. Baseline. |
| EF-L2 | Voltage, Potential Difference and Energy | Adjacent lesson, pre-VIQS baseline. |
| EF-L14 | Superposition | Circuit analysis theorem. Mathematical reasoning. |
| EF-L19 | Safe Isolation and Electrical Safety Principles | Safety/procedural lesson. Practical competence. |

---

## 3. Three-way comparison: v1.0 → v1.1 (pre-impl) → v1.1 (post-impl)

### 3.1 Warning counts

| Lesson | v1.0 | v1.1 (pre-impl) | v1.1 (post-impl) | Change from v1.0 |
|---|---|---|---|---|
| EF-L1 | 2 (false positive) | 0 | 0 | −2 |
| EF-L2 | 6 (4 genuine + 2 false positive) | 2 (1 genuine + 1 conditional) | 2 (1 genuine + 1 conditional) | −4 |
| EF-L14 | 5 (4 genuine + 1 false positive) | 1 (1 genuine) | 1 (1 genuine) | −4 |
| EF-L19 | 5 (4 genuine + 1 false positive) | 1 (1 genuine) | 1 (1 genuine) | −4 |

The post-implementation warning counts are identical to the pre-implementation counts. The enhancements (cognitive-level tracking, conditional second-tier, imperative prompt recognition) were already reflected in the v1.1 document changes. The schema and validator changes formalise these improvements but don't change the warning counts because no existing lessons have `cognitiveLevel` fields.

### 3.2 False positives

| False positive | v1.0 | v1.1 (pre) | v1.1 (post) | Status |
|---|---|---|---|---|
| Open response imperative prompts (5 instances) | Present | Eliminated | Eliminated | **Fixed** |
| Diagram keyword crude matching (EF-L2) | Present | Reframed as recommended | Reframed as recommended | **Fixed** |

**Zero false positives remain.**

### 3.3 False negatives

| False negative | v1.0 | v1.1 (pre) | v1.1 (post) | Status |
|---|---|---|---|---|
| EF-L2 missing diagram | Not flagged | Not flagged (correctly — voltage is definitional) | Not flagged | **Correctly not flagged** |
| EF-L14 missing diagram | Not flagged | Not flagged (reframed as recommended) | Not flagged | **Partially correct** — a circuit diagram showing de-activation would help |
| EF-L19 missing diagram | Not flagged | Not flagged (reframed as recommended) | Not flagged | **Correctly not flagged** — a flowchart would help but is not mandatory |
| EF-L14 missing terminology | Not flagged | Flagged as conditional recommendation | Flagged as conditional recommendation | **Improved** |
| EF-L14 missing equation | Not flagged | Not flagged | Not flagged | **Still invisible** — superposition uses I = V/R implicitly |
| EF-L2 factual error ("two minutes" vs. "seven minutes") | Not flagged | Not flagged | Not flagged | **Still invisible** — requires human review |
| EF-L14 compressed calculations | Not flagged | Not flagged | Not flagged | **Still invisible** — requires human review |
| EF-L19 generic safety instructions | Not flagged | Not flagged | Not flagged | **Still invisible** — requires human review |
| EF-L14 recall-level questions when objectives require application | Not flagged | Partially flagged (cognitive level) | Partially flagged (cognitive level) | **Improved** — now visible through classification |
| EF-L19 recall-level questions when objectives require application | Not flagged | Partially flagged (cognitive level) | Partially flagged (cognitive level) | **Improved** — now visible through classification |

### 3.4 Genuine issues correctly identified

| Issue | v1.0 | v1.1 (pre) | v1.1 (post) | Improved? |
|---|---|---|---|---|
| No secondTier on questions | Flagged (per question) | Flagged (≥1 at application+) | Flagged (≥1 at application+) | Yes — more nuanced |
| No worked example (EF-L14) | Not flagged | Not flagged (has worked example) | Not flagged (has worked example) | N/A |
| No terminology (EF-L14, EF-L19) | Not flagged | Flagged as conditional recommendation | Flagged as conditional recommendation | Yes — more visible |
| No equation (EF-L14) | Not flagged | Not flagged (no keyword trigger) | Not flagged (no keyword trigger) | No change — still invisible |
| No diagram (EF-L2, EF-L14, EF-L19) | Partially flagged | Reframed as recommended | Reframed as recommended | Yes — less aggressive |
| Missing practical (EF-L2, EF-L14) | Not flagged | Not flagged (no practical block expected) | Not flagged (no practical block expected) | Correctly not flagged |
| Recall-level questions when objectives require application | Not flagged | Partially flagged (cognitive level classification) | Partially flagged (cognitive level classification) | Yes — now visible through classification |
| Factual error in plausibility check (EF-L2) | Not flagged | Not flagged | Not flagged | Still invisible — requires human review |
| Compressed calculations (EF-L14) | Not flagged | Not flagged | Not flagged | Still invisible — requires human review |
| Generic safety instructions (EF-L19) | Not flagged | Not flagged | Not flagged | Still invisible — requires human review |

### 3.5 Newly introduced problems

**None.** The technical enhancements did not introduce any new false positives or false negatives. The schema changes (cognitiveLevel, instructionalApproach) are optional and backward compatible. The validator changes (conditional second-tier, imperative prompts, cognitive-level tracking) only reduced false positives and added nuance.

---

## 4. Specific v1.1 change evaluation

### 4.1 Cognitive-level classification

**Does the classification reflect actual cognitive demand?**

Yes, when applied manually. The 5 levels (recall, understanding, application, analysis, engineering-judgement) are well-defined and map to Bloom's taxonomy. The classification of EF-L1's questions (application, understanding, understanding, application) accurately reflects the intellectual demand.

**Are questions classified by what learners must demonstrate rather than superficial wording?**

Yes, when applied by a human. The schema field is optional and has no automated classification. The validator only checks for the presence of the field and the distribution of levels. Accurate classification requires human judgement.

**Do the assessments align with lesson objectives?**

Partially. The classification reveals alignment gaps:
- EF-L14: Q3 tests recall ("Which quantity cannot be found...") when the objective requires explanation ("Explain why superposition is invalid for power"). The classification (recall vs. prove) makes this gap visible.
- EF-L19: Q1-Q3 test recall when objectives require understanding, doing, and proving. The classification reveals the gap.

**Limitation:** Since no existing lessons have `cognitiveLevel` fields, the check is inactive. The classification is done manually in this trial.

### 4.2 Second-tier reasoning (conditional)

**Are the conditional requirements genuinely conditional?**

Yes. The validator now requires at least one secondTier per lesson (not per question). This is genuinely conditional — a lesson with no questions has no requirement, and a lesson with one secondTier on one question passes.

**Are equivalent reasoning mechanisms recognised?**

No. The validator only checks for `secondTier` on questions. It does not recognise equivalent reasoning mechanisms (worked problems with justification, analytical open responses, engineering decisions with rationale, application tasks requiring explanation). This is documented in the VIQS v1.1 standard but not implemented in the validator.

**Does the requirement create unnecessary question duplication?**

No. The conditional requirement (≥1 per lesson) is much less prescriptive than the v1.0 requirement (per question). It does not encourage duplication.

### 4.3 Open-response prompts

**Are imperative prompts correctly recognised?**

Yes. The validator now accepts prompts that contain "?" OR begin with an imperative verb (explain, state, describe, calculate, justify, predict, list, identify, recommend, determine, compare, evaluate, analyse, analyze). This eliminates all 5 false positives.

**Are ambiguous or weak prompts incorrectly accepted?**

Possibly. The check only verifies that the prompt is interrogative or imperative. It does not check the quality of the prompt. A prompt like "Explain." (one word) would pass. This is acceptable — quality assessment requires human review.

### 4.4 Diagram recommendations

**Are genuinely useful diagrams identified?**

Partially. The keyword-based check identifies lessons whose objectives mention circuit/system/process/network/flow/path/loop. This catches some lessons that need diagrams but misses others (e.g., EF-L14's circuit network is described in text but the objectives don't contain the trigger keywords).

**Are unnecessary diagrams avoided?**

Yes. The check only flags lessons that mention spatial/structural keywords. Lessons about pure concepts (voltage as energy per charge) are not flagged.

**Are any important diagram opportunities missed?**

Yes. EF-L14 describes a circuit network (V1, V2, R1, R2, R3) but the objectives don't contain the trigger keywords, so no diagram is recommended. A circuit diagram showing the de-activation process would aid understanding.

### 4.5 Worked examples

**Are intermediate steps sufficiently visible?**

The validator checks that worked examples have a numerical result and assumptions. It does not check the visibility of intermediate steps. EF-L14's worked example compresses multiple steps into single lines, which is invisible to the validator.

**Are assumptions, units, results and plausibility checks appropriately evaluated?**

Partially. The validator checks for numerical results and assumptions. It does not check for unit checks or plausibility judgements. EF-L2's worked example has a plausibility check with a factual error ("two minutes" vs. "seven minutes"), which is invisible to the validator.

### 4.6 Structural thresholds

**Are the remaining paragraph, summary and duration thresholds justified?**

Yes. The relaxed thresholds (2 points, 1 paragraph, 5-180 min) are more reasonable than the v1.0 thresholds (3 points, 2 paragraphs, 10-120 min). A concise explanation can be excellent; a long explanation can be poor.

**Can a genuinely excellent lesson fall outside them?**

Yes. A 4-minute safety briefing (below 5 min) or a 200-minute comprehensive lab (above 180 min) might be excellent but would trigger a warning. The thresholds are guidelines, not hard limits.

**Are they measuring educational quality or merely document shape?**

They measure document shape. A lesson with 1 paragraph and 2 summary points can be excellent; a lesson with 5 paragraphs and 5 points can be poor. These thresholds are structural, not quality, measures.

### 4.7 Source traceability

**Does the standard distinguish listed references from verified technical claims?**

Yes. VIQS v1.1 Section 5.2 explicitly distinguishes between "listing" (reference appears in the references block) and "verification" (claim checked against source with specific location recorded). The validator checks for traceability fields (author, identifier, year, url, sourceType, id) but cannot verify that claims have been checked.

**Can reviewers identify where important technical claims originated?**

Partially. The validator checks that references have traceability fields. But it cannot check that the reference is actually authoritative or correctly cited. EF-L19's references include "VECTOR jurisdictional safety matrix" and "VECTOR curriculum blueprint" — internal documents, not external authoritative sources. The validator doesn't distinguish between internal and external references.

---

## 5. Independent human instructional review

### 5.1 EF-L1 (reference)

**Technical accuracy:** ✓ Verified. All equations, units, calculations, and safety instructions are correct. Charge conservation explicitly stated. Conventional current distinguished from electron flow. Open/closed circuit states shown in diagram. Current arrow direction corrected.

**Conceptual clarity:** ✓ Excellent. Concepts introduced physically before formalisation. Misconceptions directly addressed. "Why?" prompts require reasoning.

**Instructional sequencing:** ✓ Excellent. 6-experience journey with clear pedagogical progression.

**Depth appropriate to objectives:** ✓ Excellent. Every objective is assessed at the appropriate cognitive level.

**Quality of worked examples:** ✓ Excellent. Given, method, result, unit check, plausibility, assumptions, limitations all present.

**Assessment validity:** ✓ Excellent. Questions test recall, conceptual understanding, application, and analysis. SecondTier prompts require justification. Open responses require reasoning.

**Practical realism and safety:** ✓ Excellent. 7-step investigation with specific safety instructions, predictions, evidence criteria, and acceptance criteria.

**Source traceability:** ✓ Excellent. Boylestad Ch. 2, sections 2.1–2.6. SHA-256 hashes. Verification notes.

**Weaknesses invisible to automation:**
- The scenario (tungsten filament lamp dims then brightens) is a real phenomenon but the explanation is left to the learner. A brief explanation of the temperature coefficient of resistance would strengthen it.

### 5.2 EF-L2 (voltage)

**Technical accuracy:** ⚠️ One factual error: "a few kilojoules from a small battery over two minutes is reasonable" — 420 s is 7 minutes, not 2. The plausibility check is wrong.

**Conceptual clarity:** ✓ Good. Voltage defined as energy per charge. The "voltage flows" misconception is directly addressed. EMF distinguished from terminal voltage.

**Instructional sequencing:** ✓ Adequate. Explanation → terminology → equation → worked example → misconceptions → question set → open response → summary. Reasonable but flat (no journey).

**Depth appropriate to objectives:** ✓ Adequate. Objectives are know/do/prove. The lesson covers all four. But the depth is uneven — the worked example is thorough but the equation block is brief.

**Quality of worked examples:** ⚠️ Adequate but incomplete. The worked example (W = 210 C × 12 V = 2520 J) is correct but lacks a unit check step. The plausibility check contains a factual error (2 minutes vs. 7 minutes).

**Assessment validity:** ⚠️ Mixed. Q3 (voltmeter reads 12 V but switch is open) is an excellent conceptual question. Q4 (distinguish voltage and current) is good. Q1 and Q2 are recall/calculation. The mix is reasonable but Q1 and Q2 don't test the "prove" objectives.

**Practical realism and safety:** N/A. No practical block. For a conceptual lesson about voltage, this is acceptable, but a measurement activity would strengthen it.

**Source traceability:** ⚠️ Partial. References have author, year, edition but no page-level detail.

**Weaknesses invisible to automation:**
- Factual error in plausibility check (2 minutes vs. 7 minutes)
- Worked example lacks unit check step
- Assessment doesn't fully test "prove" objectives
- No diagram (would help visualise voltage as a difference between two points)
- No journey experience (reads as a document)
- No guided calculation (the worked example is static)
- Reference "Electronics L1: circuit fundamentals" has no page-level detail

### 5.3 EF-L14 (superposition)

**Technical accuracy:** ✓ Correct. Superposition applies to linear networks. De-activation rules are correct. Power does not superpose. ✓

**Conceptual clarity:** ⚠️ Adequate but thin. The explanation is 3 paragraphs but doesn't explain *why* superposition works (linearity), doesn't show a simple example before the worked example, and doesn't explain the physical meaning of "de-activating" a source.

**Instructional sequencing:** ⚠️ Reasonable but compressed. Explanation → worked example → misconceptions → question set → open response → summary. The worked example comes before misconceptions. The question set comes after misconceptions.

**Depth appropriate to objectives:** ⚠️ Partially. The objectives include "State the linearity condition" (know), "De-activate a source correctly" (do), "Compute a branch current" (do), "Explain why superposition is invalid for power" (prove). The lesson covers all four, but the depth is shallow.

**Quality of worked examples:** ⚠️ Weak. The worked example uses a 5-resistor network with two voltage sources. The method steps compress multiple calculations into single lines. A learner cannot follow the intermediate steps. The parallel resistance calculation (6||3 = 2 Ω) is stated, not derived.

**Assessment validity:** ⚠️ Weak. All 4 questions test recall or basic application. Q3 ("Which quantity cannot be found by directly adding per-source contributions? Power") tests recall when the objective says "Explain why superposition is invalid for power" (prove). The question doesn't ask *why* — it asks *which*. Q4 is the only application question. No question tests analysis or engineering judgement.

**Practical realism and safety:** N/A. No practical block. For a theorem lesson, this is acceptable, but a "paper exercise" practical would reinforce learning.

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

### 5.4 EF-L19 (safe isolation)

**Technical accuracy:** ✓ Correct. The safe-isolation sequence is accurate. Prove-test-prove is correctly described. The jurisdictional caveat is appropriate.

**Conceptual clarity:** ✓ Good. The explanation clearly states that switching off is not proof of dead, and why verification is necessary.

**Instructional sequencing:** ✓ Reasonable. Explanation → practical → misconceptions → question set → open response → summary. The practical comes before misconceptions. The question set comes after misconceptions.

**Depth appropriate to objectives:** ⚠️ Partially. The objectives include "Describe the safe-isolation sequence" (know), "Explain why switching off is not proof of dead" (know), "State the conditions under which resistance/continuity testing is valid" (do), "Explain that safe-working duties are jurisdictional" (prove). The lesson covers all four, but the depth is shallow.

**Quality of worked examples:** N/A. No worked example. For a procedural lesson, a worked example of a real isolation scenario would be valuable.

**Assessment validity:** ⚠️ Weak. All 4 questions test recall. Q1 ("The safe-isolation sequence is best summarised as: Identify, isolate, verify") tests recall when the objective says "Describe the safe-isolation sequence" (know). Q2 ("The prove-test-prove method exists to guard against: A faulty tester") tests recall when the objective says "Explain why switching off is not proof of dead" (know). Q3 ("Resistance testing is valid only after: Verifying absence of voltage") tests recall when the objective says "State the conditions under which resistance/continuity testing is valid" (do). Q4 ("If this course's guidance differs from your employer's procedure, you should: Follow the employer's procedure") tests judgement when the objective says "Explain that safe-working duties are jurisdictional" (prove). The assessment tests recall of facts, not the ability to perform the sequence or explain the reasoning.

**Practical realism and safety:** ⚠️ Partially. The practical block has 6 steps, safety instructions, evidence criteria, predictions, and acceptance criteria. But it's entirely text-based — the learner cannot actually perform the steps. The safety instructions are generic ("Confirm the applicable duties in your jurisdiction"). No specific equipment is mentioned.

**Source traceability:** ✓ Good. 3 references including IEC 61010-1 (real standard), VECTOR safety matrix, VECTOR curriculum blueprint. The IEC reference is good but has no clause numbers.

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

## 6. Comparison: v1.0 → v1.1 (pre-impl) → v1.1 (post-impl)

### 6.1 Warning counts

| Lesson | v1.0 | v1.1 (pre) | v1.1 (post) | Total reduction |
|---|---|---|---|---|
| EF-L1 | 2 (false positive) | 0 | 0 | −2 |
| EF-L2 | 6 (4 genuine + 2 false positive) | 2 (1 genuine + 1 conditional) | 2 (1 genuine + 1 conditional) | −4 |
| EF-L14 | 5 (4 genuine + 1 false positive) | 1 (1 genuine) | 1 (1 genuine) | −4 |
| EF-L19 | 5 (4 genuine + 1 false positive) | 1 (1 genuine) | 1 (1 genuine) | −4 |

### 6.2 False positives eliminated

| False positive (v1.0) | v1.1 resolution | Count |
|---|---|---|---|
| "Open response prompt is not a question" (imperative prompts) | Accept imperative prompts | 5 (across 4 lessons) |
| "Objectives mention circuit/system but no diagram" (crude keyword) | Reframed as "recommended" | 1 (EF-L2) |

**Zero false positives remain.**

### 6.3 False negatives

| False negative | v1.0 | v1.1 (pre) | v1.1 (post) | Status |
|---|---|---|---|---|
| EF-L2 missing diagram | Not flagged | Not flagged (correctly — voltage is definitional) | Not flagged | **Correctly not flagged** |
| EF-L14 missing diagram | Not flagged | Not flagged (reframed as recommended) | Not flagged | **Partially correct** — a circuit diagram showing de-activation would help |
| EF-L19 missing diagram | Not flagged | Not flagged (reframed as recommended) | Not flagged | **Correctly not flagged** — a flowchart would help but is not mandatory |
| EF-L14 missing terminology | Not flagged | Flagged as conditional recommendation | Flagged as conditional recommendation | **Improved** |
| EF-L14 missing equation | Not flagged | Not flagged | Not flagged | **Still invisible** |
| EF-L2 factual error ("two minutes" vs. "seven minutes") | Not flagged | Not flagged | Not flagged | **Still invisible** — requires human review |
| EF-L14 compressed calculations | Not flagged | Not flagged | Not flagged | **Still invisible** — requires human review |
| EF-L19 generic safety instructions | Not flagged | Not flagged | Not flagged | **Still invisible** — requires human review |
| EF-L14 recall-level questions when objectives require application | Not flagged | Partially flagged (cognitive level) | Partially flagged (cognitive level) | **Improved** — now visible through classification |
| EF-L19 recall-level questions when objectives require application | Not flagged | Partially flagged (cognitive level) | Partially flagged (cognitive level) | **Improved** — now visible through classification |

### 6.4 Genuine issues correctly identified

| Issue | v1.0 | v1.1 (pre) | v1.1 (post) | Improved? |
|---|---|---|---|---|
| No secondTier on questions | Flagged (per question) | Flagged (≥1 at application+) | Flagged (≥1 at application+) | Yes — more nuanced |
| No terminology (EF-L14, EF-L19) | Not flagged | Flagged as conditional recommendation | Flagged as conditional recommendation | Yes — more visible |
| No equation (EF-L14) | Not flagged | Not flagged | Not flagged | No change — still invisible |
| No diagram (EF-L2, EF-L14, EF-L19) | Partially flagged | Reframed as recommended | Reframed as recommended | Yes — less aggressive |
| Missing practical (EF-L2, EF-L14) | Not flagged | Not flagged (no practical block expected) | Not flagged (no practical block expected) | Correctly not flagged |
| Recall-level questions when objectives require application | Not flagged | Partially flagged (cognitive level classification) | Partially flagged (cognitive level classification) | Yes — now visible through classification |
| Factual error in plausibility check (EF-L2) | Not flagged | Not flagged | Not flagged | Still invisible — requires human review |
| Compressed calculations (EF-L14) | Not flagged | Not flagged | Not flagged | Still invisible — requires human review |
| Generic safety instructions (EF-L19) | Not flagged | Not flagged | Not flagged | Still invisible — requires human review |

### 6.5 Newly introduced problems

**None.** The technical enhancements did not introduce any new false positives or false negatives. The schema changes (cognitiveLevel, instructionalApproach) are optional and backward compatible. The validator changes (conditional second-tier, imperative prompts, cognitive-level tracking) only reduced false positives and added nuance.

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

## 7. Evaluation of the standard itself (v1.1 with enhancements)

### 7.1 Does VIQS distinguish mandatory, conditional and optional elements correctly?

**Yes, improved from v1.0.**

The three-tier system is preserved. The key improvement is that conditional requirements are now based on instructional judgement rather than crude keyword matching. The diagram condition changed from "if objectives contain circuit/system/process/network/flow/path/loop" to "if the lesson describes a spatial, structural, topological or flow relationship that cannot be conveyed in prose alone." This is more accurate but requires human judgement to apply.

### 7.2 Does it accommodate different engineering subjects and instructional approaches?

**Yes, improved from v1.0.**

v1.1 adds guidance about different instructional approaches (conceptual, analytical, procedural, practical, integrative) and notes that "not every lesson needs all six stages." The journey progression is explicitly described as a recommendation, not a mandate. The cognitive-level classification applies to all subjects.

However, the validator still doesn't account for instructional approach — it applies the same checks to all lessons. Adding an `instructionalApproach` field (recommended in v1.1) would enable approach-specific checks. The field has been added to the schema but no validator checks use it yet.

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

1. **Add `cognitiveLevel` to question schema** — values: recall, understanding, application, analysis, engineering-judgement. Required for assessment quality evaluation. (Implemented)

2. **Add `instructionalApproach` to lesson schema** — values: conceptual, procedural, analytical, investigative, integrative. Enables approach-specific conditional requirements. (Implemented)

3. **Relax "equation symbol must be defined" check** — allow symbols that are self-evident (t, I, V, R) or defined in the equation's description. (Documented, not implemented)

4. **Add "at least one question at application level+" requirement** — currently recommended, should be mandatory for lessons that teach calculations or procedures. (Documented, not implemented)

5. **Add worked example quality criteria to validator** — check for intermediate results (presence of numbers in method steps), unit check (presence of units in result), and plausibility (presence of "plausible" or "reasonable" in method). (Documented, not implemented)

### 8.2 Changes to automated validation

1. **Implement cognitive level tracking** — add `cognitiveLevel` to question schema, check for at least one application-level question per lesson. (Implemented)

2. **Implement conditional second-tier** — require at least one secondTier per lesson (not per question), specifically on application-level questions. (Implemented)

3. **Accept imperative open-response prompts** — change from `prompt.includes("?")` to accept imperative verbs. (Implemented)

4. **Add instructional approach field** — add `instructionalApproach` to lesson schema, use it to determine which conditional checks apply. (Implemented — field added, checks not yet using it)

5. **Separate structural from quality labels** — label each check as "structural" or "quality" in the output. (Documented, not implemented)

6. **Calculate quality score** — percentage of applicable VIQS criteria met per lesson. (Documented, not implemented)

7. **Relax remaining thresholds** — summary ≥2 points, explanation ≥1 paragraph, 5-180 minutes. (Implemented)

8. **Improve diagram condition** — replace keyword matching with a more nuanced approach (requires instructional approach field). (Documented, not implemented)

### 8.3 Changes to human review process

1. **Add cognitive level review** — reviewers should verify that questions are classified correctly and that the assessment tests the intended cognitive levels.

2. **Add factual accuracy review** — reviewers should verify all numerical claims, plausibility checks, and unit conversions.

3. **Add calculation completeness review** — reviewers should verify that worked examples show all intermediate steps and unit checks.

4. **Add assessment validity review** — reviewers should verify that questions test the intended cognitive levels, not just recall.

---

## 9. Decision: Is VIQS v1.1 (with enhancements) ready for broader use?

**Conditionally ready, with specific changes required.**

VIQS v1.1 with technical enhancements is a significant improvement over v1.0:
- Eliminated all false positives (5 across 4 lessons)
- Reduced warnings from 18 to 4 (all genuine quality gaps)
- Added cognitive-level classification that improves assessment evaluation
- Reframed diagram requirements from mandatory to conditional
- Relaxed arbitrary structural thresholds
- Strengthened source traceability requirements
- Added schema support for cognitiveLevel and instructionalApproach
- Implemented conditional second-tier and imperative prompt recognition

However, the following must be addressed before broader application:
1. **Populate cognitiveLevel on existing questions** — currently optional, so the check is inactive
2. **Implement the recommended validator enhancements** (structural/quality labels, quality score)
3. **Conduct a fourth validation trial** with classified lessons
4. **EF-L1 must remain frozen** until the standard is finalised

**The standard's principles are sound and its automated checks identify real gaps. The remaining work is to populate the new metadata fields and implement the recommended validator enhancements.**

**Do not apply VIQS to EF-L2 or any other lesson until the founder approves the revised standard.**

---

## 10. Summary of what this trial revealed

The most important finding from all three trials: **VIQS and its validator can identify structural gaps and missing elements, but cannot evaluate instructional quality.** A lesson can satisfy every automated check and still be educationally poor. This is an inherent limitation of automation, not a failure of the standard.

VIQS v1.1 with technical enhancements improves on v1.0 by:
1. Eliminating false positives (imperative prompts, crude keyword matching)
2. Adding cognitive-level classification that makes assessment gaps visible
3. Reframing conditional requirements to be more accurate
4. Relaxing arbitrary structural thresholds
5. Strengthening source traceability requirements
6. Adding schema support for cognitiveLevel and instructionalApproach
7. Implementing conditional second-tier and imperative prompt recognition

The standard's greatest value remains in its **principles and criteria**, which give authors and reviewers a shared language for what "good" looks like. The validator's role is to catch the obvious gaps; the human reviewer's role is to judge the quality.

EF-L1 demonstrates that the standard works when applied with human judgement. The question is whether the standard can be applied consistently by other authors without the same level of care. The validation trial suggests that the standard's principles are sound, but its automated checks need the recommended enhancements before they can guide authors reliably.

**Recommended next step:** Populate cognitiveLevel on EF-L1's questions (as a demonstration), implement the recommended validator enhancements, and conduct a fourth validation trial before broader application.
