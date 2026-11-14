# VIQS v1.2 Changelog

**From:** VIQS v1.1 (2026-11-14)
**To:** VIQS v1.2 (2026-11-14)
**Basis:** VIQS v1.1 Third Validation Trial Report (`docs/VIQS_V1_1_THIRD_VALIDATION_TRIAL.md`)
**Status:** Draft — pending founder approval

---

## Summary of changes

VIQS v1.2 addresses 10 findings from the third validation trial and 8 recommended changes from the VIQS Technical Enhancements report. The core instructional principles (Section 2) are unchanged. The refinements focus on assessment quality, source traceability, and the distinction between automated validation and human review.

No lesson content was modified. No schemas, renderers, or validators were changed.

---

## Traceability table

Each row connects a validation-trial finding to the v1.2 change, the expected improvement, whether it is machine-detectable or requires human judgement, and the proposed acceptance criterion.

| # | Original issue (from validation trial) | v1.1 position | v1.2 change | Expected improvement | Machine-detectable? | Acceptance criterion |
|---|---|---|---|---|---|---|
| 1 | Cognitive-level classification reveals assessment validity issues (trial §5.2, §5.3) | CognitiveLevel added to schema but not populated; validator tracks but check inactive | Define cognitive-level metadata coverage: assignment, review, detection, mismatch identification, migration strategy (Section 5) | Clear process for classifying questions; mismatches become visible | Partially (metadata presence) | At least one question at application level+ when cognitiveLevel is present |
| 2 | EF-L14 Q3 tests recall when objective requires explanation (trial §5.3) | Not detected | Cognitive-level classification makes the mismatch visible: Q3 is recall, objective is "prove" (Section 5.5) | Reviewers can identify assessment validity gaps | No (human) | Human reviewer verifies cognitive level alignment |
| 3 | EF-L19 Q1-Q3 test recall when objectives require understanding/doing/proving (trial §5.4) | Not detected | Cognitive-level classification reveals the gap (Section 5.5) | Reviewers can identify assessment validity gaps | No (human) | Human reviewer verifies cognitive level alignment |
| 4 | Rigid second-tier requirement (per-question) replaced with conditional (≥1 per lesson) in v1.1 | Conditional: ≥1 per lesson | Replace with evidence-based reasoning requirement: any reasoning mechanism counts (Section 6) | No forced duplication; equivalent reasoning recognised | Partially (presence of mechanism) | At least one reasoning mechanism present |
| 5 | Worked problems, open responses, scenarios, and practicals all provide reasoning but only secondTier is checked | Only secondTier checked | Recognise 6 equivalent reasoning mechanisms (Section 6.2) | Reasoning evidence is evaluated by presence, not by mechanism type | Partially (presence check) | At least one reasoning mechanism present |
| 6 | Reference traceability is binary (has field or not) | Single check | Four separate checks: identification, accessibility, claim-level traceability, technical verification (Section 7) | Reviewers can distinguish listed from verified references | Partially (levels 1-3) | Level 1-2 machine-verifiable; Level 3-4 human review |
| 7 | Internal VECTOR documents treated same as external sources | No distinction | Distinguish internal from external sources; require at least one external authoritative source (Section 7.4) | Reviewers can identify source quality | Partially (sourceType field) | At least one external authoritative source |
| 8 | instructionalApproach field added but not evaluated | Field exists, no checks use it | Evaluate usefulness: retain field, make required when VIQS applied (Section 8) | Field is justified by its authoring and review value | No (human) | Field present and appropriate when VIQS applied |
| 9 | "A lesson can satisfy all automated checks and still be educationally poor" (trial §5.7, §7.7) | Acknowledged but not structured | Four independent quality outcomes: structural, automated quality, human technical, human instructional (Section 9) | Clear separation of what each outcome establishes | No (human) | All four outcomes achieved for publication |
| 10 | Validator output doesn't distinguish structural from quality checks (trial §5.6, §8) | Mixed output | Recommended: label each check as "structural" or "quality" (Section 11.2) | Authors know what is machine-verifiable vs. human-review | Yes (output formatting) | Validator output labels check type |
| 11 | No quality score (trial §8) | Not present | Recommended: calculate percentage of applicable criteria met (Section 11.2) | Authors have a measurable target | Yes (calculation) | Quality score reported per lesson |
| 12 | EF-L2 factual error ("two minutes" vs. "seven minutes") | Not detected | Still not detected (requires human review) | Documented as requiring human intervention | No (human) | Human technical review |
| 13 | EF-L14 compressed calculations | Not detected | Still not detected (requires human review) | Documented as requiring human intervention | No (human) | Human technical review |
| 14 | EF-L19 generic safety instructions | Not detected | Still not detected (requires human review) | Documented as requiring human intervention | No (human) | Human technical review |
| 15 | Cognitive level accuracy not verified | Not checked | Human review required for cognitive level classification (Section 5.3) | Reviewers verify classification accuracy | No (human) | Human instructional review |
| 16 | No worked example quality criteria | Not present | Added 8 criteria: given, method, intermediate results, result, unit check, plausibility, assumptions, limitations (Section 8.5) | Authors know what constitutes a quality worked example | Partially (presence checks) | Worked example meets all 8 criteria |
| 17 | Diagram condition still uses keyword matching | Crude keyword check | Reframed as instructional judgement (Section 3.2, 8.1) | More accurate diagram recommendations | No (human) | Human reviewer determines if diagram is needed |
| 18 | "Every equation's symbol must be defined" too strict | Warning for undefined symbols | Recommended: allow self-evident symbols (t, I, V, R) | Reduces false warnings for common symbols | Yes (symbol check) | Symbol defined or self-evident |

