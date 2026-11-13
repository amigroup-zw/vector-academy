# Electrical Fundamentals — Build, Test and Validation Report

**Date:** 2026-11-13
**Course:** Electrical Fundamentals (EF-101) — rebuilt in place, id `electrical-fundamentals`

## Automated gates (all passing)

| Gate | Command | Result |
|---|---|---|
| Course build + quality gate | `node build/build-courses.mjs electrical-fundamentals` | 6 modules, 23 lessons, all meet the quality bar |
| Content gate | `npm run content:validate` | Passed — 10 courses, 109 lesson documents, 112 lessons (schema, references, quality, hygiene) |
| Unit/integration tests | `npm test` | 27 files, 276 tests passed |
| Type check | `npm run lint` (`tsc --noEmit`) | Clean |
| Production build | `npm run build` | PWA built, 13 precache entries (3156 KiB) |

## What changed

- **Builder** (`build/build-courses.mjs`): carries through authored `experiences` and
  `instructionalPattern`; includes `simulation`/`circuit` in the block order; carries
  through course identity fields (`code`, `syllabus`, `requiredEquipment`,
  `assessmentMethodology`, etc.).
- **Course** (`content/authoring/electrical-fundamentals.spec.json`): new authored
  specification. 6 modules, 23 lessons, 23 syllabus topics, 10 canonical competencies.
- **Lessons**: 23 generated documents (`content/lessons/electrical-fundamentals-ef-l*.json`),
  replacing the previous 10 hand-written lessons (deleted as orphaned).
- **Pathways** (`src/data/program.ts`): the four foundation stages now cover ef-m1…ef-m6.
- **Tests**: `circuitBlock.test.ts`, `experienceView.test.ts`, `referenceCourse.test.ts`
  updated to the rebuilt course's structure.

## Interactive experiences implemented

- `simulation` (ohms-law) — ef-l4: parameter exploration of V, R, I.
- `circuit` (MNA solver-backed) — ef-l6 (divider + open), ef-l9 (source loading). Every
  readout recomputed by the solver; labelled SIMULATED.
- `guidedCalculation` (with recompute) — ef-l3 (R = ρL/A), ef-l5 (resistor derating), ef-l8 (reduction).
- Laboratories — ef-l20 (`electronics`: Ohm's law/divider), ef-l21 (`lamp-12v-open-fuse`:
  fault-finding), both scored (diagnosis/method/safety).
- `scenario`, `openResponse`, `rubric`, `questionSet` (hints + misconception feedback) throughout.

## Delivery status (per the review register)

- **Complete** — curriculum, research repository, coverage matrix, knowledge specifications,
  verification records, authored course (23 lessons), assessment bank, competency mapping.
- **Implemented and tested** — course build, content gate, 276 tests, production PWA build.
- **Technically verified** — all equations and numbers independently recomputed
  (`verification-records.md` V-1…V-15); the two-source network solved by both nodal and mesh.
- **Academically reviewed** — **not done.** Every document is `requiresReview` / `unreviewed`.
- **Still awaiting review** — technical (SME), safety, educational, legal/jurisdictional,
  accessibility review.
- **Not implemented** — none within scope; manual mobile/offline/accessibility capture is
  outstanding (see `audit.md`).

## Honest limitations

- The source-library lecture slides carry equations as images (not machine-extractable); all
  equations were re-derived and cross-checked against cited textbooks rather than copied.
- No physical measurement or manufacturer specification is presented in the course; all
  example values are flagged illustrative, and all simulated results are labelled SIMULATED.
- The Vector MNA solver is linear-resistive; non-linear/AC content is out of scope (as it
  already is elsewhere in the programme).
