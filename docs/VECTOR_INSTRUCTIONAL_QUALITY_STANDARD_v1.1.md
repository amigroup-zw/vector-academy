# VECTOR Instructional Quality Standard (VIQS) v1.1

**Version:** 1.1
**Status:** Draft — pending founder approval
**Supersedes:** VIQS v1.0 (2026-11-14)
**Source of authority:** EF-L1, "Charge, Current and the Closed Circuit" (electrical-fundamentals-ef-l1), frozen reference lesson
**Validation basis:** VIQS Validation Trial Report (`docs/VIQS_VALIDATION_TRIAL.md`)
**Scope:** All courses and lessons in the VECTOR programme

---

## 1. Purpose

This standard defines what constitutes an exceptional engineering learning experience in Vector. It is derived from the development and founder approval of EF-L1, the first gold-standard reference lesson, and refined through the VIQS Validation Trial (v1.0 applied to EF-L2, EF-L14, EF-L19).

VIQS v1.0 established the principles and criteria. VIQS v1.1 addresses the false positives, false negatives, and prescriptive requirements identified in the validation trial. The core principles are unchanged. The refinements make the standard more accurate, more flexible, and more honest about what automation can and cannot evaluate.

**Core principle (unchanged):** Vector optimises for the quality of knowledge transferred, the learner's ability to apply it, and the technical reliability of everything taught. Not the number of lessons completed, blocks generated, or content produced.

---

## 2. Instructional principles (unchanged from v1.0)

All ten principles from VIQS v1.0 Section 2 are preserved:

1. Start from a problem, not a definition
2. Teach from first principles
3. Distinguish convention from physics
4. Make predictions before revealing answers
5. Require reasoning, not just recall
6. Distinguish prediction from measurement
7. Make safety explicit and specific
8. Correct misconceptions directly
9. Verify against sources
10. Preserve the learner's reasoning

No principle has been weakened or removed.

---

## 3. Mandatory, conditional and optional elements

### 3.1 Mandatory for every lesson (unchanged)

| Element | Requirement |
|---|---|
| **Explanation** | At least one block introducing the concept from first principles |
| **Summary** | At least one block consolidating what was learned |
| **References** | At least one block with auditable references |
| **Objectives** | At least one objective per lesson, each linked to an assessment |
| **Prerequisites** | At least one prerequisite recorded |
| **Provenance** | Source document IDs, review status, integrity record |
| **Misconceptions** | At least one misconception identified and corrected |
| **Assessment** | At least one questionSet or openResponse that assesses each objective |

### 3.2 Conditional (required when educationally appropriate)

Unchanged from v1.0, with one addition: the condition for "diagram" is now based on instructional judgement, not keyword matching.

| Element | Required when |
|---|---|
| **Terminology** | New symbols, units or technical terms are introduced |
| **Equation** | A mathematical relationship is taught |
| **Worked example** | A calculation or procedure is taught |
| **Diagram** | A spatial, structural, topological or flow relationship is involved that cannot be conveyed clearly in prose alone |
| **Table** | Comparative, sequential or multi-variable data is presented |
| **Practical** | The lesson has a hands-on or investigative component |
| **Scenario** | Transfer to an unfamiliar situation is educationally valuable |
| **Guided calculation** | A formula is taught that the learner must apply |
| **Open response** | The lesson requires justification or prediction |
| **Competency evidence** | The lesson maps to a canonical competency |
| **Second-tier reasoning** | See Section 6.2 |

**Conditional rule:** A lesson that introduces a formula must have a worked example. A lesson that introduces new terminology must have a terminology block. A lesson that involves a circuit, system or process with a spatial or topological relationship must have a diagram. A lesson that teaches a calculation must have a guided calculation or scenario.

### 3.3 Optional (used when they add value)

Unchanged from v1.0.

### 3.4 What must NOT be done

Unchanged from v1.0, with one addition:
- Do not require diagrams simply because a lesson contains words such as "voltage", "current" or "resistance". A diagram is required only when a visual relationship genuinely aids understanding.

---

## 4. Technical accuracy requirements (unchanged from v1.0)

