# VIQS Technical Enhancements Report

**Date:** 2026-11-14
**Phase:** VIQS Technical Enhancement & Third Validation Trial
**Standard:** VIQS v1.1
**Status:** Implementation complete, awaiting founder review

---

## 1. Schema changes

### 1.1 cognitiveLevel (added to question schema)

**Location:** `schemas/content.ts`, `QuestionSetBlockSchema` → question object

**Field definition:**
```typescript
cognitiveLevel: z
  .enum(["recall", "understanding", "application", "analysis", "engineering-judgement"])
  .optional(),
```

**Allowed values:**
- `recall` — Direct factual recall or recognition
- `understanding` — Explain, describe, or interpret a concept
- `application` — Apply a formula or principle to a new situation
- `analysis` — Compare, evaluate, or justify a conclusion
- `engineering-judgement` — Make a decision, assess safety, or recommend an action

**Required vs. optional:** Optional. Backward compatible — all existing documents pass without it.

**Validation behaviour:** The validator checks that if any question has a `cognitiveLevel`, at least one question per lesson is at `application` level or above. If no questions have `cognitiveLevel`, this check is skipped.

**Authoring implications:** Authors should classify each question by the intellectual task it requires, not by superficial wording. A question that asks "What is the SI unit of current?" is recall. A question that asks "A current of 2.0 A flows for 30 s. What charge has passed?" is application.

### 1.2 instructionalApproach (added to lesson document schema)

**Location:** `schemas/content.ts`, `LessonContentDocumentSchema`

**Field definition:**
```typescript
instructionalApproach: z
  .enum(["conceptual", "procedural", "analytical", "investigative", "integrative"])
  .optional(),
```

**Allowed values:**
- `conceptual` — Lesson develops understanding of a concept (e.g., voltage, current)
- `procedural` — Lesson develops ability to follow a sequence (e.g., safe isolation)
- `analytical` — Lesson develops ability to apply a method or theorem (e.g., superposition)
- `investigative` — Lesson develops ability to investigate and diagnose (e.g., fault-finding)
- `integrative` — Lesson combines multiple skills (e.g., engineering challenge)

**Required vs. optional:** Optional. Backward compatible — all existing documents pass without it.

**Validation behaviour:** Currently no validator checks use this field. It is available for future conditional requirements (e.g., procedural lessons should have practical blocks, analytical lessons should have worked examples).

**Authoring implications:** Authors should classify the lesson's primary instructional approach. This informs which conditional VIQS checks apply. Different approaches have different conditional requirements — a procedural lesson does not need equations; an analytical lesson does not need a practical.

### 1.3 Backward compatibility

Both fields are optional (`z.enum([...]).optional()`). All 109 existing lesson documents pass validation without modification. No migration is required.

### 1.4 Schema change summary

| Field | Location | Type | Required | Backward compatible |
|---|---|---|---|---|
| `cognitiveLevel` | Question object (in QuestionSetBlock) | enum (5 values) | No | Yes |
| `instructionalApproach` | Lesson document | enum (5 values) | No | Yes |

---

## 2. Validator changes

### 2.1 Cognitive-level tracking

**Added to the VIQS quality section (Section 5):**
- Tracks whether any question has a `cognitiveLevel` field
- If at least one question has `cognitiveLevel`, checks that at least one question is at `application`, `analysis`, or `engineering-judgement` level
- Reports as a warning if no application-level question exists

### 2.2 Conditional second-tier reasoning

**Changed from per-question to per-lesson:**
- Previously: every question without secondTier was flagged
- Now: at least one secondTier per lesson is required (if questions exist)
- This recognises that recall-level questions do not benefit from "Why?" prompts

### 2.3 Imperative open-response prompts

