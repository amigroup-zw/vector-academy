# VIQS v1.1 Changelog

**From:** VIQS v1.0 (2026-11-14)
**To:** VIQS v1.1 (2026-11-14)
**Basis:** VIQS Validation Trial Report (`docs/VIQS_VALIDATION_TRIAL.md`)
**Status:** Draft — pending founder approval

---

## Summary of changes

VIQS v1.1 addresses 10 findings from the validation trial (Section 5 of the trial report) and 8 recommended changes to the validator (Section 8 of the trial report). The core instructional principles are unchanged. The refinements make the standard more accurate, more flexible, and more honest about what automation can and cannot evaluate.

No lesson content was modified. No schemas, renderers, or validators were changed.

---

## Traceability table

Each row connects a validation-trial finding to the v1.1 change, the expected improvement, whether it is machine-detectable or requires human judgement, and the proposed acceptance criterion.

| # | Original issue (from validation trial) | v1.0 position | v1.1 change | Expected improvement | Machine-detectable? | Acceptance criterion |
|---|---|---|---|---|---|---|
| 1 | SecondTier on every question is too prescriptive (trial §5.5) | Mandatory per question | Conditional: at least one per lesson at application level+ (Section 6.2) | Removes false pressure to add "Why?" to simple recall questions | Partially (count check) | At least one question per lesson has secondTier |
| 2 | Open response imperative prompts flagged as "not a question" (trial §3.1, §3.2, §3.3, §3.4) | `prompt.includes("?")` | Accept imperative prompts: explain, state, describe, calculate, justify, predict, list, identify (Section 6.4) | Eliminates 5 false positives across 3 trial lessons | Yes (regex) | Prompt contains "?" OR begins with imperative verb |
| 3 | Diagram keyword check is crude and produces false negatives (trial §3.2, §3.4, §5.1) | Keyword matching on objectives | Replaced with instructional judgement: "spatial, structural, topological or flow relationship that cannot be conveyed in prose" (Section 3.2, 8.1) | More accurate diagram recommendations | No (human) | Human reviewer determines if diagram is needed |
| 4 | Arbitrary structural thresholds (trial §5.5) | 3-point summary, 2-paragraph explanation, 10-120 min | Relaxed to 2 points, 1 paragraph, 5-180 min (Section 10.2F) | Accommodates concise but excellent lessons | Yes (count) | Summary ≥2 points, explanation ≥1 paragraph, 5-180 min |
| 5 | Reference traceability too strict for internal docs (trial §3.2, §3.3, §3.4) | author/identifier/year required | Relaxed to "at least one of author/identifier/year/url/sourceType/id" (Section 10.2D) | Internal VECTOR documents can pass | Yes (field check) | At least one traceability field present |
| 6 | "SecondTier on every question" doesn't distinguish cognitive levels (trial §5.2, §5.7) | No cognitive level concept | Added cognitive-level classification: recall, understanding, application, analysis, engineering judgement (Section 6.2) | Questions are classified by cognitive demand; assessment quality is evaluated by level, not count | Partially (metadata) | At least one question at application level+ per lesson |
| 7 | Validator cannot detect conceptual inaccuracies (trial §4.1) | Not addressed | Documented as requiring human review (Section 10.4) | Honest about automation limits | No (human) | Human technical review required |
| 8 | Validator cannot detect compressed calculations (trial §4.4) | Not addressed | Added "intermediate results" criterion to worked example evaluation (Section 8.5) | Authors know to show all steps | Partially (presence of intermediate numbers) | Worked example shows intermediate results |
| 9 | Validator cannot detect generic safety instructions (trial §4.8) | Not addressed | Added safety specificity criterion (Section 8.3) | Authors know to make safety specific | No (human) | Safety instructions are activity-specific |
| 10 | Validator cannot detect recall-level questions when objectives require application (trial §4.6) | Not addressed | Added cognitive level tracking (Section 6.2) | Questions are classified; validator can check for at least one application-level question | Partially (metadata) | At least one question at application level+ per lesson |
| 11 | Validator output doesn't distinguish structural from quality checks (trial §5.6) | Mixed output | Recommended: label each check as "structural" or "quality" (Section 10.3.4) | Authors know what is machine-verifiable vs. human-review | Yes (output formatting) | Validator output labels check type |
| 12 | No quality score (trial §8) | No score | Recommended: calculate percentage of applicable criteria met (Section 10.3.5) | Authors have a measurable target | Yes (calculation) | Quality score reported per lesson |
| 13 | "estimatedMinutes between 10 and 120" is arbitrary (trial §5.5) | 10-120 range | Relaxed to 5-180 (Section 10.2F) | Accommodates short safety briefings and long labs | Yes (range check) | 5 ≤ estimatedMinutes ≤ 180 |
| 14 | "Summary must have at least 3 points" is too prescriptive (trial §5.5) | ≥3 points | Relaxed to ≥2 points (Section 10.2F) | Concise summaries are acceptable | Yes (count) | Summary has ≥2 points |
| 15 | "Explanation must have at least 2 paragraphs" is too prescriptive (trial §5.5) | ≥2 paragraphs | Relaxed to ≥1 paragraph (Section 10.2F) | Focused explanations are acceptable | Yes (count) | Explanation has ≥1 paragraph |
| 16 | "Every question must have secondTier" is too prescriptive (trial §5.5, §5.7) | Per question | Conditional: at least one per lesson at application level+ (Section 6.2, 6.3) | Removes false pressure on recall questions | Partially (count + level) | At least one question has secondTier |
| 17 | No instructional approach field (trial §7) | Not present | Recommended: add `instructionalApproach` field (Section 10.3.4) | Different lesson types have different conditional requirements | No (metadata) | Field present on lesson document |
| 18 | "A lesson can satisfy all automated checks and still be educationally poor" (trial §5.7) | Acknowledged but not addressed | Explicitly stated in Section 9.3 and Section 10.4 | Authors and reviewers understand the limitation | No (human) | Human review required for publication |