---

## What changed from v1.1

### Section 5 (NEW): Cognitive-level metadata coverage
- How questions are associated with learning objectives (Section 5.2)
- How cognitive classifications are assigned and reviewed (Section 5.3)
- How missing classifications are detected (Section 5.4)
- How mismatches between objectives and assessment questions are identified (Section 5.5)
- How new questions are prevented from bypassing classification (Section 5.6)
- Controlled migration strategy for legacy lessons (Section 5.7)
- Schema location rationale (Section 5.8)

### Section 6 (NEW): Reasoning evidence
- Replacing rigid second-tier requirements with evidence-based reasoning (Section 6.1)
- 6 recognised reasoning mechanisms (Section 6.2)
- Reasoning evidence classification: present, insufficient, requires human review (Section 6.3)
- Equivalent reasoning recognition (Section 6.4)
- No forced duplication (Section 6.5)

### Section 7 (ENHANCED): Source verification and traceability
- Four separate checks: reference identification, source accessibility, claim-level traceability, technical verification (Section 7.1)
- Traceability hierarchy: 4 levels (listed → accessible → traceable → verified) (Section 7.2)
- Requirements for each level (Section 7.3)
- Internal vs. external sources distinction (Section 7.4)

### Section 8 (NEW): Instructional approach
- Field definition and allowed values (Section 8.1)
- Belongs at lesson level (Section 8.2)
- Usefulness for authoring, reviewing, validation (Section 8.3)
- Metadata overhead assessment (Section 8.4)
- Recommendation: retain the field (Section 8.5)

### Section 9 (NEW): Four independent quality outcomes
- Structural validation (Section 9.1)
- Automated instructional-quality checks (Section 9.2)
- Human technical review (Section 9.3)
- Human instructional review (Section 9.4)
- Publication gate: all four outcomes required (Section 9.5)

### Section 10.2 (REFINED): Lesson-level acceptance criteria
- Separated structural (automated) from instructional (human review) criteria
- Added cognitive level and reasoning evidence criteria

### Section 11.2 (ENHANCED): Recommended validator enhancements
- 6 recommended enhancements with implementation details

### Section 12 (UPDATED): Authoring implications
- Added cognitive level and reasoning requirements to quality checklist

---

## What did NOT change from v1.1

- The 10 instructional principles (Section 2) — all preserved
- Mandatory elements (Section 3.1) — all preserved
- Technical accuracy requirements (Section 4) — all preserved
- Journey requirements (Section 7 of v1.0, now Section 7 of v1.2) — all preserved
- Evaluation criteria for calculations, practicals, interactive elements (Section 8.2-8.4) — all preserved
- Course-level acceptance criteria (Section 10.1) — all preserved
- The fundamental distinction between automated validation and human review — preserved and strengthened

---

## What was NOT implemented

- No lesson content was modified
- No schema changes (cognitiveLevel and instructionalApproach were added in the previous phase)
- No validator changes (recommended enhancements are documented but not implemented)
- No bulk transformation authorised
- EF-L1 remains frozen as the reference lesson

---

## Approval boundary

- No lesson content modified
- No schemas, renderers, or validators changed in this phase
- VIQS v1.0 and v1.1 preserved as historical records
- EF-L1 remains frozen as the reference lesson
- No bulk transformation authorised

**Awaiting founder approval before applying VIQS v1.2 to EF-L2 or any other lesson.**
