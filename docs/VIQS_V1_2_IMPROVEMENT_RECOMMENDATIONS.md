# VIQS v1.2 Improvement Recommendations

**Date:** 2026-11-14
**Basis:** Cross-lesson evaluation of EF-L1, EF-L2, EF-L14, EF-L19 (docs/VIQS_REFERENCE_LESSON_EVALUATION.md) and course readiness assessment (docs/VIQS_COURSE_READINESS_ASSESSMENT.md)
**Constraint:** No lesson content modified. Recommendations only.

---

## 1. Recommended changes to VIQS

### 1.1 Assessment validity

**Finding:** EF-L2 Q4, EF-L14 Q3, and EF-L19 Q3 test lower cognitive levels than their objectives require.

**Recommendation:** Add a specific acceptance criterion: "Every question's cognitive level must be at least as demanding as the objective's kind." (know → recall/understanding; do → application/analysis; prove → analysis/engineering judgement.)

**Priority:** High
**Implementation:** Add to VIQS Section 9.2 (lesson-level acceptance criteria) and to the validator (as a warning when cognitiveLevel is present).

### 1.2 Knowledge bridges

**Finding:** There is no explicit knowledge bridge between EF-L2 (voltage) and EF-L14 (superposition). The learner must traverse 8 intermediate lessons without a clear statement of how voltage concepts connect to network analysis.

**Recommendation:** Add a `knowledgeBridges` field to the lesson schema (array of strings) that states which concepts from previous lessons are applied in this lesson. Example: "This lesson builds on the voltage and current concepts from Module 1 (EF-L1, EF-L2) and the circuit analysis methods from Module 3 (EF-L10, EF-L11)."

**Priority:** Medium
**Implementation:** Add to schema (optional field), add to authoring specs, populate during lesson development.

### 1.3 Source traceability depth

**Finding:** All four reference lessons achieve Level 3 traceability (traceable to chapter/section) but not Level 4 (claim verified with specific page/table/figure). EF-L1 and EF-L14 lack page-level detail in verification notes.

**Recommendation:** Add a requirement that verification notes include specific locations (page, section, table, figure) for important technical claims. Add a validator check that `verificationNotes` contains at least one location reference (page number, section number, or table/figure number).

**Priority:** Medium
**Implementation:** Add to VIQS Section 5.3 (source reconciliation) and to the validator (as a warning).

### 1.4 Practical investigation for analytical lessons

**Finding:** EF-L14 (superposition) has no practical block. For a theorem lesson, this is acceptable, but a "paper exercise" practical would reinforce learning.

**Recommendation:** Add a conditional requirement: "If a lesson teaches a calculation or procedure, it should include either a guided calculation or a practical exercise." This is already covered by the existing conditional requirements (guided calculation or scenario). No change needed.

**Priority:** Low
**Implementation:** No change needed.

### 1.5 Assessment cognitive level distribution

**Finding:** EF-L14 and EF-L19 have 3 of 4 questions at recall level, which is insufficient for objectives that require application and proof.

**Recommendation:** Add a requirement: "At least 50% of questions should be at application level or above for lessons with 'do' or 'prove' objectives." This is more nuanced than the current "at least one question at application level."

**Priority:** Medium
**Implementation:** Add to VIQS Section 6.2 (cognitive-level classification) and to the validator (as a warning).

### 1.6 Diagram for EMF vs. terminal voltage

**Finding:** EF-L2 explains EMF vs. terminal voltage in text but has no diagram showing the difference.

**Recommendation:** Add a diagram showing a battery with and without a load (terminal voltage sag). This requires a new diagram kind or reuse of an existing one.

**Priority:** Low
**Implementation:** Defer to future lesson revision.

---

## 2. Recommended changes to the validator

### 2.1 Cognitive level alignment check

**Current:** Validator checks that at least one question has `cognitiveLevel` at application level or above (if any question has `cognitiveLevel`).

**Recommended:** Add a check that each question's `cognitiveLevel` is at least as demanding as the objective's `kind`:
- `know` objective → recall or understanding
- `do` objective → application or analysis
- `prove` objective → analysis or engineering-judgement

**Implementation:** Add to the VIQS quality section of the validator. Report as a warning when a question's cognitive level is below the objective's kind.

### 2.2 Assessment cognitive level distribution check

**Current:** No check for the distribution of cognitive levels across questions.

**Recommended:** Add a check that at least 50% of questions are at application level or above for lessons with "do" or "prove" objectives.

**Implementation:** Add to the VIQS quality section. Report as a warning.

### 2.3 Reference traceability depth check

**Current:** Checks that references have at least one traceability field (author, identifier, year, url, sourceType, id).

**Recommended:** Add a check that references for important technical claims (equations, safety instructions, standards) include `pagesOrSections` or `detail` with specific location information.

**Implementation:** Add to the VIQS quality section. Report as a warning.

### 2.4 Structural/quality separation in output

**Current:** All checks are reported as "problems" or "warnings" without distinguishing structural from quality.

**Recommended:** Label each check as "structural" (schema, references, objective coverage) or "quality" (secondTier, safety, evidence, assumptions, cognitive level, etc.) in the validator output.

**Implementation:** Add a prefix to each warning message: "[structural]" or "[quality]".

### 2.5 Quality score

**Current:** No quality score is calculated.

