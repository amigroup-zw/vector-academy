# VECTOR Instructional Quality Standard (VIQS)

**Version:** 1.0
**Status:** Active — EF-L1 frozen as reference lesson
**Source of authority:** EF-L1, "Charge, Current and the Closed Circuit" (electrical-fundamentals-ef-l1)
**Scope:** All courses and lessons in the VECTOR programme

---

## 1. Purpose

This standard defines what constitutes an exceptional engineering learning experience in Vector. It is derived from the development and founder approval of EF-L1, the first gold-standard reference lesson.

EF-L1 is the **frozen reference**. Every future lesson is measured against it. The standard is not a checklist of block types — it is a set of principles about how technical knowledge is transferred, verified, and made usable by a learner.

**Core principle:** Vector optimises for the quality of knowledge transferred, the learner's ability to apply it, and the technical reliability of everything taught. Not the number of lessons completed, blocks generated, or content produced.

---

## 2. Instructional principles (demonstrated by EF-L1)

### 2.1 Start from a problem, not a definition

Every lesson opens with a real engineering situation that creates a reason to learn. The learner encounters a symptom, a question or a decision point before receiving the formal concept.

**EF-L1 example:** "A 12 V lamp will not light. Nothing is visibly burned, and you are not given the answer."

### 2.2 Teach from first principles

Concepts are introduced physically before they are formalised mathematically. The learner understands what a quantity *is* before learning its symbol and unit.

**EF-L1 example:** Charge is introduced as "a fundamental property of matter" with the elementary charge value before I = Q/t is stated.

### 2.3 Distinguish convention from physics

Where a convention (conventional current, sign conventions, reference directions) is not a physical law, say so explicitly. Never let the learner mistake a convention for a fact.

**EF-L1 example:** "Conventional current is defined as the flow of positive charge... This is a convention; both descriptions predict the same circuit behaviour."

### 2.4 Make predictions before revealing answers

The learner states what they expect before seeing the result. This creates cognitive engagement and exposes misconceptions.

**EF-L1 example:** "Predict what the ammeter will read before you look" (practical investigation, step 2).

### 2.5 Require reasoning, not just recall

Assessment questions must require the learner to explain *why*, not just select *what*. Every question carries a "Why?" prompt that asks for justification.

**EF-L1 example:** "Explain in your own words why the other options are wrong, not just why the correct one is right."

### 2.6 Distinguish prediction from measurement

In practical activities, the learner records what they *predict* before measuring, then compares. This develops scientific discipline.

**EF-L1 example:** The results table has separate columns for "Predicted current (A)" and "Measured current (A)".

### 2.7 Make safety explicit and specific

Safety instructions must be specific to the activity, not generic. They must state what to do, what not to do, and why.

**EF-L1 example:** "Do not connect the ammeter directly across the battery terminals — this creates a short circuit and can damage the meter or the source."

### 2.8 Correct misconceptions directly

Common errors are named explicitly and corrected with the physical reason, not just the right answer.

**EF-L1 example:** "Current is 'used up' as it flows through a load" → "Charge is conserved, so what enters a load also leaves it."

### 2.9 Verify against sources

Every technical claim must be traceable to an authoritative source. References must include enough detail to be located and checked (title, edition, year, chapter/section).

**EF-L1 example:** "Introductory Circuit Analysis, Boylestad, 13th ed., ISBN 978-0-13-759411-5, 2023. Chapter 2, sections 2.1–2.6."

### 2.10 Preserve the learner's reasoning

Open-response questions and predictions are captured, not just scored. The learner's own words are the evidence of understanding.

---

## 3. Mandatory, conditional and optional elements

### 3.1 Mandatory for every lesson

These elements must be present in every published lesson document. The validator enforces them.