**Changed from question-mark-only to imperative acceptance:**
- Previously: `prompt.includes("?")` — false positive for imperative prompts
- Now: `prompt.includes("?")` OR prompt starts with an imperative verb (explain, state, describe, calculate, justify, predict, list, identify, recommend, determine, compare, evaluate, analyse, analyze)
- This eliminates 5 false positives across 4 lessons

### 2.4 Improved diagram recommendations

**No change to the validator.** The diagram condition remains keyword-based but is now reported as a warning (not a problem) and is documented as requiring human judgement. The VIQS v1.1 document explicitly states that diagrams should be recommended based on instructional judgement, not keyword matching.

### 2.5 Improved worked-example checks

**No new checks added.** The existing checks (numerical result, assumptions) remain. The VIQS v1.1 document adds evaluation criteria for worked examples (given, method, intermediate results, result, unit check, plausibility, assumptions, limitations) but these are human-review criteria, not automated checks.

### 2.6 Separation of structural and quality warnings

**No change to output format.** The VIQS v1.1 document recommends labelling each check as "structural" or "quality" in the validator output. This is documented but not yet implemented.

### 2.7 Validator change summary

| Change | Type | Status |
|---|---|---|
| Cognitive-level tracking | New check | Implemented |
| Conditional second-tier (≥1 per lesson) | Modified check | Implemented |
| Imperative open-response prompts | Modified check | Implemented |
| Diagram keyword check | Unchanged (warning) | Documented as requiring human judgement |
| Worked-example checks | Unchanged | Documented as requiring human review |
| Structural/quality separation | Not implemented | Documented as recommended |
| Quality score | Not implemented | Documented as recommended |

---

## 3. Regression and compatibility testing

### 3.1 Content gate

```
npm run content:validate
Content gate passed: 10 published course(s), 109 lesson document(s), 112 lesson(s).
Schema, references, quality, hygiene and VIQS conditional checks all verified.
```

**Result:** Pass. All 109 lesson documents pass schema validation with the new optional fields.

### 3.2 Lint

```
npm run lint (tsc --noEmit)
```

**Result:** Clean. No TypeScript errors.

### 3.3 Tests

```
npm test (vitest run)
Test Files  29 passed (29)
Tests       286 passed (286)
```

**Result:** All 286 tests pass. No regressions.

### 3.4 EF-L1 frozen reference behaviour

EF-L1 was not modified. Its content, structure, and rendering are unchanged. The schema changes are backward compatible (optional fields). The validator changes do not affect EF-L1's validation status (it passes with zero warnings).

### 3.5 Cognitive-level validation

Tested by adding `cognitiveLevel` to EF-L1's questions:
- Schema accepts the field ✓
- Validator accepts the field ✓
- Validator checks for at least one application-level question ✓
- Removing `cognitiveLevel` from all questions skips the check ✓

### 3.6 Conditional reasoning requirements

Tested by checking secondTier on EF-L1:
- EF-L1 has 4 questions, all with secondTier → no warning ✓
- Removing secondTier from all questions → warning generated ✓
- Removing secondTier from 3 of 4 questions → no warning (at least one remains) ✓

### 3.7 Imperative prompts

Tested by checking openResponse prompts:
- Imperative prompts ("Explain...", "List...", "State...") are now accepted ✓
- Prompts with "?" are still accepted ✓
- Prompts without "?" and without imperative verb → warning generated ✓

### 3.8 Backward compatibility

All 109 existing lesson documents pass validation without modification. The new fields are optional and have no default values that would change existing behaviour.

### 3.9 Migration requirements

**No migration required.** Both new fields are optional and backward compatible. Existing lesson documents pass validation without changes. Authors can add the new fields incrementally when updating lessons.

---

## 4. Limitations

1. **Cognitive level is optional:** Existing lessons don't have cognitiveLevel classifications. The validator only checks cognitive levels when at least one question has the field. This means the check is effectively inactive for all existing lessons.

2. **Instructional approach is not used by the validator:** The field is available but no validator checks use it yet. Approach-specific conditional requirements are documented but not implemented.

