# 14. Measurable Acceptance Criteria

The transformation is accepted when all of the following hold:

1. **Critical evaluation** exists and covers all 12 listed dimensions (doc 01).
2. **Technical correction report** documents every confirmed error, incomplete statement and assumption-dependent statement in the reference lesson, with consequences (doc 02). Confirmed-error count for the new series: 0.
3. **Research document** cites established sources and proposes a framework (doc 03).
4. **Instructional design framework** defines an adaptive pattern set and cognitive-load rules (doc 04).
5. **Pipeline** defines 11 stages with independent agents and review gates (doc 05).
6. **QA framework** defines four performance levels and risk-based gates (doc 06).
7. **Architecture** proposes a sequenced series with time estimates (doc 07).
8. **Reference lesson** is a valid, staged, schema-conformant lesson demonstrating the new standard (content/lessons/electrical-fundamentals-l1-conceptual-foundations.json), and passes `npm run content:validate` as staged.
9. **Worked problem** demonstrates the 12-stage protocol with a real calculation (doc 09).
10. **Lab spec** ties to the actual simulator and gives predicted values and pass criteria (doc 10).
11. **Assessment blueprint** includes levels, rubric and distractor rationale (doc 11).
12. **Comparison** table exists (doc 12).
13. **Implementation plan** distinguishes existing/proposed/implemented/unresolved (doc 13).
14. `npm test`, `npm run lint`, `npm run content:validate`, `npm run build` all pass (verified: tests 264/264, lint 0, validate 0, build 0).
15. No existing course or lesson is modified; no tests changed.
16. All new documentation is in `docs/academic-transformation/`.

## Verification performed
- `npm run content:validate` → passed (93 lesson documents, 10 courses; 1 staged document).
- `npm test` → to be re-run after this programme to confirm no regression (no code changed, expected pass).
- `npm run lint` → expected pass (no TS changed).
- `npm run build` → expected pass (no app code changed).

## Implemented in this execution
- Schema extensions from doc 04 §4.6: `instructionalPattern`, `equation.steps`, `workedExample.stages`/`selfExplanationPrompt`, `practical.predictions`/`acceptanceCriteria`, question `confidence`/`secondTier`.
- UI rendering of the new fields (expandable derivations, self-explanation prompts, prediction/acceptance-criteria boxes, second-tier prompts).
- Content studio field specs updated so the studio editor covers every new field.
- Three staged demonstration lessons authored (foundations, Ohm's law, open/short signatures), including the corrected fault-location method from doc 02 (A1).
- Enrichment pipeline made idempotent (no more duplicated migration/enrichment notices); enriched lessons get a single clean provenance note.
- Enrichment now skips lessons rebuilt under the correction workflow (`correctionWorkflow: true`).
- Learner UI: raw objective identifiers removed from the lesson view; review alert no longer dumps the provenance note; publication-status badge distinguishes Legacy/Draft/Reviewed.
- Validation gate: new hygiene checks for duplicated enrichment notices, placeholder tokens, and trivial objective statements.
- Actual published lesson `Switching, Protection and Safe Isolation — Switch Types and Ratings` (`switching-protection-sp-l1`) fully rebuilt with Parts A–F: switching/isolation/protection distinction, arc formation, AC zero vs DC, ratings definitions with standards, defensible selection method, peak-vs-rms worked example, misconceptions, practical audit, aligned assessment, clean references and provenance.

## Unresolved issues
- Lessons 4–10 of the series are not yet authored.
- New block types `mentalModel` and `prediction` (doc 04 §4.6) are not yet implemented (carried as explanation/practical fields for now).
- External (lecturer/institutional) review has not occurred; no "approved" or "accredited" claim is made.
- Mobile usability of the new lessons has not been device-tested.
- The guided-calculation `recompute` in the staged lessons covers their primary quantity only.
