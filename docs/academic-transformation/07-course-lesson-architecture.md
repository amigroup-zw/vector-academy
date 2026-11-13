# 7. Redesigned Course and Lesson Architecture

## 7.1 Principle
Split the 45-minute monolith into a sequenced series. Each lesson: 15–25 minutes, one primary objective, explicit prerequisite links, and a declared instructional pattern.

## 7.2 Proposed series: "DC Circuit Fundamentals and Fault-Finding"

| # | Lesson id (proposed) | Title | Primary objective | Pattern | Est. min |
|---|---|---|---|---|---|
| 1 | ef-cf-l1 | Electric Charge, Energy and Potential Difference | Define voltage physically | concept-first | 20 |
| 2 | ef-cf-l2 | Current and the Continuity of Charge | Define current; state KCL | concept-first | 15 |
| 3 | ef-cf-l3 | Resistance and Ohm's Law | State and apply Ohm's law with units | concept → derivation | 20 |
| 4 | ef-cf-l4 | Electrical Power and Energy | Derive and apply power formulas | derivation → application | 20 |
| 5 | ef-cf-l5 | Closed Paths, Open and Short Circuits | Derive and recognise fault signatures | concept → edge cases | 20 |
| 6 | ef-cf-l6 | Worked Problems: Series Circuits and Component Selection | Solve and justify a selection | worked-example fading | 25 |
| 7 | ef-cf-l7 | Non-Ideal Sources: Internal Resistance | Explain and compute terminal voltage | concept → derivation | 15 |
| 8 | ef-cf-l8 | Temperature and Resistance in Lamps | Explain non-ohmic behaviour | concept → data | 15 |
| 9 | ef-cf-l9 | Practical: 12 V Lamp Open-Fault Investigation | Diagnose using measurement | inquiry lab | 30 |
| 10 | ef-cf-l10 | Assessment and Consolidation | Independent demonstration | assessment | 20 |

Total ≈ 200 minutes, replacing one 45-minute lesson that claimed to cover all of it. The existing l2/l3/l4 keep their scope but are re-sequenced to follow this series.

## 7.3 Lesson template (composable)
Required for every lesson: `explanation` (context), `summary`, `references`, `prerequisites`, `objectives`, `integrity`, `review`, `provenance`. Optional, selected by pattern: `terminology`, `equation`, `workedExample`, `guidedCalculation`, `table`, `practical`, `misconceptions`, `questionSet`, `openResponse`, `scenario`, `rubric`, `competencyEvidence`, `provenanceReport`.

## 7.4 Status of existing files
Existing lessons remain untouched. The new series is added as staged documents (unreferenced) so the content gate stays green. Promotion to published requires a course registration change and review approval.