---

## What changed from v1.0

### Section 2 (Instructional principles)
- **Unchanged.** All 10 principles preserved.

### Section 3 (Mandatory/conditional/optional)
- **3.2:** Diagram condition changed from keyword matching to instructional judgement. Added note: "Do not require diagrams simply because a lesson contains words such as 'voltage', 'current' or 'resistance'."
- **3.4:** Added constraint about diagram requirements.

### Section 4 (Technical accuracy)
- **Unchanged.** All requirements preserved.

### Section 5 (Source verification and provenance)
- **5.2:** Enhanced with 6 specific traceability fields (author, title, edition, chapter/section, page/table/figure, access route/identifier). Added distinction between "listing" and "verification."

### Section 6 (Assessment quality)
- **6.2 (NEW):** Cognitive-level classification with 5 levels and requirements.
- **6.3 (NEW):** Second-tier reasoning prompts — when appropriate, when unnecessary, equivalent assessment mechanisms.
- **6.4 (refined):** Open-response prompt format now accepts imperative prompts. Added examples.

### Section 7 (Guided learning journey)
- **Unchanged.** Added guidance about different instructional approaches (conceptual, analytical, procedural, practical, integrative).

### Section 8 (Evaluation criteria)
- **8.1 (refined):** Added open/closed states and ammeter placement criteria for diagrams.
- **8.5 (NEW):** Worked example evaluation criteria (given, method, intermediate results, result, unit check, plausibility, assumptions, limitations).

### Section 9 (Acceptance criteria)
- **9.2 (refined):** Separated structural (automated) from instructional (human review) criteria. Added cognitive level check. Changed secondTier from "every question" to "at least one question."

### Section 10 (Validation strategy)
- **10.2 (rewritten):** Documented all implemented VIQS checks with their current thresholds.
- **10.3 (NEW):** Recommended future enhancements (cognitive level tracking, conditional secondTier, imperative prompt acceptance, instructional approach field, quality score, structural/quality separation, reference traceability depth).
- **10.4 (unchanged):** What the validator must NOT do.

### Section 11 (Authoring implications)
- **11.4 (enhanced):** Quality checklist updated with cognitive level and reasoning requirements.

### Section 12 (Implementation report)
- **Updated:** Documents the VIQS document creation, validator integration, and recommended implementation order.

---

## What did NOT change

- The 10 instructional principles (Section 2) — all preserved
- Mandatory elements (Section 3.1) — all preserved
- Technical accuracy requirements (Section 4) — all preserved
- Journey requirements (Section 7) — all preserved
- Evaluation criteria for calculations, practicals, interactive elements (Section 8.2-8.4) — all preserved
- Course-level acceptance criteria (Section 9.1) — all preserved
- The fundamental distinction between automated validation and human review — preserved and strengthened
- EF-L1 remains frozen as the reference lesson

---

## Validator changes (documented, not implemented)

The following validator changes are **recommended** but **not implemented** in this phase:

| Change | Section | Status |
|---|---|---|
| Add `cognitiveLevel` to question schema | 10.3.1 | Documented |
| Conditional secondTier (≥1 per lesson, not per question) | 10.3.2 | Documented |
| Accept imperative open-response prompts | 10.3.3 | Documented |
| Add `instructionalApproach` to lesson schema | 10.3.4 | Documented |
| Quality score calculation | 10.3.5 | Documented |
| Separate structural/quality labels in output | 10.3.6 | Documented |
| Reference traceability depth check | 10.3.7 | Documented |

The implemented changes (Section 10.2) are already in `build/validate-content.mjs` and were added in the VIQS v1.0 integration phase.

---

## Approval boundary

- No lesson content was modified
- No schemas, renderers, or validators were changed in this phase
- VIQS v1.0 is preserved as a historical record
- EF-L1 remains frozen as the reference lesson
- No bulk transformation is authorised

**Awaiting founder approval before applying VIQS v1.1 to EF-L2 or any other lesson.**
