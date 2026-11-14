# VECTOR Instructional Quality Standard (VIQS) v1.2

**Version:** 1.2
**Status:** Draft — pending founder approval
**Supersedes:** VIQS v1.1 (2026-11-14)
**Source of authority:** EF-L1, "Charge, Current and the Closed Circuit" (electrical-fundamentals-ef-l1), frozen reference lesson
**Validation basis:** Three validation trials (v1.0, v1.1, v1.1 technical enhancement)
**Scope:** All courses and lessons in the VECTOR programme

---

## 1. Purpose

This standard refines VIQS v1.1 based on three validation trials. The core instructional principles (Section 2 of v1.0) are unchanged. The refinements address:

1. Cognitive-level metadata coverage and objective-assessment alignment
2. Reasoning evidence (replacing rigid second-tier count requirements)
3. Source verification and traceability (four separate checks)
4. Instructional approach evaluation (retaining or removing the field)
5. Four independent quality outcomes (structural, automated quality, human technical, human instructional)

**Core principle (unchanged):** Vector optimises for the quality of knowledge transferred, the learner's ability to apply it, and the technical reliability of everything taught.

---

## 2. Instructional principles (unchanged from v1.0)

All ten principles from VIQS v1.0 Section 2 are preserved. No principle has been weakened or removed.

---

## 3. Mandatory, conditional and optional elements

### 3.1 Mandatory for every lesson (unchanged)

All mandatory elements from v1.0 Section 3.1 are preserved.

### 3.2 Conditional (required when educationally appropriate) (unchanged from v1.1)

All conditional elements from v1.1 Section 3.2 are preserved, including the refined diagram condition.

### 3.3 Optional (unchanged from v1.0)

### 3.4 What must NOT be done (unchanged from v1.1)

---

## 4. Technical accuracy requirements (unchanged from v1.0)

All requirements from v1.0 Section 4 are preserved.

---

## 5. Cognitive-level metadata coverage

### 5.1 Definition

Cognitive level classifies the intellectual task a question requires. It describes what the learner must *do* with their knowledge, not what the question *looks like*.

| Level | Definition | Intellectual task | Example from EF-L1 |
|---|---|---|---|
| **Recall** | Direct factual recall or recognition | Retrieve a fact, definition, or value from memory | "One volt is equivalent to: One joule per coulomb" |
| **Understanding** | Explain, describe, or interpret a concept | Articulate meaning, distinguish concepts, explain relationships | "Conventional current is best described as: The flow of positive charge..." |
| **Application** | Apply a formula or principle to a new situation | Substitute values, compute, predict behaviour in a novel case | "A current of 2.0 A flows for 30 s. What charge has passed?" |
| **Analysis** | Compare, evaluate, or justify a conclusion | Evaluate evidence, identify causes, justify decisions | "Explain why you cannot find the branch's power by adding per-source powers" |
| **Engineering judgement** | Make a decision, assess safety, or recommend an action | Weigh trade-offs, assess risk, recommend under uncertainty | "If this course's guidance differs from your employer's procedure, you should: Follow the employer's procedure" |

### 5.2 Where cognitiveLevel belongs

`cognitiveLevel` is a property of the **assessment question**, not the learning objective or the lesson.

**Rationale:** An objective describes what the learner should be able to do (e.g., "Apply I = Q/t"). A question describes what the learner is asked to do in a specific assessment instance. The same objective can be assessed by questions at different cognitive levels. The classification describes the assessment, not the objective.

The objective's `kind` field (know/do/prove) describes the intended learning outcome. The question's `cognitiveLevel` describes the actual intellectual demand of the assessment. These are related but distinct:

| Objective kind | Typical cognitive levels |
|---|---|
| know | recall, understanding |
| do | application, analysis |
| prove | analysis, engineering judgement |

### 5.3 How cognitive classifications are assigned and reviewed

**Assignment:** The author classifies each question when authoring. The classification must reflect the actual intellectual task, not superficial wording.

**Review:** The classification is reviewed by a human technical reviewer during the lesson review process. The reviewer checks:
- Does the classification match the actual task the question requires?
- Does the assessment test the intended cognitive levels for each objective?
- Are there questions at application level or above for objectives that require application or proof?

**Automated check:** The validator checks that:
- If any question has `cognitiveLevel`, at least one question is at application level or above
- The `cognitiveLevel` value is one of the five allowed values
- The `cognitiveLevel` is not identical to the question text

### 5.4 How missing classifications are detected

The validator reports a warning when:
- A question has no `cognitiveLevel` field (informational, not blocking)
- A lesson has questions but no question at application level or above (when cognitiveLevel is present)
- A lesson's questions are all at recall level when objectives require application or proof

