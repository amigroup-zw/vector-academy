# 13. Technical Implementation Plan

## 13.1 Phase 0 — This programme (done)
- Critical evaluation, correction report, research, frameworks, architecture, reference lesson, worked problem, lab spec, blueprint, comparison, plan, acceptance criteria.
- One staged demonstration lesson authored and validated.

## 13.2 Phase 1 — Schema and tooling (proposed, not implemented)
- Add optional fields: `instructionalPattern`, `equation.steps`, `workedExample.stages`, `practical.predictions`/`acceptanceCriteria`, `question.confidence`/`secondTier`, new block types `mentalModel`, `prediction`.
- Extend build gate to check pattern-required blocks.
- Add a `content:stage` helper to move files between staged/published with reference updates.

## 13.3 Phase 2 — Content (one lesson at a time)
- Author lessons 2–10 of the series under the pipeline (doc 05), each with independent technical verification.
- Promote only after review approval.

## 13.4 Phase 3 — Platform
- Lecturer view, annotation, export of course packages with integrity hashes.
- Confidence-based marking and two-tier items in the player.
- Prediction-before-reveal in the lab UI.

## 13.5 What is NOT changed
- No existing course is modified.
- No existing lesson is deleted or overwritten.
- No tests are changed.
- The solver, safety state machine, assessment and storage remain as-is.
- The content gate remains the authority on published content.

## 13.6 Risks
- Authoring quality depends on the verifier being genuinely independent (different agent/person).
- Mobile UX of expandable derivations must be tested on real devices.
- Staged lessons can drift from the schema if the schema changes; re-validate on every schema change.