| Element | Requirement | Rationale |
|---|---|---|
| **Explanation** | At least one block introducing the concept from first principles | Learners need a physical model before formalisation |
| **Summary** | At least one block consolidating what was learned | Consolidation aids retention |
| **References** | At least one block with auditable references | Technical claims must be traceable |
| **Objectives** | At least one objective per lesson, each linked to an assessment | Every lesson must have a stated purpose and demonstrable outcome |
| **Prerequisites** | At least one prerequisite recorded | Learning is cumulative |
| **Provenance** | Source document IDs, review status, integrity record | Content must be auditable |
| **Misconceptions** | At least one misconception identified and corrected | Common errors must be addressed |
| **Assessment** | At least one questionSet or openResponse that assesses each objective | Every objective must be demonstrable |

### 3.2 Conditional (required when educationally appropriate)

These elements are required when the lesson's content warrants them. The validator checks for their presence based on lesson characteristics, not blindly.

| Element | Required when | Rationale |
|---|---|---|
| **Terminology** | New symbols, units or technical terms are introduced | Learners need precise definitions |
| **Equation** | A mathematical relationship is taught | Formulae must be formally introduced with units |
| **Worked example** | A calculation or procedure is taught | Theory must be demonstrated with numbers |
| **Diagram** | A spatial, structural or flow relationship is involved | Visual explanations reduce cognitive load |
| **Table** | Comparative, sequential or multi-variable data is presented | Structured data is easier to read than prose |
| **Practical** | The lesson has a hands-on or investigative component | Practical competence must be developed |
| **Scenario** | Transfer to an unfamiliar situation is educationally valuable | Application tests understanding |
| **Guided calculation** | A formula is taught that the learner must apply | Interactive practice reinforces learning |
| **Open response** | The lesson requires justification or prediction | Reasoning must be captured |
| **Competency evidence** | The lesson maps to a canonical competency | Competence must be traceable |
| **Second-tier reasoning** | A question has a non-obvious correct answer | "Why?" prompts reveal understanding |

**Conditional rule:** A lesson that introduces a formula must have a worked example. A lesson that introduces new terminology must have a terminology block. A lesson that involves a circuit, system or process must have a diagram. A lesson that teaches a calculation must have a guided calculation or scenario.

### 3.3 Optional (used when they add value)

| Element | When to use |
|---|---|
| **Datasheet** | When manufacturer documentation is relevant |
| **Experiment** | When interactive exploration improves understanding |
| **Simulation** | When a model-based investigation is valuable |
| **Circuit** | When a circuit topology needs to be rendered interactively |
| **Rubric** | When a scenario task needs explicit performance criteria |
| **Provenance report** | When source integrity needs detailed documentation |

### 3.4 What must NOT be done

- Do not add blocks simply to satisfy a checklist. Every element must serve a learning purpose.
- Do not require every block type in every lesson. A safety lesson does not need an equation. A calculation lesson does not need a practical.
- Do not equate passing automated validation with instructional approval. Validation checks structure; human review checks quality.

---

## 4. Technical accuracy requirements

### 4.1 Equations
- Every equation must have defined symbols with units.
- Every equation must state its assumptions (when they exist).
- Every numerical example must be independently verifiable.
- Units must be carried through every calculation step.
- Intermediate results must be shown, not just the final answer.
- The final answer must be interpreted in engineering terms (is it plausible? what does it mean?).

### 4.2 Diagrams
- Every diagram must have an accurate `aria-label` describing what it shows.
- Every diagram must have a caption explaining its purpose.
- Current directions, voltage polarities, and component labels must be technically correct.
- Conventional current must be distinguished from electron flow where relevant.
- Open and closed circuit states must be visually distinguishable.
- Diagrams must scale to the viewport without losing readability.

### 4.3 Calculations
- Every calculation must show the formula, substitution, intermediate steps, unit check, and plausibility judgement.
- Guided calculations must recompute from learner inputs (not just check against a fixed answer).
- Tolerance must be specified for numerical answers.
- The learner must be able to change inputs and see the effect on the result.