### 5.5 How mismatches between objectives and assessment questions are identified

**Automated:** The validator checks that every objective is assessed by at least one question or open response. It cannot check that the cognitive level of the question matches the cognitive level of the objective.

**Human review:** The reviewer checks that:
- Questions classified as "recall" assess "know" objectives
- Questions classified as "application" or "analysis" assess "do" objectives
- Questions classified as "analysis" or "engineering judgement" assess "prove" objectives
- No objective is assessed only by recall-level questions when the objective requires application or proof

### 5.6 How new questions are prevented from bypassing classification requirements

When VIQS is applied to a lesson (re-reviewed and re-approved under VIQS), all questions must have `cognitiveLevel`. The validator will report a warning for any question without `cognitiveLevel` on a VIQS-approved lesson.

For lessons not yet under VIQS, `cognitiveLevel` is optional. The field is available but not required.

### 5.7 Controlled migration strategy for legacy lessons

1. **Phase 1 (current):** `cognitiveLevel` is optional. Authors can add it when updating lessons. The validator reports its absence as informational.
2. **Phase 2 (after VIQS v1.2 approval):** `cognitiveLevel` becomes required for all new lessons. Existing lessons are not retroactively required to have it.
3. **Phase 3 (during lesson remediation):** When a lesson is re-reviewed under VIQS, all questions must be classified. The classification is reviewed by a human.
4. **Phase 4 (after all lessons are remediated):** `cognitiveLevel` becomes mandatory for all published lessons. The validator fails the gate for any lesson without it.

**Do not blindly assign classifications to existing questions.** Each classification must be reviewed by a human who understands the intellectual task the question requires. Wording alone is insufficient — a question that asks "What is the SI unit of current?" is recall, but a question that asks "A current of 2.0 A flows for 30 s. What charge has passed?" is application, even though both are short questions.

### 5.8 Schema location

`cognitiveLevel` is a property of the question object inside `QuestionSetBlockSchema`. This is the correct location because:
- It classifies the assessment question, not the objective or the lesson
- It is specific to each question (different questions in the same lesson may have different cognitive levels)
- It is independent of the objective's `kind` (know/do/prove)

---

## 6. Reasoning evidence

### 6.1 Replacing rigid second-tier requirements

VIQS v1.0 required a `secondTier` reasoning prompt on every question. VIQS v1.1 made this conditional (at least one per lesson). VIQS v1.2 replaces the rigid count requirement with an evidence-based requirement.

**The requirement is:** Every lesson must provide **reasoning evidence** — evidence that the learner can explain, justify, or reason about the concepts and procedures taught. This evidence can be provided through any of the following mechanisms:

### 6.2 Recognised reasoning mechanisms

| Mechanism | Description | When to use | Example from EF-L1 |
|---|---|---|---|
| **Second-tier prompt** | A "Why?" prompt asking the learner to justify their answer | Application-level questions and above | "Explain why multiplying current by time gives charge." |
| **Worked problem with justification** | A worked example that requires the learner to explain each step | When teaching a calculation or procedure | EF-L1's worked example includes "Why each step is necessary" |
| **Analytical open response** | An open-response question requiring analysis or justification | When assessing understanding at a deeper level | "Explain, using charge and current: (1) what must be true of the conducting loop..." |
| **Engineering decision with rationale** | A scenario or question requiring a decision with supporting reasoning | When assessing engineering judgement | "If this course's guidance differs from your employer's procedure, you should: Follow the employer's procedure" |
| **Application task requiring interpretation** | A task that requires the learner to interpret results or explain findings | When assessing application-level understanding | "Describe the measurements you would take (and in what order) to confirm your explanation" |
| **Multi-step investigation requiring conclusions from evidence** | A practical activity requiring the learner to draw conclusions from their own data | When assessing practical competence | EF-L1's practical: "Record your observations... Explain what this tells you about charge flow" |

### 6.3 Reasoning evidence classification

The validator (or reviewer) classifies each lesson's reasoning evidence as:

| Classification | Definition | Criterion |
|---|---|---|
| **Present** | At least one reasoning mechanism is present and adequate | At least one secondTier prompt, OR at least one open response with reasoning criteria, OR at least one worked example with justification, OR at least one scenario task requiring reasoning, OR at least one practical with evidence interpretation |
| **Insufficient** | Reasoning mechanisms are present but inadequate | Reasoning prompts are trivial or identical to the question; open responses have fewer than 2 criteria; worked examples lack intermediate reasoning; practical evidence criteria are vague |
| **Requires human review** | Automated checks cannot determine adequacy | The quality of reasoning evidence requires pedagogical judgement |

