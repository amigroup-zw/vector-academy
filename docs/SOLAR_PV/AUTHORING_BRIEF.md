# Solar PV Engineering — Lesson Authoring Brief (internal)

This brief is for authors of the PV-201 lesson documents. It is not learner-facing.

## 1. Files and metadata

- Write each lesson to `content/lessons/<docId>.json`.
- Required top-level fields: `id`, `courseId` (`solar-pv-engineering`), `moduleId`,
  `title`, `subtitle`, `estimatedMinutes`, `prerequisites`, `objectives`, `blocks`,
  `references`, `provenance`, `review`, `integrity`.
- Take `title`, `moduleId` and the outcome list from `content/courses/solar-pv-engineering.json`.
  Derive 4–5 objectives from those outcomes. Objective ids use a short lesson prefix:
  e.g. lesson `pv-dc-array-circuits` uses `pvdc-obj1` … `pvdc-obj5`.
- `provenance.requiresReview` must be `true`, `review.status` `unreviewed`,
  `review.reviewVersion` `2.0.0`.
- Document-level `references` must be non-empty and mirror the `references` block (a
  reduced list is acceptable, but every id used in the block should exist at document
  level).
- `integrity.establishedPrinciples` and `integrity.educationalModels` must be non-empty.
- No `TODO`, `TBD`, placeholder text, or invented clause numbers.

## 2. Mandatory block sequence

Every lesson must contain, in a sensible order:

1. `explanation` — at least 2 paragraphs, with `keyPoints`.
2. `terminology` — only where symbols/units are used.
3. At least one `diagram` using an available PV figure kind (see §3).
4. At least one `workedExample` with a numeric result and explicit assumptions.
5. At least one `misconceptions` block.
6. `questionSet` — 4–6 questions. Every question needs `hints` (≥2),
   `misconceptions` (at least the wrong options that need correcting), `assesses`
   (objective ids), `cognitiveLevel`. At least one question must be
   `application`, `analysis` or `engineering-judgement`. At least one question in the
   lesson must carry `secondTier`.
7. `openResponse` — 1 prompt, `assesses` ≥1 objective, ≥4 `criteria`.
8. `practical` — steps, `safety`, `evidence`, `predictions`, `acceptanceCriteria`
   (physical or supervised where the lesson is practical).
9. `summary` — ≥3 points and `nextSteps`.
10. `competencyEvidence` — canonical competency ids only (see §5).
11. `references` — SRC ids from `docs/SOLAR_PV/02_SOURCE_REGISTER.md`.

Add `equation`, `table`, `datasheet`, `guidedCalculation`, `scenario` or `rubric`
blocks where they improve the lesson. If you use an `equation`, you must also use a
`workedExample` (quality gate warning) and define the symbol in `terminology` or the
equation `description`.

Every objective id in `objectives` must appear in at least one `assesses` array
(questionSet, openResponse or scenario task), and no assessment may cite an unknown
objective id.

## 3. Available diagram kinds

Use only these kinds (defined in `src/ui/pvFigures.ts`):

```
pv-cell-construction, pv-pn-junction, pv-iv-curve, pv-series-parallel,
pv-bypass-diode, pv-standalone-system, pv-grid-tied-system, pv-hybrid-system,
pv-ac-dc-coupled, pv-mppt-operation, pv-dc-protection, pv-single-line-diagram,
pv-earthing-bonding, pv-mounting-structure, pv-installation-sequence,
pv-test-setup, pv-fault-paths, pv-battery-bank, pv-shading-geometry,
pv-string-voltage-window, pv-energy-balance, pv-cable-routing
```

Plus the generic kinds: `block-diagram`, `system-architecture`, `waveform`,
`phasor-diagram`, `electrical-network`, `timing-diagram`.

Every diagram needs a meaningful `caption` (≥5 characters) and a `description`.
Do not use decorative images. A diagram that does not carry engineering information
is a defect.

## 4. Interactive tools and engine

- `guidedCalculation.recompute` must be a plain arithmetic expression in the input
  keys (digits, letters, spaces, brackets, `+ - * /`), and `numericAnswer` must be
  the value for the default inputs.
- Lab ids that exist: `pv-lab`, `pv-design-studio`. Reference the Design Studio where
  sizing, string window, voltage drop or pumping is being taught.
- The engine functions in `engine/pvDesign.ts` are:
  `sizeArray`, `sizeBattery`, `stringWindow`, `voltageDrop`, `chargeControllerCurrent`,
  `checkInverter`, `sizePumping`. Do not restate a different formula from the one the
  engine uses.

## 5. Canonical competency ids

Use only these ids in `competencyEvidence` (from
`research/VECTOR_COMPETENCY_FRAMEWORK.md`):

```
C1.1 C1.2 C1.3 C1.4 C1.5
C2.1 C2.3 C2.4 C2.6 C2.7 C2.8
C3.1 C3.2 C3.3 C3.4 C3.5 C3.6
C4.1 C4.2 C4.3 C4.5
C5.1 C5.2 C5.3 C5.4 C5.5
C6.1 C6.2 C6.5 C6.7 C6.8
C8.1 C8.2 C8.3 C8.4
```

`C2.9` and `C6.9` do not exist in the framework — do not use them.

## 6. Technical integrity rules

- Mark any numeric module, inverter, battery or cost value as illustrative unless a real
  datasheet is supplied with the exercise. Use `datasheet` blocks with
  `"illustrative": true` and a `note`.
- State assumptions and limitations on every worked example.
- Zimbabwe: describe requirements as authority-confirmation items (ZETDC, ZERA, SAZ,
  local authority). Do not assert a tariff, export limit, licence class, clause or
  approval outcome.
- Do not invent standards, clause numbers, manufacturer models or measured data.
- Use SI units consistently; show the unit check.
- Distinguish DC and AC quantities explicitly.
- Safety statements must be specific: isolation, proving dead, PPE, two-person rule
  where relevant, no work on energised DC arrays.

## 7. Validation before hand-off

Run:

```
node -e "JSON.parse(require('fs').readFileSync(process.argv[1],'utf8'))" content/lessons/<file>.json
```

and confirm the file parses. Then check by inspection:

- every objective is assessed;
- every question has ≥2 hints and non-empty misconceptions;
- `summary.points.length >= 3`;
- `explanation.paragraphs.length >= 2`;
- every reference has `access` and a traceability field;
- no duplicate block ids.

Do not edit the course JSON, `program.ts`, tests, or any file outside your assigned
lesson documents.