All requirements from v1.0 Section 4 are preserved, including:
- Equations must have defined symbols with units, assumptions, intermediate steps, unit checks, and plausibility judgements
- Diagrams must have accurate aria-labels, captions, correct current directions, polarity markings, and must scale to mobile widths
- Calculations must show formula, substitution, intermediate steps, unit check, and plausibility
- Practical investigations must include objective, steps, safety, evidence, predictions, repeatability, interpretation, acceptance criteria
- Technical claims must be traceable to authoritative sources
- Charge conservation, conventional current vs. electron flow, and open-circuit behaviour must be explicitly stated

---

## 5. Source verification and provenance

### 5.1 Required provenance fields (unchanged from v1.0)

Every lesson document must include:
- `provenance.origin`: "authored" or "migrated"
- `provenance.requiresReview`: boolean
- `provenance.note`: string describing the lesson's origin and status
- `provenance.suppliedMaterials`: array of source documents that contributed
- `provenance.externalSources`: array of external source references
- `provenance.synthesis`: array of strings describing what was synthesised
- `provenance.verificationNotes`: array of strings documenting verification performed
- `references`: array of ReferenceItem with title, and at least one of: author, identifier, year, url, sourceType, id
- `integrity.establishedPrinciples`: array of strings describing verified principles
- `integrity.educationalModels`: array of strings describing simplified models used
- `review.status`: "approved", "submitted", "changes-requested", or "draft"
- `review.reviewer`: string (when approved)
- `review.reviewDate`: string (when approved)

### 5.2 Reference quality (enhanced in v1.1)

References must identify, where available:
- **Author or issuing organisation** (e.g., "Boylestad, R. L.; Olivari, B. A." or "IEC")
- **Publication or document title** (required)
- **Edition or version** (e.g., "13th ed.", "2023")
- **Chapter or section** (e.g., "Chapter 2, sections 2.1–2.6")
- **Page, table, figure or specific document location** (e.g., "Table 2.1", "p. 47")
- **Access route or persistent identifier** (e.g., "open", "licensed", DOI, URL)

**Distinction between listing and verification:** A reference being listed means it appears in the references block. A technical claim being verified means the claim has been checked against the source and the specific location (chapter, section, page, table, figure) is recorded. The validator can check that references have traceability fields. It cannot check that claims have been verified — that requires human review.

### 5.3 Source reconciliation (unchanged from v1.0)

When sources conflict, the conflict must be identified and resolved explicitly. The resolution must be documented. No source may be cited without verification.

---

## 6. Assessment quality and reasoning requirements

### 6.1 Question requirements (refined in v1.1)

Every question must have:
- `question`: string (min 1 character)
- `options`: array of strings (min 2)
- `correctIndex`: non-negative integer
- `explanation`: string (min 1 character) — must explain why the correct answer is correct
- `hints`: array of strings (min 1) — progressive, guiding without giving the answer
- `misconceptions`: record of string → string — must explain why each wrong answer is wrong
- `assesses`: array of objective IDs (min 1) — links question to objective

### 6.2 Cognitive-level classification (NEW in v1.1)

Every question must be classified by cognitive level. Add a `cognitiveLevel` field to the question schema:

| Level | Definition | Example from EF-L1 |
|---|---|---|
| **Recall** | Direct factual recall or recognition | "One volt is equivalent to: One joule per coulomb" |
| **Understanding** | Explain, describe, or interpret a concept | "Conventional current is best described as: The flow of positive charge..." |
| **Application** | Apply a formula or principle to a new situation | "A current of 2.0 A flows for 30 s. What charge has passed?" |
| **Analysis** | Compare, evaluate, or justify a conclusion | "Explain why you cannot find the branch's power by adding per-source powers" |
| **Engineering judgement** | Make a decision, assess safety, or recommend an action | "If this course's guidance differs from your employer's procedure, you should: Follow the employer's procedure" |

**Requirements:**
- Every lesson must have at least one question at **Application** level or above.
- Questions at Application level and above **should** have a `secondTier` reasoning prompt.
- Recall-level questions **do not require** a secondTier prompt. A simple recall question ("What is the SI unit of current?") does not benefit from "Why?"
- The validator should check that at least one question per lesson is at Application level or above.
- The validator should check that at least one question per lesson has a secondTier (not every question).