### 6.4 Equivalent reasoning recognition

The validator should recognise equivalent reasoning through:

1. **secondTier prompts** on questions (existing mechanism)
2. **Open responses** with criteria that require reasoning (e.g., "Explain why...", "Justify your conclusion...")
3. **Worked examples** with method steps that include explanations ("Why each step is necessary")
4. **Scenario tasks** with rubrics that require reasoning
5. **Practical blocks** with evidence criteria that require interpretation

The validator should report: "Reasoning evidence: present (via [mechanism])" or "Reasoning evidence: insufficient (no reasoning mechanism found)".

### 6.5 Do not force duplication

If a lesson already assesses reasoning through open responses or scenario tasks, it should not be required to also add secondTier prompts to every question. The secondTier prompt is one mechanism among several, not a mandatory addition to every assessment.

**Rule:** A lesson must have at least one reasoning mechanism. It does not need to have all of them.

---

## 7. Source verification and traceability

### 7.1 Four separate checks

VIQS v1.2 establishes four distinct checks for source verification:

#### Check 1: Reference identification
**What it checks:** Every reference has a title and at least one traceability field (author, identifier, year, url, sourceType, or id).

**Machine-verifiable:** Yes.

**Current implementation:** Already in the validator (Section 10.2D of VIQS v1.1).

#### Check 2: Source accessibility
**What it checks:** Every reference has an access route (`access` field: "open", "licensed", "restricted", or "unavailable").

**Machine-verifiable:** Yes.

**Current implementation:** Already in the validator (warning if no access route).

#### Check 3: Claim-level traceability
**What it checks:** Important technical claims (equations, numerical results, safety instructions, standards references) are traceable to specific locations in source documents (chapter, section, page, table, figure).

**Machine-verifiable:** Partially. The validator can check that references include `pagesOrSections` or `detail` fields. It cannot verify that the specific location is correct.

**Human review required:** Yes. The reviewer must verify that the cited location actually contains the claim.

#### Check 4: Technical verification
**What it checks:** Technical claims have been independently verified (equations checked, numerical results recomputed, safety instructions validated against standards).

**Machine-verifiable:** No.

**Human review required:** Yes. The reviewer must verify that the claim is technically correct and that the verification is documented in `provenance.verificationNotes`.

### 7.2 Traceability hierarchy

| Level | What | Machine-verifiable? | Example |
|---|---|---|---|
| **Level 1: Reference listed** | A reference appears in the references block | Yes | "Introductory Circuit Analysis, Boylestad, 2023" |
| **Level 2: Source accessible** | The reference has an access route | Yes | `access: "licensed"` |
| **Level 3: Claim traceable** | The claim cites a specific location | Partially | `detail: "Chapter 2, sections 2.1–2.6"` |
| **Level 4: Claim verified** | The claim has been checked against the source | No (human) | `verificationNotes: ["Numerical examples recomputed independently"]` |

### 7.3 Requirements

- **Level 1 (reference listed):** Mandatory for every lesson. Validator checks.
- **Level 2 (source accessible):** Mandatory for every reference. Validator checks.
- **Level 3 (claim traceable):** Required for important technical claims (equations, numerical results, safety instructions, standards references). Validator warns if references lack `pagesOrSections` or `detail`.
- **Level 4 (claim verified):** Required for all published lessons. Human review. Validator checks that `verificationNotes` is non-empty.

### 7.4 Internal vs. external sources

Internal VECTOR documents (e.g., "VECTOR jurisdictional safety matrix") are acceptable as references but must be clearly identified as internal. The validator should distinguish between:
- **External authoritative sources** (textbooks, standards, manufacturer documentation) — preferred
- **Internal VECTOR documents** (safety matrix, curriculum blueprint, source register) — acceptable but must be identified as internal

A lesson should have at least one external authoritative source for its core technical claims.

---

## 8. Instructional approach

### 8.1 Field definition

`instructionalApproach` is an optional field on the lesson document that describes how the lesson develops the intended capability.

**Allowed values:**
- `conceptual` — Lesson develops understanding of a concept
- `procedural` — Lesson develops ability to follow a sequence
- `analytical` — Lesson develops ability to apply a method or theorem
- `investigative` — Lesson develops ability to investigate and diagnose
- `integrative` — Lesson combines multiple skills

### 8.2 Does it belong at lesson level?

**Yes, at lesson level.** Most lessons have a single primary instructional approach. A lesson that combines multiple approaches (e.g., an analytical lesson with a practical component) should use `integrative`.

