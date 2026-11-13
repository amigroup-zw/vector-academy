# Electrical Fundamentals — Academic Research Repository

This directory is the **research and design foundation** for the Vector flagship
course *Electrical Fundamentals* (EF-101). It is deliberately separate from the
learner-facing content (`content/authoring/electrical-fundamentals.spec.json` and
the generated `content/courses/electrical-fundamentals.json` + lesson documents).

Nothing here is learner-facing. It is the defensible knowledge base from which the
course is authored, and the audit trail that justifies every technical claim in it.

## Files

| File | Purpose |
|---|---|
| `curriculum-and-scope.md` | Academic scope: purpose, target learner, entry requirements, course outcomes, subject boundaries, topic coverage, prerequisite map, expected mathematical and practical competence, assessment and progression. |
| `coverage-matrix.md` | Per-topic coverage matrix: know / understand / calculate / perform / diagnose-or-design / assess. |
| `research-repository.md` | Bibliography, source metadata, topic-to-source traceability, extracted principles, equations, engineering assumptions, conflicting claims and their resolution, standards scope, outstanding questions. |
| `knowledge-specs.md` | Technical knowledge specifications for every major topic (definitions, physical principles, derivations, assumptions, misconceptions, failure modes, safety, references). |
| `verification-records.md` | Technical verification record: every significant equation and number, its verification method, and its result category. |
| `audit.md` | Independent academic quality audit and the outstanding review/approval register. |

## Status convention

Every claim in the learner-facing course is classified in one of the following
categories (never mixed):

- **ESTABLISHED PRINCIPLE** — a scientific or engineering law/definition.
- **ASSUMED VALUE** — a value chosen as a premise for a worked example.
- **ILLUSTRATIVE DATA** — teaching data, never presented as measured.
- **CALCULATED RESULT** — independently recomputed from stated inputs.
- **SIMULATED RESULT** — produced by the Vector MNA solver (labelled SIMULATED).
- **PHYSICAL MEASUREMENT** — a real measured value (none in this course; none fabricated).
- **INFERRED CONCLUSION** — a diagnosis or design decision reasoned from evidence.
- **ENGINEERING REQUIREMENT** — a threshold or practice quoted from a standard/regulation.

## Review status

The whole course is **unreviewed** (subject-matter review outstanding). No claim
is marked academically approved. See `audit.md`.
