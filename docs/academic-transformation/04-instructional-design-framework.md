# 4. Proposed Vector Instructional Design Framework

## 4.1 Core principle
A lesson is not a document type; it is an **instructional sequence** chosen for the concept. The fixed template is replaced by a composable architecture in which blocks are selected and ordered according to the concept's nature.

## 4.2 The Vector Teaching Cycle (VTC)
A default 14-stage sequence, used as a checklist, not a mandate:

1. Establish the engineering problem (a real situation with stakes).
2. Activate prerequisite knowledge (short recall, no grading).
3. Introduce the physical phenomenon (observation or demonstration).
4. Develop an intuitive mental model (analogy, with its limits stated).
5. Build the formal technical explanation (definitions, laws as conservation).
6. Develop the mathematical relationships (derivation, assumptions, units).
7. Demonstrate worked examples (full → faded → independent).
8. Investigate variations and edge cases (what changes the answer).
9. Apply to an engineering situation (design decision with constraints).
10. Practise with progressively less guidance (self-explanation, then independent).
11. Conduct experiments or simulations (predict → measure → explain).
12. Diagnose misconceptions (named, tied to distractors).
13. Assess independent understanding (multi-level, transparent marking).
14. Consolidate and connect to subsequent topics (summary + next steps).

A lesson may omit stages that do not serve the concept, but must justify the omission in its `instructionalPattern` field.

## 4.3 Discipline-adaptive patterns

| Discipline | Primary pattern | Key blocks |
|---|---|---|
| Circuit theory | Concept → law → derivation → worked example → edge case → lab | explanation, equation (derivation), workedExample, misconceptions, practical |
| Electronics (non-linear) | Characteristic curve → compare with ideal → parameter sweep → design | diagram, experiment, guidedCalculation |
| Control engineering | Model → behaviour → simulation → stability boundary | equation, experiment (parameter sweep), openResponse |
| Embedded systems | Requirement → code → hardware → debug → trace | scenario, practical, openResponse |
| Engineering design | Brief → constraints → alternatives → trade-off → verification | scenario, rubric, openResponse |

## 4.4 Cognitive-load rules
- One concept per screen; expandable derivations.
- Pre-train component names and symbols before the procedure.
- Segment long lessons; target 15–25 minutes per lesson.
- No decorative text; every sentence must earn its place.
- Diagrams carry the explanation; text annotates the diagram.

## 4.5 Mobile-first rules
- Touch targets ≥ 44 px; diagrams zoomable; tables horizontally scrollable.
- Collapsible sections for derivations and references.
- No hover-only affordances.
- Lab controls are large buttons, not drag gestures, on small screens.

## 4.6 Block-level extensions (proposed schema additions)
- `equation.kind` already supports `derivation`; add `steps: string[]` for step-by-step derivation.
- `workedExample`: add `stages: "full" | "faded" | "independent"` and `selfExplanationPrompt`.
- `practical`: add `predictions: string[]` and `acceptanceCriteria: string[]`.
- `question`: add `confidence: boolean` and `secondTier: string`.
- New block `mentalModel` (analogy + limits) and `prediction` (predict-before-reveal).

These are proposals; they require a schema change and a migration. Until then, the same information is carried in existing blocks with clear headings.

## 4.7 Reviewability
Every lesson declares `instructionalPattern` (one of the patterns above or "custom" with justification) and `estimatedMinutes`. The build gate checks that a declared pattern's required blocks are present.