### 8.3 Is it useful for authoring, reviewing, or validation?

**Authoring:** Yes. It helps authors choose the appropriate block types and assessment strategies. A procedural lesson should have a practical block; an analytical lesson should have worked examples and guided calculations.

**Reviewing:** Yes. It helps reviewers evaluate whether the lesson's structure matches its stated approach. A lesson marked "analytical" that has no worked examples or calculations is misaligned.

**Validation:** Partially. The validator could use `instructionalApproach` to determine which conditional checks apply (e.g., analytical lessons should have equations and worked examples; procedural lessons should have practical blocks). But this requires the field to be populated, and no existing lessons have it.

### 8.4 Does it create unnecessary metadata overhead?

**Minimal.** It is a single optional enum field. The overhead is negligible. The value is in enabling approach-specific validation and authoring guidance.

### 8.5 Recommendation

**Retain the field.** It is optional, low-overhead, and useful for authoring and reviewing. It should be required when VIQS is applied to a lesson (re-reviewed and re-approved under VIQS). Until then, it is optional.

The validator should not use `instructionalApproach` for conditional checks until VIQS is applied to a lesson and the field is populated.

---

## 9. Four independent quality outcomes

### 9.1 Structural validation

**What it establishes:**
- The document conforms to the schema
- All required fields are present and correctly typed
- All references resolve
- All objectives are assessed
- No mojibake, duplicates, or placeholders

**What it cannot establish:**
- Technical accuracy of claims
- Quality of explanations
- Appropriateness of diagrams
- Effectiveness of practical activities
- Depth of assessment questions

**Outcome label:** "Structurally valid"

### 9.2 Automated instructional-quality checks

**What it establishes:**
- Presence of recommended elements (terminology, equations, worked examples, diagrams, etc.)
- Assessment quality metadata (hints, misconceptions, secondTier, cognitiveLevel)
- Reference traceability fields
- Provenance completeness
- Structural quality (estimatedMinutes range, title length, summary points, explanation paragraphs)

**What it cannot establish:**
- Technical accuracy of claims
- Quality of explanations
- Appropriateness of diagrams
- Effectiveness of practical activities
- Depth of assessment questions
- Cognitive level accuracy (requires human judgement)

**Outcome label:** "Automated quality checks passed (N warnings)"

### 9.3 Human technical review

**What it establishes:**
- Technical accuracy of all claims, equations, and calculations
- Correctness of diagrams (current directions, polarity, component labels)
- Appropriateness of safety instructions
- Validity of references (authoritative, correctly cited)
- Correctness of numerical results and unit conversions

**What it cannot establish:**
- Pedagogical effectiveness
- Learner engagement
- Clarity of explanations
- Appropriateness of assessment difficulty

**Outcome label:** "Technically reviewed and approved by [reviewer] on [date]"

### 9.4 Human instructional review

**What it establishes:**
- Conceptual clarity and pedagogical soundness
- Instructional sequencing and progression
- Depth appropriate to learning objectives
- Quality of worked examples and explanations
- Assessment validity (cognitive levels, reasoning requirements)
- Practical realism and safety
- Overall instructional effectiveness