### 4.4 Practical investigations
- Must include: objective, steps, safety, evidence criteria, predictions, acceptance criteria.
- Safety instructions must be specific to the activity (not generic).
- Predictions must be recorded before measurements.
- Must distinguish physical laboratory activities from simulations.
- Must specify equipment ratings, supply arrangements, and correct instrument connections.
- Must warn against dangerous connections (e.g., ammeter across source).
- Must include repeatability verification (multiple trials).

### 4.5 Technical claims
- Every technical claim must be traceable to an authoritative source.
- Established principles, engineering assumptions, and illustrative examples must be distinguished.
- No numerical results, references, or engineering conclusions may be invented.
- Where a source cannot be verified, the content must be marked "unreviewed."

---

## 5. Source verification and provenance

### 5.1 Required provenance fields
Every lesson document must include:
- `provenance.origin`: "authored" or "migrated"
- `provenance.requiresReview`: boolean
- `provenance.note`: string describing the lesson's origin and status
- `provenance.suppliedMaterials`: array of source documents that contributed (with source, documentId, sha256, pagesOrSections, contribution)
- `provenance.externalSources`: array of external source references
- `provenance.synthesis`: array of strings describing what was synthesised
- `provenance.verificationNotes`: array of strings documenting verification performed
- `references`: array of ReferenceItem with title, and at least one of: author, identifier, year
- `integrity.establishedPrinciples`: array of strings describing verified principles
- `integrity.educationalModels`: array of strings describing simplified models used
- `review.status`: "approved", "submitted", "changes-requested", or "draft"
- `review.reviewer`: string (when approved)
- `review.reviewDate`: string (when approved)

### 5.2 Reference quality
- References must include: title (required), and at least one of author, identifier, or year.
- References should include: edition, publisher, access route, verification status.
- References should include page/section-level detail where verifiable.
- References must be verifiable: a reviewer must be able to locate and check them.

### 5.3 Source reconciliation
- When sources conflict, the conflict must be identified and resolved explicitly.
- The resolution must be documented (which source was preferred and why).
- No source may be cited without verification.

---

## 6. Assessment quality and reasoning requirements

### 6.1 Question requirements
- Every question must have: question text, options (≥2), correctIndex, explanation, hints (≥1), misconceptions (≥1), assesses (≥1 objective).
- Every question must have a `secondTier` reasoning prompt that asks the learner to justify their answer.
- Hints must be progressive: they guide without giving the answer.
- Misconception feedback must explain *why* the wrong answer is wrong, not just state that it is wrong.
- Explanations must explain *why* the correct answer is correct.

### 6.2 Cognitive levels
Questions should assess multiple cognitive levels:
- **Recall/recognition**: direct factual questions
- **Conceptual understanding**: "why" and "what does this mean" questions
- **Application**: "calculate" and "predict" questions
- **Analysis**: "compare", "evaluate", "justify" questions
- **Engineering judgement**: "what would you do" and "is this safe" questions

### 6.3 Open-response questions
- Must have: prompt, assesses (≥1 objective), criteria (≥1), minWords (optional).
- Criteria must be specific enough to evaluate a response.
- The prompt must require reasoning, not just recall.

### 6.4 Assessment alignment
- Every objective must be assessed by at least one question or open response.
- Every assessment must reference at least one objective.
- Assessment coverage must be verifiable by machine (the validator checks this).

---

## 7. Guided learning journey requirements

### 7.1 Journey structure
A journey is a sequence of experiences, each with:
- `id`: unique identifier
- `mode`: one of concept, derivation, worked-problem, simulation, laboratory, case-study, design-challenge, fault-finding, assessment, competency
- `title`: descriptive title
- `purpose`: why this experience exists
- `blockIds`: array of block IDs that make up this experience
- `learnerTask`: what the learner should do
- `exitCriteria`: array of criteria for completing this experience

