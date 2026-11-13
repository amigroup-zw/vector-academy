# 6. University-Quality Assurance Framework

## 6.1 Evaluation dimensions
Each course/lesson is scored on:
1. Curriculum completeness
2. Conceptual depth
3. Mathematical rigour
4. Technical correctness
5. Instructional quality
6. Diagram quality
7. Worked-example quality
8. Practical relevance
9. Assessment validity
10. Source integrity
11. Accessibility
12. Academic coherence

## 6.2 Performance levels

| Level | Description |
|---|---|
| **Unacceptable** | Fails a gate; cannot be published. |
| **Acceptable** | Meets minimum: schema valid, objectives assessed, references present, no confirmed errors. |
| **Strong** | Adds derivation, edge cases, a practical with acceptance criteria, and a rubric. |
| **Exceptional** | Adds independent verification, lecturer-ready depth, and auditable evidence. |

## 6.3 Review gates by risk
- **Low risk** (terminology, orientation): single reviewer, title-verified sources acceptable.
- **Medium risk** (calculations, component selection): technical verifier + academic reviewer; full-text-verified sources for quoted values.
- **High risk** (electrical safety, protection, fault-finding, live work): two independent technical reviewers, standards-body sources, and a documented safety review. No "approved" status without named reviewer and date.

## 6.4 External review policy
- Do not describe content as university-approved, accredited or academically verified without the relevant external review.
- `review.status = approved` requires a named reviewer and date.
- Institutional approval and versioned course releases are future capabilities; model them as metadata fields (`institution`, `approvalReference`, `releaseVersion`) without claiming they exist.

## 6.5 Lecturer-facing affordances (proposed)
- Read-only "lecturer view" showing objectives, derivations, references, and assessment rubrics.
- Comment/annotation on blocks (stored locally first).
- Export of a course package with integrity hashes for offline use.

## 6.6 Metrics
- % of objectives assessed (target 100%).
- % of questions with hints + misconception feedback (target 100%).
- % of equations with derivation or assumptions (target 100% for non-trivial).
- % of technical claims mapped to a source (target ≥ 90%).
- Confirmed-error count (target 0 before approval).
- Mobile usability: Lighthouse accessibility score ≥ 90 on a representative lesson.
- Learner time-on-task vs estimated (within ±30%).
