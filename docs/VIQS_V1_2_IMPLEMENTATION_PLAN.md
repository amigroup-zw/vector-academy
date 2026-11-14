# VIQS v1.2 Implementation Plan

**Date:** 2026-11-14
**Standard:** VIQS v1.2
**Status:** Draft — pending founder approval

---

## 1. Overview

This document distinguishes necessary changes from optional improvements, and provides a phased implementation plan for applying VIQS v1.2 to the Vector programme.

**Principle:** Do not implement speculative features. Implement only what is necessary and justified by the validation trials.

---

## 2. Necessary changes (Phase 1 — required for VIQS v1.2 adoption)

These changes are required before VIQS v1.2 can be applied to any lesson.

### 2.1 Schema changes

| Change | Field | Location | Type | Required | Status |
|---|---|---|---|---|---|
| Add `cognitiveLevel` to question schema | `cognitiveLevel` | Question object in `QuestionSetBlockSchema` | enum (5 values) | No (optional) | **Already implemented** (VIQS technical enhancement phase) |
| Add `instructionalApproach` to lesson schema | `instructionalApproach` | `LessonContentDocumentSchema` | enum (5 values) | No (optional) | **Already implemented** (VIQS technical enhancement phase) |

**No new schema changes required.** The fields added in the previous phase are sufficient.

### 2.2 Validator changes (necessary)

| Change | Description | Justification | Priority |
|---|---|---|---|
| **Reasoning evidence check** | Replace secondTier count with reasoning evidence presence (any mechanism) | VIQS v1.2 Section 6.3: "Reasoning evidence present/insufficient/requires human review" | High |
| **Imperative prompt acceptance** | Already implemented in v1.1 | Eliminates false positives | Done |
| **Conditional second-tier** | Already implemented in v1.1 | Reduces unnecessary requirements | Done |
| **Cognitive-level tracking** | Already implemented in v1.1 | Identifies assessment validity gaps | Done |
| **Relaxed structural thresholds** | Already implemented in v1.1 | Accommodates concise lessons | Done |

**Only one new validator change is necessary:** Replace the secondTier count check with a reasoning evidence presence check.

### 2.3 Documentation changes

| Change | Description | Status |
|---|---|---|
| VIQS v1.2 specification | Complete standard document | **Created** |
| VIQS v1.2 changelog | Traceability table | **Created** |
| Implementation plan | This document | **Created** |

---

## 3. Optional improvements (Phase 2 — recommended but not required)

These improvements enhance the validator but are not required for VIQS v1.2 adoption.

### 3.1 Validator enhancements (optional)

| Enhancement | Description | Justification | Effort | Priority |
|---|---|---|---|---|
| **Structural/quality labels** | Label each check as "structural" or "quality" in output | Authors know what is machine-verifiable vs. human-review | Low | Medium |
| **Quality score** | Calculate percentage of applicable criteria met per lesson | Authors have a measurable target | Medium | Medium |
| **Reference traceability depth** | Check that references with `verificationStatus: "unverified"` have a note | Improves source traceability | Low | Low |
| **Instructional approach usage** | Use `instructionalApproach` to determine which conditional checks apply | Approach-specific validation | Medium | Medium |
| **Diagram condition improvement** | Replace keyword matching with more nuanced approach | Reduces false negatives | Medium | Low |
| **Cognitive level accuracy check** | Check that cognitiveLevel values are consistent with objective kinds | Improves assessment validity | Medium | Medium |
| **Worked example quality check** | Check for intermediate results, unit check, plausibility | Improves example quality | Medium | Low |

### 3.2 Authoring spec updates (optional)

| Update | Description | Effort | Priority |
|---|---|---|---|
| Quality checklist | Add VIQS quality checklist to authoring specs | Low | Medium |
| Cognitive level guidance | Add cognitive level classification guidance | Low | Medium |
| Reasoning evidence examples | Add examples of equivalent reasoning mechanisms | Low | Medium |
| Source traceability template | Add template for page/section-level references | Low | Low |

### 3.3 Schema enhancements (optional)

| Enhancement | Description | Justification | Effort | Priority |
|---|---|---|---|---|
| `cognitiveLevel` on objectives | Add cognitive level to objective schema | Objectives already have `kind` (know/do/prove); cognitiveLevel on questions is sufficient | Low | Low |
| `verificationStatus` on references | Add verification status to reference schema | Already exists in schema | Done | — |
| `diagramPurpose` on diagram block | Add purpose field to diagram block | Helps reviewers evaluate diagram relevance | Low | Low |

---

## 4. Implementation phases

### Phase 1: Necessary changes (required for VIQS v1.2 adoption)

**Scope:** Schema, validator, documentation

**Tasks:**
1. Update validator: replace secondTier count with reasoning evidence presence check
2. Update VIQS document: add reasoning evidence check to validator section
3. Update authoring specs: add quality checklist
4. Run content gate to verify no regressions

**Estimated effort:** 1-2 days
**Dependencies:** None
**Risk:** Low (additive changes only)

### Phase 2: Optional improvements (recommended)

**Scope:** Validator enhancements, authoring spec updates

**Tasks:**
1. Add structural/quality labels to validator output
2. Implement quality score calculation
3. Add reference traceability depth check
4. Update authoring specs with cognitive level guidance
5. Add reasoning evidence examples to authoring specs

**Estimated effort:** 2-3 days
**Dependencies:** Phase 1 complete
**Risk:** Low (additive changes only)