### 7.2 Journey progression
Every journey must follow a pedagogical progression:
1. **Hook/Problem** — create a reason to learn (fault-finding, case-study, or scenario)
2. **Concept** — build the mental model (explanation, terminology, diagram)
3. **Derivation** — formalise the mathematics (equation, guided calculation)
4. **Practice** — apply with support (worked example, guided calculation)
5. **Assessment** — test understanding (knowledge checks with reasoning)
6. **Transfer** — apply to a new situation (scenario, open response)

Not every lesson needs all six stages. Short lessons may have fewer. But every lesson must have at least a concept stage and an assessment stage.

### 7.3 Interaction requirements
- Interactions must serve an identifiable learning objective.
- Do not turn every paragraph into an interaction.
- Interactive elements must provide meaningful feedback, not just "correct/incorrect."
- Guided calculations must recompute from learner inputs.
- Predictions must be recorded before measurements in practical activities.

---

## 8. Evaluation criteria for specific element types

### 8.1 Diagrams
| Criterion | Requirement |
|---|---|
| Technical accuracy | Current directions, voltage polarities, component labels must be correct |
| Clarity | The diagram must be readable at mobile widths (360px+) |
| Accessibility | Must have `aria-label` and `caption` |
| Relevance | Must directly support a learning objective |
| Completeness | Must show all elements mentioned in the accompanying text |

### 8.2 Calculations
| Criterion | Requirement |
|---|---|
| Formula | Must be stated with defined symbols and units |
| Substitution | Must show values substituted into the formula |
| Intermediate steps | Must show all intermediate results |
| Unit check | Must verify that units reduce correctly |
| Plausibility | Must judge whether the result is reasonable |
| Interactivity | Guided calculations must recompute from learner inputs |

### 8.3 Practical investigations
| Criterion | Requirement |
|---|---|
| Objective | Must state what the learner will learn |
| Steps | Must be specific, numbered, and actionable |
| Safety | Must be specific to the activity (not generic) |
| Equipment | Must specify ratings, ranges, and connections |
| Predictions | Must be recorded before measurements |
| Evidence | Must specify what to record |
| Repeatability | Must include multiple trials |
| Interpretation | Must require the learner to explain results |
| Acceptance criteria | Must define what constitutes completion |

### 8.4 Interactive elements
| Criterion | Requirement |
|---|---|
| Purpose | Must serve an identifiable learning objective |
| Feedback | Must explain why answers are correct or incorrect |
| Hints | Must be progressive (guide without giving the answer) |
| Misconception feedback | Must address the specific misconception, not just state "wrong" |
| Recompute | Guided calculations must recompute from learner inputs |
| Accessibility | Must be keyboard-accessible and screen-reader compatible |

---

## 9. Course-level and lesson-level acceptance criteria

### 9.1 Course-level criteria
A course is ready for publication when:
- [ ] All lessons pass the content gate (schema, references, quality, hygiene)
- [ ] All objectives are assessed across the course
- [ ] All lessons have at least one diagram where a visual relationship exists
- [ ] All lessons that introduce formulae have worked examples
- [ ] All lessons that introduce new terminology have terminology blocks
- [ ] All safety-critical lessons have practical blocks with safety instructions
- [ ] All lessons have misconception blocks
- [ ] All questions have progressive hints and misconception feedback
- [ ] All questions have secondTier reasoning prompts
- [ ] All lessons have auditable references with page/section detail
- [ ] All lessons have provenance records
- [ ] All lessons have review status "approved" with reviewer and date
- [ ] At least one lesson has a journey experience (reference lesson)
- [ ] The course has a syllabus with numbered modules, topics, and dependencies