### 6.3 Second-tier reasoning prompts (refined in v1.1)

**When appropriate:**
- Application-level questions (calculate, predict, apply)
- Analysis-level questions (compare, evaluate, justify)
- Engineering judgement questions (decide, recommend, assess)
- Any question where the correct answer is not obvious from the question text alone

**When unnecessary:**
- Simple recall questions ("What is the SI unit of current?")
- Definition questions ("One volt is equivalent to...")
- Questions where the explanation already provides the reasoning

**Equivalent reasoning assessment:** Reasoning can also be assessed through:
- Open-response questions with evaluation criteria
- Scenario tasks with rubrics
- Practical investigations with evidence criteria
- The `secondTier` prompt is one mechanism, not the only one

### 6.4 Open-response questions (refined in v1.1)

Must have: prompt, assesses (≥1 objective), criteria (≥1), minWords (optional).

**Prompt format:** The prompt must be interrogative or imperative. Valid forms include:
- Questions: "What happens to the current when...?"
- Imperatives: "Explain why...", "List at least two...", "State the physical reason...", "Calculate...", "Justify your conclusion...", "Identify the most likely cause...", "Recommend an appropriate action..."
- Multi-part prompts: "Explain: (1) what must be true; (2) how you would verify; (3) what the result means"

The validator should accept any prompt that contains a question mark OR begins with an imperative verb.

**Criteria:** Must have at least 2 evaluation criteria. Each criterion must be specific enough to evaluate a response.

### 6.5 Assessment alignment (unchanged from v1.0)
- Every objective must be assessed by at least one question or open response.
- Every assessment must reference at least one objective.
- Assessment coverage must be verifiable by machine.

---

## 7. Guided learning journey requirements (unchanged from v1.0)

All requirements from v1.0 Section 7 are preserved, including:
- Journey structure (id, mode, title, purpose, blockIds, learnerTask, exitCriteria)
- Pedagogical progression (hook → concept → derivation → practice → assessment → transfer)
- Not every lesson needs all six stages
- Interactions must serve an identifiable learning objective

**Additional guidance (v1.1):** The journey progression is a recommendation, not a mandate. Different engineering subjects and instructional approaches may use different progressions:
- **Conceptual lessons** (e.g., voltage, current): hook → concept → derivation → practice → assessment → transfer
- **Analytical lessons** (e.g., superposition, nodal analysis): problem → method → worked example → practice → assessment
- **Procedural lessons** (e.g., safe isolation): scenario → sequence → practice → assessment → transfer
- **Practical lessons** (e.g., laboratory): introduction → equipment → procedure → measurement → analysis → results

The validator should not enforce a specific journey structure. It should check that if experiences exist, they have the required fields.

---

## 8. Evaluation criteria for specific element types (refined from v1.0)

### 8.1 Diagrams (refined)

| Criterion | Requirement |
|---|---|
| Technical accuracy | Current directions, voltage polarities, component labels must be correct |
| Clarity | Must be readable at mobile widths (360px+) |
| Accessibility | Must have `aria-label` and `caption` |
| Relevance | Must directly support a learning objective |
| Completeness | Must show all elements mentioned in the accompanying text |
| **Open/closed states** | Where a lesson discusses circuit states, the diagram should show both |
| **Ammeter placement** | Where measurement is discussed, the diagram should show correct placement |

**When a diagram is mandatory:** The lesson describes a spatial, structural, topological or flow relationship that cannot be conveyed clearly in prose alone. Examples: circuit topology, system architecture, physical layout, process flow.

**When a diagram is strongly recommended:** The lesson involves a circuit, system, or process but the relationship is simple enough to describe in prose. A diagram would help but is not essential.

**When a diagram adds little value:** The lesson is purely conceptual or mathematical with no spatial component. Examples: defining voltage as energy per charge, explaining the superposition principle.

### 8.2 Calculations (unchanged from v1.0)

All requirements from v1.0 Section 8.2 are preserved.

### 8.3 Practical investigations (unchanged from v1.0)

All requirements from v1.0 Section 8.3 are preserved.

### 8.4 Interactive elements (unchanged from v1.0)

All requirements from v1.0 Section 8.4 are preserved.

### 8.5 Worked examples (new in v1.1)