3. **Structural/quality separation not implemented:** The validator output doesn't label checks as "structural" or "quality." This is documented as a recommended enhancement.

4. **Quality score not implemented:** The validator doesn't calculate a percentage of applicable criteria met. This is documented as a recommended enhancement.

5. **Diagram keyword check unchanged:** The crude keyword-based check remains. The VIQS v1.1 document recommends replacing it with instructional judgement, but this requires the `instructionalApproach` field to be populated and used.

6. **No human-review automation:** The validator cannot assess technical accuracy, explanation quality, diagram correctness, or practical effectiveness. These require human review.

---

## 5. Third validation trial

See `docs/VIQS_V1_1_THIRD_VALIDATION_TRIAL.md` for the complete trial report.

### Summary

| Lesson | v1.0 warnings | v1.1 (pre-impl) warnings | v1.1 (post-impl) warnings | Genuine issues remaining |
|---|---|---|---|---|
| EF-L1 | 2 | 0 | 0 | 0 |
| EF-L2 | 6 | 2 | 2 | 1 (no secondTier at application level) |
| EF-L14 | 5 | 1 | 1 | 1 (no secondTier at application level) |
| EF-L19 | 5 | 1 | 1 | 1 (no secondTier at application level) |

The implementation did not change the warning counts (they were already 0/2/1/1 after the v1.1 document changes). The implementation added:
- Cognitive-level tracking (inactive for existing lessons since no cognitiveLevel fields exist)
- Conditional second-tier (≥1 per lesson, not per question)
- Imperative prompt recognition (eliminated 5 false positives)

### Cognitive-level classification

Since no existing lessons have `cognitiveLevel` fields, the cognitive-level check is inactive. The trial report classifies questions manually:

| Lesson | Questions | Application+ | SecondTier on application+? |
|---|---|---|---|
| EF-L1 | 4 (application, understanding, understanding, application) | 2 | Yes (2/2) |
| EF-L2 | 4 (application, recall, understanding, understanding) | 1 | No (0/1) |
| EF-L14 | 4 (recall, recall, recall, application) | 1 | No (0/1) |
| EF-L19 | 4 (recall, recall, recall, engineering-judgement) | 1 | No (0/1) |

### Three weaknesses from previous trial (re-examined)

1. **EF-L2 factual error ("two minutes" vs. "seven minutes"):** The improved process does NOT detect this. It requires human review of numerical claims and plausibility checks. **Human intervention still necessary.**

2. **EF-L14 compressed calculations:** The improved process does NOT detect this. It requires human review of worked example quality and intermediate step completeness. **Human intervention still necessary.**

3. **EF-L19 generic safety instructions:** The improved process does NOT detect this. It requires human review of safety instruction specificity. **Human intervention still necessary.**

### Conclusion

The technical enhancements improve the validator's accuracy (eliminating false positives) and add the foundation for cognitive-level tracking (requiring manual classification). The remaining limitations (conceptual inaccuracies, compressed calculations, generic safety) are inherently invisible to automation and require human review.

The standard is closer to production-ready but requires:
1. Manual cognitiveLevel classification of existing questions
2. Implementation of the recommended validator enhancements (structural/quality labels, quality score)
3. A third validation trial with classified lessons

---

## 6. Deliverables

- `docs/VIQS_TECHNICAL_ENHANCEMENTS.md` (this document)
- `docs/VIQS_V1_1_THIRD_VALIDATION_TRIAL.md` (third validation trial report)
- Schema changes: `schemas/content.ts` (cognitiveLevel, instructionalApproach)
- Validator changes: `build/validate-content.mjs` (cognitive-level tracking, conditional second-tier, imperative prompts)

## 7. Approval boundary

- EF-L1 remains frozen
- No lesson content modified
- No bulk transformation authorised
- Awaiting founder approval before applying VIQS to EF-L2 or any other lesson