### 9.2 Lesson-level criteria
A lesson is ready for publication when:
- [ ] It passes the content gate
- [ ] It has at least one objective per learning outcome
- [ ] Every objective is assessed by at least one question or open response
- [ ] It has at least one explanation block
- [ ] It has at least one summary block
- [ ] It has at least one references block
- [ ] It has at least one misconception block
- [ ] It has at least one questionSet or openResponse
- [ ] All questions have hints (≥1) and misconception feedback (≥1)
- [ ] All questions have secondTier reasoning prompts
- [ ] All questions assess at least one objective
- [ ] It has prerequisites recorded
- [ ] It has document-level references
- [ ] It has provenance with source IDs
- [ ] It has integrity records (established principles, educational models)
- [ ] It has review status "approved" with reviewer and date
- [ ] If it introduces a formula: it has a worked example
- [ ] If it introduces new terminology: it has a terminology block
- [ ] If it involves a circuit/system/process: it has a diagram
- [ ] If it teaches a calculation: it has a guided calculation or scenario
- [ ] If it has safety-critical content: it has a practical block with safety
- [ ] It has been reviewed by a human technical reviewer

### 9.3 What "passing" means
A lesson that passes the content gate is **structurally valid**. It is not necessarily **instructionally ready**. The content gate checks:
- Schema compliance
- Referential integrity
- Objective-assessment linkage
- Presence of hints and misconception feedback
- Presence of explanation, summary, references
- Absence of mojibake

The content gate does NOT check:
- Technical accuracy of claims
- Quality of explanations
- Appropriateness of diagrams
- Effectiveness of practical activities
- Depth of assessment questions
- Quality of reasoning prompts

These require **human technical review**. A lesson passing the gate is a necessary but not sufficient condition for publication.

---

## 10. Validation strategy

### 10.1 Current validator (`build/validate-content.mjs`)
Checks: schema, referential integrity, quality (objective coverage, hints, misconceptions, block presence, prerequisites, references, review status, integrity), hygiene (mojibake, duplicates, orphans).

### 10.2 Implemented validator enhancements

The following VIQS quality checks have been added to `build/validate-content.mjs` as a new section (Section 5: VIQS QUALITY). They are reported as **warnings** (not errors) so that existing content passes the gate while quality gaps are visible. When VIQS is applied to a lesson, all warnings should be zero.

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
- Every question should have a `secondTier` reasoning prompt
- Every question should have at least 2 progressive hints
- Open response should have at least 2 evaluation criteria
- Open response prompt should be a question (contain "?")

**D. Reference quality checks (warnings)**
- Every reference should have a traceability field (author, identifier, year, url, sourceType or id)
- Every reference should have an access route

**E. Provenance checks (problems)**
- Every lesson must have provenance information (note, synthesis, suppliedMaterials or externalSources)
- `requiresReview` must be explicitly set

**F. Structural quality checks (warnings)**
- `estimatedMinutes` should be between 10 and 120
- Title should be ≤ 80 characters
- Summary should have at least 3 points
- Explanation should have at least 2 paragraphs

**G. Conditional quality (warnings)**
- If objectives mention circuit/system/process/network → recommend a diagram
- If lesson has equation but no terminology → recommend terminology block

### 10.3 Recommended validator enhancements (future)

Add the following checks in a future iteration:

**A. Conditional block requirements**
- If a lesson has an `equation` block → require a `workedExample` block
- If a lesson has new terminology (terminology block) → require at least 3 terms
- If a lesson mentions "circuit", "system", "process", "network" in its objectives → require a `diagram` block
- If a lesson has a `guidedCalculation` block → require `recompute` expression and `numericAnswer`
- If a lesson has a `practical` block → require `safety` array (≥1 item) and `evidence` array (≥1 item)

**B. Technical accuracy checks**
- Every equation's `symbol` must be defined in a terminology block or the equation's `description`
- Every equation's `unit` must be a recognised SI unit or common engineering unit
- Every worked example's `result` must contain a number with units
- Every guided calculation's `numericAnswer` must match `recompute` evaluated with default inputs (within tolerance)

**C. Assessment quality checks**
- Every question's `secondTier` must be non-empty and not identical to the question text
- Every question's `misconceptions` must have at least one entry
- Every question's `hints` must have at least 2 entries (progressive)
- Open response `criteria` must have at least 2 entries
- Open response `prompt` must contain a question mark (it must be a question, not a statement)