| Criterion | Requirement |
|---|---|
| **Given** | Must state all known values with units |
| **Method** | Must show each step with explanation of why the step is taken |
| **Intermediate results** | Must show all intermediate calculations, not just the final answer |
| **Result** | Must state the final answer with units |
| **Unit check** | Must verify that units reduce correctly |
| **Plausibility** | Must judge whether the result is reasonable |
| **Assumptions** | Must state any assumptions made |
| **Limitations** | Should state limitations of the method or result |

---

## 9. Course-level and lesson-level acceptance criteria (refined from v1.0)

### 9.1 Course-level criteria (unchanged from v1.0)

All criteria from v1.0 Section 9.1 are preserved.

### 9.2 Lesson-level criteria (refined in v1.1)

A lesson is ready for publication when:

**Structural (automated):**
- [ ] Passes the content gate (schema, references, quality, hygiene)
- [ ] Has at least one objective per learning outcome
- [ ] Every objective is assessed by at least one question or open response
- [ ] Has at least one explanation block
- [ ] Has at least one summary block
- [ ] Has at least one references block
- [ ] Has at least one misconception block
- [ ] Has at least one questionSet or openResponse
- [ ] All questions have hints (≥1) and misconception feedback (≥1)
- [ ] At least one question has a secondTier reasoning prompt (not every question)
- [ ] All questions assess at least one objective
- [ ] At least one question is at Application level or above
- [ ] Has prerequisites recorded
- [ ] Has document-level references
- [ ] Has provenance with source IDs
- [ ] Has integrity records (established principles, educational models)
- [ ] Has review status "approved" with reviewer and date
- [ ] If it introduces a formula: it has a worked example
- [ ] If it introduces new terminology: it has a terminology block
- [ ] If it has a circuit/system/process with a spatial relationship: it has a diagram
- [ ] If it teaches a calculation: it has a guided calculation or scenario
- [ ] If it has safety-critical content: it has a practical block with safety

**Instructional (human review required):**
- [ ] Technical accuracy verified against sources
- [ ] Equations, units, and calculations independently checked
- [ ] Diagrams are technically correct and readable
- [ ] Explanations are clear and pedagogically sound
- [ ] Worked examples show intermediate steps and unit checks
- [ ] Assessment questions test the intended cognitive levels
- [ ] Practical activities are realistic and safe
- [ ] Source traceability is sufficient (page/section level)
- [ ] Overall instructional effectiveness evaluated by a human reviewer

### 9.3 What "passing" means (unchanged from v1.0)

A lesson that passes the content gate is **structurally valid**. It is not necessarily **instructionally ready**. The content gate checks structure. Human review checks quality.

---

## 10. Validation strategy

### 10.1 Current validator (`build/validate-content.mjs`)

Checks: schema, referential integrity, quality (objective coverage, hints, misconceptions, block presence, prerequisites, references, review status, integrity), hygiene (mojibake, duplicates, orphans), and VIQS quality (conditional requirements, technical accuracy, assessment quality, reference quality, provenance, structural quality, conditional quality).

### 10.2 Implemented VIQS quality checks

All VIQS checks are reported as **warnings** (not errors) so that existing content passes the gate while quality gaps are visible. When VIQS is applied to a lesson, all warnings should be zero.

**A. Conditional block requirements (warnings)**
- If a lesson has an `equation` block → warn if no `workedExample` block
- If a lesson has a `guidedCalculation` block → warn if no `recompute` expression or `numericAnswer`
- If a lesson has a `practical` block → warn if no `safety` instructions or `evidence` criteria
- If a lesson has a `diagram` block → warn if no meaningful caption

**B. Technical accuracy checks (warnings)**
- Every equation's symbol should be defined in a terminology block or description
- Every equation should have a unit
- Every worked example should have a numerical result
- Every worked example should state assumptions

**C. Assessment quality checks (warnings)**
- Every question should have a `secondTier` reasoning prompt (recommended, not mandatory)
- Every question should have at least 2 progressive hints
- Open response should have at least 2 evaluation criteria
- Open response prompt should be interrogative or imperative (not just contain "?")

**D. Reference quality checks (warnings)**
- Every reference should have a traceability field (author, identifier, year, url, sourceType or id)
- Every reference should have an access route