**Recommended:** Calculate a percentage of applicable VIQS criteria met per lesson. Report it in the validator output.

**Implementation:** Count applicable criteria (based on lesson's block types and objectives) and divide by met criteria. Report as "VIQS quality score: X%".

---

## 3. Recommended changes to the authoring pipeline

### 3.1 Quality checklist

Add a VIQS quality checklist to the authoring specs (`content/authoring/*.spec.json`). The checklist should include:
- All objectives are assessed
- All questions have hints and misconception feedback
- At least one question has secondTier
- At least one question is at application level or above
- Formulae have worked examples with unit checks
- New terminology has a terminology block
- Circuits/systems/processes have diagrams
- Calculations have guided practice
- Safety-critical content has practical blocks with safety
- References include page/section detail
- Misconceptions are identified and corrected
- The lesson follows the journey progression where appropriate
- No block is included without a learning purpose

### 3.2 Cognitive level guidance

Add guidance to the authoring specs on how to classify questions by cognitive level. Include examples from EF-L1, EF-L2, EF-L14, and EF-L19.

### 3.3 Reasoning evidence examples

Add examples of equivalent reasoning mechanisms to the authoring specs. Show how secondTier, open response, worked example, scenario, and practical can each provide reasoning evidence.

### 3.4 Source traceability template

Add a template for page/section-level references to the authoring specs. Show how to cite specific locations (chapter, section, page, table, figure).

---

## 4. Recommended changes to the platform

### 4.1 Four acceptance gates enforcement

**Current:** The `review.status` field tracks whether a lesson has been reviewed, but there's no enforcement that all four gates are passed before publication.

**Recommended:** Implement a publication gate that checks all four acceptance gates:
1. Structural validation: passed (no errors)
2. Automated instructional-quality checks: passed (zero warnings for VIQS-approved lessons)
3. Human technical review: approved
4. Human instructional review: approved

**Implementation:** Add a `publicationStatus` field to the lesson schema (draft, structurally-valid, quality-checked, technically-reviewed, instructionally-reviewed, published). The platform should only render published lessons.

### 4.2 Journey experience for all lessons

**Current:** Only 4 of 23 Electrical Fundamentals lessons have journey experiences.

**Recommended:** All lessons should have journey experiences. The 6-stage progression (hook → concept → derivation → practice → assessment → transfer) should be the default for all lessons.

**Implementation:** Add journey experiences to each lesson during remediation. Use the EF-L1/EF-L2/EF-L14/EF-L19 pattern as templates.

### 4.3 Diagram coverage

**Current:** Only 4 of 23 Electrical Fundamentals lessons have diagrams.

**Recommended:** All lessons that involve circuits, systems, or processes should have diagrams. Create new diagram kinds as needed (e.g., nodal analysis circuit, mesh analysis circuit, Thevenin equivalent circuit).

**Implementation:** Add diagrams during remediation. Reuse existing diagram kinds where possible.

---

## 5. What should NOT be changed

1. **Do not weaken the mandatory elements.** All 8 mandatory elements (explanation, summary, references, objectives, prerequisites, provenance, misconceptions, assessment) are genuinely essential.

2. **Do not remove the four acceptance gates.** They correctly separate what automation can do from what requires human judgement.

3. **Do not equate passing automated validation with instructional approval.** The validator can check structure. Only a human can check quality.

4. **Do not add blocks simply to satisfy a checklist.** Every element must serve a learning purpose.

5. **Do not bulk-transform lessons.** Each lesson must be developed individually, reviewed independently, and approved by the founder.

---

## 6. Priority order

| Priority | Change | Effort | Impact |
|---|---|---|---|
| 1 | Resolve assessment validity issues (Q4 EF-L2, Q3 EF-L14, Q3 EF-L19) | 1 day | High |
| 2 | Add cognitiveLevel to EF-L1 questions | 1 day | Medium |
| 3 | Add instructionalApproach to EF-L1 | 1 hour | Low |
| 4 | Add page-level citations to EF-L1 verification notes | 1 hour | Low |
| 5 | Verify ZWS 400 edition with SAZ | 1 day | Low |
| 6 | Implement cognitive level alignment check in validator | 1 day | Medium |
| 7 | Implement imperative prompt acceptance in validator | 1 hour | Low |
| 8 | Implement structural/quality labels in validator output | 1 hour | Low |
| 9 | Implement quality score in validator | 2 days | Medium |
| 10 | Add quality checklist to authoring specs | 1 day | Medium |
| 11 | Implement four acceptance gates in publication workflow | 3 days | High |
| 12 | Develop remaining Electrical Fundamentals lessons | 28-39 days | High |

---

## 7. Success criteria

The improvements are successful when:

1. All four reference lessons pass all automated checks with zero warnings
2. All four reference lessons have cognitiveLevel on all questions
3. All four reference lessons have instructionalApproach set
4. The validator identifies genuine quality gaps without false positives
5. The validator output distinguishes structural from quality checks
6. Authors can use the standard to develop new lessons
7. Reviewers can use the standard to evaluate lesson quality
8. EF-L1 remains the frozen reference with zero warnings
9. No bulk transformation has occurred

---

## 8. Approval boundary

This document provides recommendations only. No changes have been implemented. All recommendations require founder approval before implementation.

**Do not implement any changes without explicit founder approval.**