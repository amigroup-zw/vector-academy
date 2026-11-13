# Stage 1 Audit — Learning Experience Transformation (started)

## Scope of this audit pass
Initial code/content audit focused on the reference lesson **"Circuit Fundamentals: Sources, Loads and Closed Paths"** (`electrical-fundamentals-l1`, course `electrical-fundamentals`, module `ef-m1`, topic `ef-t1-1`) and the platform capabilities required to transform it from a document-style lesson into a journey-based learning experience.

## Actual current architecture (observed)

### Lesson/content model
- `schemas/content.ts` defines a structured block-based `LessonContentDocument` with:
  - curriculum/identity fields, objectives, blocks, references, provenance, review, integrity
  - optional `experiences: LearningExperience[]` where each experience has `id`, `mode`, `title`, `purpose`, `blockIds`, `framing`, `learnerTask`, `exitCriteria`
  - supported experience modes: `concept`, `derivation`, `worked-problem`, `simulation`, `laboratory`, `case-study`, `design-challenge`, `fault-finding`, `assessment`, `competency`
- Blocks are data (not markup) rendered by `src/ui/lessonBlocks.ts` and include explanation, terminology, equation, diagram, workedExample, table, datasheet, experiment, simulation, guidedCalculation, questionSet, openResponse, scenario, practical, misconceptions, references, rubric, summary, competencyEvidence, provenanceReport.
- `src/ui/lessonBlocks.ts` provides interaction/assessment handlers for simulations (incl. `ohms-law`), guided calculations (with recompute/checking), question sets (hints/misconception feedback + objective evidence), open responses, scenarios, experiments/practicals, and objective demonstration callbacks.

### Rendering model
- `src/data/lessonContent.ts` eagerly loads and schema-validates `content/lessons/*.json`; invalid docs are quarantined (not rendered).
- `src/data/publishedContent.ts` resolves published vs approved local revision (approved-only replacement).
- `src/main.ts` `renderStructuredLesson`:
  - if `doc.experiences` exists/non-empty => renders **journey experience** via `renderExperienceView` into `#journeyMount` (page class `page-journey`), with completion/evidence handlers.
  - else => renders document layout (prerequisites/objectives + all blocks in sequence + sidebar integrity/competency/review panels).
- `src/ui/experienceView.ts` is a step-based journey renderer (per-experience stage, framing/task/exit criteria, mode styling/glyphs/gauges, progress rail, previous/continue navigation, completion view) that reuses `renderBlocks` + `activateLessonBlocks` per stage.

### Existing reusable capability (important)
- The platform already treats **experiences as first-class presentation units** when provided, but content authoring is mixed: some lessons have journeys (e.g. `electrical-fundamentals-l2.json` has 8 experiences), others remain block documents (e.g. `electrical-fundamentals-l1.json` has 16 blocks, no `experiences`).
- Rich interactive/assessment primitives already exist (ohms-law simulation, recomputing guided calculations, scenario tasks, practical activities, misconception-aware feedback). This is a strong base to reuse rather than duplicate.

## Reference lesson current state (`content/lessons/electrical-fundamentals-l1.json`)
- Title: **"Circuit Fundamentals: Sources, Loads and Closed Paths"** (45 min, ef-m1/ef-l1)
- Structure: 16 sequential blocks (explanation, terminology, equations, worked example, guided calculation, table, practical, misconceptions, question set, open response, references, summary, competency evidence) with **no `experiences`**.
- Pedagogical issue: despite structured blocks, it reads as a long technical document; it does not open with an investigative problem journey, lacks prediction-before-reveal flow, and does not orchestrate simulation/measurement reasoning as a staged learner task.
- Technical content is largely sound but should be strengthened for the transformation: clearer physical framing, explicit assumptions/units/plausibility checks, better open-vs-short diagnostic progression, and an independent transfer challenge aligned to objectives.

## Stage 1 architectural decision (for this implementation increment)

### Preserve
- Existing schema primitives, block types, simulation/assessment handlers, `renderExperienceView`, content validation/quarantine pipeline, provenance/integrity/review fields, course/module wiring (`contentRef`), and existing engines/labs.

### Change now (targeted, backward-compatible)
- **Transform ef-l1 into an explicit experience-based journey** by adding a coherent `experiences` sequence and reorganizing/augmenting its blocks (same lesson id and course mapping) so the learner encounters: problem framing -> prediction/exploration -> conceptual/physical meaning -> derivation -> guided practice -> fault-finding investigation/application -> assessment/independent transfer.
- Reuse existing block types/modes and `ohms-law` simulation/guided calculation/question/scenario/open-response/practical capabilities; no duplicate systems.
- Improve learner-facing presentation quality for journey lessons where needed (CSS/renderer refinements) without breaking other lessons.

### Defer (larger follow-on work)
- Full platform-wide migration of every lesson into bespoke journeys.
- Major schema redesign beyond what is necessary (current model is sufficient for a high-quality reference journey).
- Authoring-studio workflow redesign for instructional journey design (separate stage).

## Immediate implementation plan (Stage 2/3 for reference lesson)
1. Redesign ef-l1 content into staged experiences with meaningful framing, learner tasks, and exit criteria.
2. Ensure technical rigor: V/I/R/P/E definitions and units, Ohm's law assumptions, open/short signatures, measurement interpretation, resistor selection/derating, plausibility checks.
3. Add prediction, interactive investigation (simulation), participatory worked/guided problem-solving, misconception-targeted checks, and an unfamiliar transfer challenge.
4. Validate (`content:validate`/build/tests as feasible), fix regressions, and verify rendering path.
5. Document what was implemented and remaining gaps.