**E. Provenance checks (problems)**
- Every lesson must have provenance information (note, synthesis, suppliedMaterials or externalSources)
- `requiresReview` must be explicitly set

**F. Structural quality checks (warnings)**
- `estimatedMinutes` should be between 5 and 180
- Title should be ≤ 80 characters
- Summary should have at least 2 points
- Explanation should have at least 1 paragraph

**G. Conditional quality (warnings)**
- If objectives mention circuit/system/process/network/flow/path/loop → recommend a diagram
- If lesson has equation but no terminology → recommend terminology block

### 10.3 Recommended validator enhancements (future)

The following enhancements are recommended but not yet implemented:

1. **Cognitive level tracking:** Add `cognitiveLevel` to the question schema (recall, understanding, application, analysis, engineering-judgement). The validator should check that at least one question per lesson is at application level or above.

2. **Conditional secondTier:** Change from "every question must have secondTier" to "at least one question per lesson at application level or above should have secondTier."

3. **Imperative prompt acceptance:** Change the open response prompt check from `prompt.includes("?")` to accept imperative prompts (explain, state, describe, calculate, justify, predict, list, identify).

4. **Instructional approach field:** Add `instructionalApproach` to the lesson schema (conceptual, procedural, analytical, investigative, integrative). Different approaches have different conditional requirements.

5. **Quality score:** Calculate a percentage of applicable VIQS criteria met per lesson. Report it in the validator output.

6. **Separate structural from quality checks in output:** Label each check as "structural" or "quality" so authors know what is machine-verifiable vs. what requires human review.

7. **Reference traceability depth:** Check that references with `verificationStatus: "unverified"` have a note explaining why.

### 10.4 What the validator must NOT do (unchanged from v1.0)

- The validator must NOT check technical accuracy of claims (requires human review)
- The validator must NOT check diagram correctness (requires visual review)
- The validator must NOT check the quality of explanations (requires pedagogical judgement)
- The validator must NOT check the effectiveness of practical activities (requires domain expertise)
- The validator must NOT check the depth of assessment questions (requires cognitive level analysis by a human)

These are checked by **human technical review**, not automation.

---

## 11. Authoring implications (unchanged from v1.0)

All requirements from v1.0 Section 11 are preserved, with the additions:
- Authors should classify each question by cognitive level
- Authors should include at least one secondTier prompt per lesson (not per question)
- Authors should use imperative prompts for open-response questions where appropriate
- The quality checklist should include the new cognitive level and reasoning requirements

---

## 12. Implementation report

### What was created
- `docs/VECTOR_INSTRUCTIONAL_QUALITY_STANDARD_v1.1.md` (this document)

### What changed from v1.0
See `docs/VIQS_V1_1_CHANGELOG.md` for a complete traceability table.

### What was NOT changed
- No existing lessons were modified
- No schema changes were made (cognitiveLevel and instructionalApproach are recommended but not yet added)
- No validator changes were made (the recommended enhancements in Section 10.3 are documented but not implemented)
- EF-L1 remains frozen as the reference lesson
- The VIQS v1.0 document is preserved as a historical record

### Recommended implementation order
1. **Review and approve** VIQS v1.1
2. **Implement validator enhancements** (Section 10.3) — add cognitiveLevel, conditional secondTier, imperative prompt acceptance
3. **Update authoring specs** with quality checklist and cognitive level guidance
4. **Apply VIQS v1.1 to EF-L2** as the second reference lesson
5. **Conduct a second validation trial** with 3 more lessons
6. **Iterate** based on lessons learned
7. **Scale** to remaining lessons only after the standard is proven

### What requires human review (unchanged)
- Technical accuracy of all claims, equations, and calculations
- Quality of explanations and pedagogical approach
- Appropriateness of diagrams and visual explanations
- Effectiveness of practical activities
- Depth and quality of assessment questions
- Overall instructional effectiveness

**The validator can check structure. Only a human can check quality.**

---

*This standard is a living document. It will be updated as Vector learns from applying it to additional lessons. EF-L1 remains the frozen reference until a new version is explicitly approved. VIQS v1.0 is preserved as a historical record.*