**D. Reference quality checks**
- Every reference must have: title, and at least one of author/identifier/year
- References with `verificationStatus: "unverified"` must have a note explaining why
- Every lesson must have at least one reference with `access: "open"` or `access: "licensed"`

**E. Provenance checks**
- `provenance.sourceIds` must be non-empty
- `provenance.requiresReview` must be boolean
- If `requiresReview` is false, `review.status` must be "approved"
- `integrity.establishedPrinciples` must have at least one entry
- `integrity.educationalModels` must have at least one entry

**F. Structural quality checks**
- `estimatedMinutes` must be between 10 and 120
- `estimatedMinutes` must be consistent with content volume (roughly 1 minute per 100 characters of block content, ±50%)
- Lesson title must be ≤ 80 characters
- Summary block must have at least 3 points
- Explanation blocks must have at least 2 paragraphs

### 10.3 What the validator must NOT do
- The validator must NOT check technical accuracy of claims (requires human review)
- The validator must NOT check diagram correctness (requires visual review)
- The validator must NOT check the quality of explanations (requires pedagogical judgement)
- The validator must NOT check the effectiveness of practical activities (requires domain expertise)

These are checked by **human technical review**, not automation.

---

## 11. Authoring implications

### 11.1 Authoring specifications
The authoring specs in `content/authoring/*.spec.json` must be updated to:
- Include the new optional fields (secondTier, recompute, numericAnswer, etc.)
- Document the conditional requirements
- Provide examples of high-quality blocks (from EF-L1)
- Include a quality checklist for authors

### 11.2 Content pipeline
The builder (`build/build-courses.mjs`) must:
- Validate conditional requirements during build
- Report which conditional elements are missing (as warnings, not errors)
- Include a "quality score" for each lesson (percentage of applicable criteria met)

### 11.3 Authoring workflow
1. Author creates a lesson spec in `content/authoring/`
2. Builder generates the lesson document
3. Validator checks structural and quality criteria
4. Human technical reviewer reviews technical accuracy
5. Human instructional reviewer reviews pedagogical quality
6. Review status is set to "approved"
7. Lesson is published

### 11.4 Quality checklist for authors
Before submitting a lesson for review:
- [ ] All objectives are assessed
- [ ] All questions have hints and misconception feedback
- [ ] All questions have secondTier reasoning prompts
- [ ] Formulae have worked examples with unit checks
- [ ] New terminology has a terminology block
- [ ] Circuits/systems/processes have diagrams
- [ ] Calculations have guided practice
- [ ] Safety-critical content has practical blocks with safety
- [ ] References include page/section detail
- [ ] Misconceptions are identified and corrected
- [ ] The lesson follows the journey progression (hook → concept → derivation → practice → assessment → transfer) where appropriate
- [ ] No block is included without a learning purpose

---

## 12. Implementation report

### What was created
- `docs/VECTOR_INSTRUCTIONAL_QUALITY_STANDARD.md` (this document)

### What was NOT changed
- No existing lessons were modified
- No schema changes were made
- No validator changes were made yet (recommended enhancements are documented above)
- No authoring spec changes were made yet
- EF-L1 remains frozen as the reference lesson

### Recommended implementation order
1. **Update the validator** with conditional quality checks (Section 10.2)
2. **Update the authoring specs** with quality checklist and examples
3. **Update the builder** to report quality scores
4. **Apply VIQS to EF-L2** as the second reference lesson (after founder approval)
5. **Iterate** based on lessons learned from EF-L2
6. **Scale** to remaining lessons only after the standard is proven

### What requires human review
- Technical accuracy of all claims, equations, and calculations
- Quality of explanations and pedagogical approach
- Appropriateness of diagrams and visual explanations
- Effectiveness of practical activities
- Depth and quality of assessment questions
- Overall instructional quality

**The validator can check structure. Only a human can check quality.**

---

*This standard is a living document. It will be updated as Vector learns from applying it to additional lessons. EF-L1 remains the frozen reference until a new version is explicitly approved.*