**What it cannot establish:**
- Technical accuracy (that's technical review)
- Structural compliance (that's automated validation)

**Outcome label:** "Instructionally reviewed and approved by [reviewer] on [date]"

### 9.5 Publication gate

A lesson is ready for publication when ALL FOUR outcomes are achieved:
1. Structural validation: passed (no errors)
2. Automated instructional-quality checks: passed (zero warnings for VIQS-approved lessons)
3. Human technical review: approved
4. Human instructional review: approved

**Passing automated validation (outcomes 1 and 2) must never be presented as evidence of technical correctness or educational effectiveness (outcomes 3 and 4).**

---

## 10. Course-level and lesson-level acceptance criteria

### 10.1 Course-level criteria (unchanged from v1.0)

All criteria from v1.0 Section 9.1 are preserved.

### 10.2 Lesson-level criteria (refined from v1.1)

**Structural (automated):**
All criteria from v1.1 Section 9.2 are preserved, with the additions:
- [ ] If `cognitiveLevel` is present on any question: at least one question is at application level or above
- [ ] If `instructionalApproach` is present: it is one of the five allowed values
- [ ] If any reference has `verificationStatus: "unverified"`: it has a note explaining why

**Instructional (human review required):**
All criteria from v1.1 Section 9.2 are preserved, with the additions:
- [ ] Cognitive levels are correctly classified (human judgement)
- [ ] At least one reasoning mechanism is present (secondTier, open response, worked example with justification, scenario with rubric, or practical with evidence interpretation)
- [ ] Important technical claims are traceable to specific locations (chapter, section, page, table, figure)
- [ ] Technical claims have been independently verified against sources

---

## 11. Validation strategy

### 11.1 Current validator

Checks: schema, referential integrity, quality (objective coverage, hints, misconceptions, block presence, prerequisites, references, review status, integrity), hygiene (mojibake, duplicates, orphans), and VIQS quality (conditional requirements, technical accuracy, assessment quality, reference quality, provenance, structural quality, conditional quality).

### 11.2 Recommended validator enhancements (future, requires approval)

1. **Cognitive level tracking:** Add `cognitiveLevel` to question schema (done). Validator checks for at least one application-level question (done). Add: check that cognitiveLevel values are consistent with objective kinds.

2. **Reasoning evidence check:** Instead of checking for secondTier on questions, check that at least one reasoning mechanism is present (secondTier, open response with reasoning criteria, worked example with justification, scenario with rubric, practical with evidence interpretation).

3. **Structural/quality separation:** Label each check as "structural" or "quality" in the output.

4. **Quality score:** Calculate a percentage of applicable VIQS criteria met per lesson.

5. **Reference traceability depth:** Check that references with `verificationStatus: "unverified"` have a note explaining why. Check that important references (standards, textbooks) have page/section detail.

6. **Instructional approach:** Use `instructionalApproach` to determine which conditional checks apply.

### 11.3 What the validator must NOT do (unchanged from v1.0)

- The validator must NOT check technical accuracy of claims
- The validator must NOT check diagram correctness
- The validator must NOT check the quality of explanations
- The validator must NOT check the effectiveness of practical activities
- The validator must NOT check the depth of assessment questions
- The validator must NOT check cognitive level accuracy (requires human judgement)

---

## 12. Authoring implications (unchanged from v1.0)

All requirements from v1.0 Section 11 are preserved, with the additions:
- Authors should classify each question by cognitive level
- Authors should include at least one reasoning mechanism per lesson
- Authors should provide page/section-level references for important technical claims
- Authors should distinguish internal VECTOR documents from external authoritative sources
- The quality checklist should include cognitive level and reasoning requirements

---

## 13. Implementation report

### What was created
- `docs/VECTOR_INSTRUCTIONAL_QUALITY_STANDARD_v1.2.md` (this document)

### What changed from v1.1
- Section 5 (NEW): Cognitive-level metadata coverage (assignment, review, detection, mismatch identification, migration strategy)
- Section 6 (NEW): Reasoning evidence (replacing rigid second-tier requirements, recognising equivalent mechanisms, evidence classification)
- Section 7 (ENHANCED): Source verification and traceability (four separate checks, traceability hierarchy, internal vs. external sources)
- Section 8 (NEW): Instructional approach (field definition, location, usefulness, overhead, recommendation)
- Section 9 (NEW): Four independent quality outcomes (structural, automated quality, human technical, human instructional)
- Section 10.2 (REFINED): Lesson-level acceptance criteria (structural vs. instructional separation)
- Section 11.2 (ENHANCED): Recommended validator enhancements
- Section 12 (UPDATED): Authoring implications with new requirements

### What was NOT changed
- No existing lessons were modified
- No schema changes were made in this phase (cognitiveLevel and instructionalApproach were added in the previous phase)
- No validator changes were made in this phase
- EF-L1 remains frozen as the reference lesson
- VIQS v1.0 and v1.1 are preserved as historical records

### Recommended implementation order
1. **Review and approve** VIQS v1.2
2. **Implement validator enhancements** (Section 11.2) — reasoning evidence check, structural/quality labels, quality score
3. **Populate cognitiveLevel** on EF-L1's questions (as a demonstration)
4. **Update authoring specs** with quality checklist and cognitive level guidance
5. **Conduct a fourth validation trial** with classified lessons
6. **Iterate** based on lessons learned
7. **Scale** to remaining lessons only after the standard is proven

### What requires human review (unchanged)
- Technical accuracy of all claims, equations, and calculations
- Quality of explanations and pedagogical approach
- Appropriateness of diagrams and visual explanations
- Effectiveness of practical activities
- Depth and quality of assessment questions
- Overall instructional effectiveness
- Cognitive level accuracy
- Reasoning evidence adequacy

**The validator can check structure. Only a human can check quality.**

---

*This standard is a living document. It will be updated as Vector learns from applying it to additional lessons. EF-L1 remains the frozen reference until a new version is explicitly approved. VIQS v1.0 and v1.1 are preserved as historical records.*