### Phase 3: EF-L2 application (after founder approval)

**Scope:** Apply VIQS v1.2 to EF-L2

**Tasks:**
1. Audit EF-L2 against VIQS v1.2 criteria
2. Add missing elements (diagram, guided calculation, terminology, reasoning prompts)
3. Add cognitiveLevel to all questions
4. Add instructionalApproach to lesson document
5. Add reasoning evidence (secondTier or equivalent)
6. Verify technical accuracy
7. Run content gate and tests
8. Present for founder review

**Estimated effort:** 3-5 days
**Dependencies:** Phase 1 complete, founder approval
**Risk:** Medium (content changes require technical review)

### Phase 4: EF-L2 validation trial

**Scope:** Validate VIQS v1.2 against EF-L2

**Tasks:**
1. Evaluate EF-L2 against all VIQS v1.2 criteria
2. Compare with EF-L1 (reference)
3. Identify false positives, false negatives, and undetected weaknesses
4. Report findings

**Estimated effort:** 1-2 days
**Dependencies:** Phase 3 complete
**Risk:** Low

### Phase 5: Scaling (after EF-L2 approval)

**Scope:** Apply VIQS v1.2 to remaining lessons

**Tasks:**
1. Prioritise lessons by quality gap (using validator warnings)
2. Develop lessons in batches of 3-5
3. Validate each batch against VIQS
4. Present each batch for founder review

**Estimated effort:** Ongoing
**Dependencies:** Phase 4 complete, founder approval
**Risk:** Medium (requires domain expertise for technical content)

---

## 5. Migration design

### 5.1 Cognitive-level migration

**Strategy:** Incremental, lesson by lesson.

1. When a lesson is re-reviewed under VIQS, all questions must be classified.
2. The classification is reviewed by a human who understands the intellectual task.
3. Wording alone is insufficient — a question that asks "What is the SI unit of current?" is recall, but a question that asks "A current of 2.0 A flows for 30 s. What charge has passed?" is application.
4. The validator reports missing classifications as warnings (not errors) until all lessons are migrated.
5. After all lessons are migrated, `cognitiveLevel` becomes mandatory.

### 5.2 Reasoning evidence migration

**Strategy:** Incremental, lesson by lesson.

1. When a lesson is re-reviewed under VIQS, at least one reasoning mechanism must be present.
2. The mechanism can be: secondTier prompt, open response with reasoning criteria, worked example with justification, scenario with rubric, or practical with evidence interpretation.
3. The validator reports missing reasoning evidence as a warning (not an error) until all lessons are migrated.
4. After all lessons are migrated, reasoning evidence becomes mandatory.

### 5.3 Source traceability migration

**Strategy:** Incremental, lesson by lesson.

1. When a lesson is re-reviewed under VIQS, references must include page/section-level detail for important technical claims.
2. Internal VECTOR documents must be clearly identified as internal.
3. At least one external authoritative source must be cited for core technical claims.
4. The validator reports missing traceability as a warning (not an error) until all lessons are migrated.

### 5.4 No bulk migration

Per the directive: "Do not modify any existing lessons during this assignment." and "Wait for founder approval before applying VIQS to EF-L2 or any other lesson."

Migration happens lesson by lesson, with founder approval for each.

---

## 6. Risk assessment

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| CognitiveLevel misclassification | Medium | Medium | Human review required; validator only checks presence |
| Reasoning evidence check too lenient | Low | Medium | Human review required for adequacy |
| Source traceability check too strict | Medium | Low | Warnings, not errors; internal docs accepted |
| Validator changes break existing content | Low | High | All changes are additive (optional fields, warnings) |
| Quality score misleads authors | Medium | Medium | Document that score is structural, not quality |
| Structural/quality labels confuse authors | Low | Low | Clear documentation of what each label means |

---

## 7. What requires founder approval

1. **VIQS v1.2 standard** — the complete specification
2. **Phase 1 implementation** — validator reasoning evidence check
3. **Phase 3 implementation** — applying VIQS to EF-L2
4. **Phase 5 implementation** — scaling to remaining lessons

**Not authorised without approval:**
- Modifying any lesson content
- Populating existing question metadata
- Bulk remediation
- Publishing content
- Declaring VIQS production-approved

---

## 8. Success criteria

VIQS v1.2 is successful when:

1. The validator identifies genuine quality gaps without false positives
2. The standard distinguishes structural compliance from instructional quality
3. Cognitive-level classification is accurate and useful
4. Reasoning evidence is recognised through multiple mechanisms
5. Source traceability is meaningful (not just field presence)
6. Authors can use the standard to improve lesson quality
7. Reviewers can use the standard to evaluate lesson quality
8. EF-L1 remains the frozen reference with zero warnings
9. The standard is practical for authors and reviewers

---

## 9. Deliverables

- `docs/VECTOR_INSTRUCTIONAL_QUALITY_STANDARD_v1.2.md` — complete specification
- `docs/VIQS_V1_2_CHANGELOG.md` — change log with traceability table
- `docs/VIQS_V1_2_IMPLEMENTATION_PLAN.md` — this document

## 10. Approval boundary

This phase authorises:
- Standard refinement.
- Schema design recommendations.
- Migration design.
- Validator design recommendations.
- Documentation.

Implementation of further schema or validator changes requires founder approval.

Not authorised:
- Modifying lessons.
- Populating existing question metadata.
- Bulk remediation.
- Publishing content.
- Declaring VIQS production-approved.

Return the three documents for founder review.
