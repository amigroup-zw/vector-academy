# Vector — Content Architecture Audit and Rebuild

**Status:** Phase 8 deliverable (critical content quality rebuild).
**Scope:** Audit of the pre-existing lesson model, the specification that replaces it,
the structured content model, the rebuilt Solar Irradiance and Insolation lesson,
and the validation record.

---

## Part 1 — Audit of the existing content architecture (before the rebuild)

### 1.1 How lesson content was structured
A lesson was a JSON object in `content/courses/<course>.json`:

```json
{
  "id": "pv-pilot-l1",
  "title": "Solar Energy Science",
  "type": "lesson",
  "content": "paragraph\n\nparagraph\n\nkey idea...",
  "outcomes": ["Distinguish irradiance and insolation", "..."],
  "knowledgeChecks": [ { "id": "...", "question": "...", "options": [], "correctIndex": 2, "explanation": "..." } ],
  "estimatedMinutes": 20
}
```

### 1.2 Storage
Hardcoded text inside the course JSON. There was no separate content document, no
versioning of lesson content independent of the course, and no mechanism for a
subject expert to contribute a lesson without editing a course file and the
application code.

### 1.3 Content types the renderer supported
`LessonSchema.type` allowed `lesson | knowledge_check | lab | assessment`. The
renderer (`renderLesson` in `src/main.ts`) treated all of them identically:
split `content` on newlines into `<p>` elements, then append knowledge checks.

### 1.4 Support for the required technical elements
| Element | Supported before? |
|---|---|
| Equations | **No.** Plain text only; no equation type, no units handling, no assumption labelling. |
| Diagrams | **No.** Only the lab SVG; lessons had no visual explanation of any kind. |
| Interactive experiments | **No** inside lessons (lab only, separate route). |
| Worked examples | **No.** Prose only; no structured given/find/method/result/unit-check form. |
| Terminology / units tables | **No.** |
| Datasheet extracts | **No.** |
| Guided / independent problems | **No.** Only recall-style multiple choice. |
| Open-response questions | **No.** |
| Engineering scenarios | **No.** |
| Practical activity instructions | **No.** |
| Assessment rubrics | **No.** |
| References per lesson | **No.** Only a course-level `technicalReferences: string[]`. |
| Misconceptions | **No.** |
| Competency evidence mapping | **No.** |

### 1.5 Duration
`estimatedMinutes` was **hand-assigned** in the content file. Nothing computed,
checked or reconciled it against content volume.

### 1.6 Learning outcomes → assessment linkage
Outcomes were free-text strings. Nothing linked an outcome to the question that
demonstrated it. A question could assess nothing; an outcome could be
undemonstrated. `competencyEvidence` did not exist.

### 1.7 Progress and assessment persistence
- Lesson completion: `progress.completedLessons` (IndexedDB `progress` store
  after Phase 1; previously `localStorage`).
- Knowledge checks: a correct answer marked the lesson complete. The answer,
  the reasoning and the hint history were **not** stored.
- Practical attempts: IndexedDB `attempts` with score breakdown, action log and
  measurements.
- Competency evidence: three independent channels (knowledge / simulated /
  verified) since Phase 6.

Gap: no record of *which* objectives were demonstrated, and no record of the
learner's own reasoning.

### 1.8 References and technical sources
Only a flat `technicalReferences: string[]` at course level, with no author,
edition, publisher, year, identifier, access route or verification status. A
reference could not be checked, audited or licensed.

### 1.9 Actual limitations of the content model and renderer (summary)
1. **Prose-only model.** Physics, mathematics, diagrams, worked examples and
   laboratory procedures were all flattened into paragraphs.
2. **No separation of content from presentation.** Rendering logic lived inside
   `src/main.ts` alongside routing and state.
3. **No assessment rigour.** Recall-only multiple choice, no partial credit,
   no reasoning capture, no rubric, no open response.
4. **No traceability.** Objectives were not linked to assessments or
   competencies, so coverage could not be verified.
5. **No source integrity.** References were unverifiable strings; the distinction
   between established principle, simplified model and manufacturer data did not
   exist in the data model.
6. **No instrument for content review.** A reviewer could not see which
   statements were assumptions, which were data, or which claims needed
   checking.

---

## Part 2 — Technical lesson specification (replaces the old model)

A substantial technical lesson supports the following sections where relevant.
Short introductory lessons may remain short; durations are set by the content,
not inflated.

1. Learning context and prerequisites
2. Learning objectives (with identifiers and KNOW/DO/PROVE kind)
3. Scientific foundations
4. Detailed conceptual explanation
5. Technical terminology, symbols and units
6. Mathematical development and derivations (equations with units and assumptions)
7. Diagrams and visual explanations
8. Worked examples with intermediate steps, unit checks and limitations
9. Equipment and manufacturer documentation (datasheet extracts)
10. Interactive exploration (linked experiments)
11. Guided exercises (guided calculation)
12. Independent engineering problems (scenario tasks)
13. Common misconceptions
14. Real-world engineering applications
15. Practical activities and safety considerations
16. Knowledge assessment (with hints and misconception feedback)
17. Applied engineering assessment (open response + rubric)
18. Technical references and further reading (with edition/access/verification)
19. Learning summary and next steps
20. Competency evidence and progression

---

## Part 3 — Revised structured content model

Implemented in `schemas/content.ts`; lesson documents live in
`content/lessons/` and are loaded by `src/data/lessonContent.ts`; presentation
lives in `src/ui/lessonBlocks.ts`.

### Block types (18)
`explanation`, `terminology`, `equation`, `diagram`, `workedExample`, `table`,
`datasheet`, `experiment`, `guidedCalculation`, `questionSet`, `openResponse`,
`scenario`, `practical`, `misconceptions`, `references`, `rubric`, `summary`,
`competencyEvidence`.

Every block is Zod-validated, so an invalid or incomplete block fails the
build rather than rendering broken.

### Design rules encoded in the model
- **Content is data.** No markup in content files; diagrams are declared by
  `kind` and generated by the renderer.
- **Assessments declare what they assess.** `questionSet.questions[].assesses`,
  `openResponse.assesses`, `scenario.tasks[].assesses` reference objective ids.
  `unassessedObjectives()` reports objectives with no assessment, and the lesson
  page shows it.
- **Integrity is explicit.** `integrity` separates established principles,
  simplified educational models, illustrative data, manufacturer data and
  engineering requirements. Tables and datasheets carry an `illustrative` flag
  that is rendered as a visible label.
- **References are auditable.** Author, title, edition, publisher, year,
  identifier, access route and verification status.
- **Rubrics are explicit.** Criteria with at least two named performance levels.

### Legacy compatibility
Lessons without `contentRef` continue to render through the legacy path, so
existing courses and their progress data are unaffected.

---

## Part 4 — Rebuilt lesson: Solar Irradiance and Insolation

`content/lessons/solar-irradiance-and-insolation.json`, referenced by
`pv-pilot-l1` in the Solar PV pilot course.

- **8 learning objectives** (ids `irr-obj-1` … `irr-obj-8`), each with a
  KNOW/DO/PROVE kind.
- **33 blocks** covering all 18 block types.
- **5 equations** (P_incident = G·A; H = ∫G dt; P_elec ≈ G·A·η; Cooper's
  declination; cos θ), each with units and stated assumptions.
- **4 SVG diagrams** (solar spectrum with band-gap cut-off; atmospheric
  attenuation; solar geometry on a tilted surface; the resource-to-delivered-energy
  chain).
- **3 worked examples**, each with given/find, method steps, result, unit check,
  assumptions and explicit limitations:
  - *Example A* interrogates the "1 kW array → 0.5 kW at 500 W/m²" statement:
    assumption set, why it is only approximately true, and a defensible
    restatement.
  - *Example B* rebuilds the estimate from module area and efficiency:
    P_incident = G·A → η from the datasheet → temperature derate → inverter
    efficiency, with unit checks, showing the naive linear estimate is about
    15 % high.
  - *Example C* integrates an hourly irradiance profile to 4.29 kWh/m²/day
    (4.29 peak sun hours) with the integration assumptions stated.
- **1 interactive experiment** (irradiance and cell temperature → Voc, Isc, Pmax
  and the ratio to STC, computed with the validated PV model) plus four
  observation prompts that require explanation, not just recording.
- **1 guided calculation** with five inputs, a step-by-step method, an
  automatically checked answer (recomputed from the learner's own inputs) and a
  model answer with unit guidance.
- **1 engineering scenario** (shaded rooftop, 2 strings × 6 modules) with four
  tasks of increasing difficulty, each with guidance and objective mapping.
- **7 knowledge questions** with progressive hints and misconception feedback
  explaining the reasoning behind each wrong option.
- **1 applied open-response assessment** with six criteria and a minimum length
  that warns rather than pads, plus a **three-criterion rubric** with three
  performance levels.
- **1 practical activity** with steps, safety notes and required evidence,
  linked to the PV virtual laboratory.
- **6 common misconceptions** with corrections.
- **9 references** with edition, access route and verification status, plus a
  technical integrity record distinguishing principles, models, illustrative data
  and requirements.

### Correction of the simplified engineering treatment
The previous statement *"A 1 kW array at 1000 W/m² produces 1 kW; at 500 W/m² it
produces approximately 0.5 kW"* is now treated as an object of analysis rather
than a fact. The lesson states the assumption set (constant efficiency, 25 °C
cell, MPP operation, no losses, plane-of-array irradiance), explains why the
relationship is only approximately linear (Voc rises logarithmically), quantifies
the temperature, soiling, mismatch, clipping, spectral and inverter effects, and
replaces the statement with a defensible form:
P_dc ≈ P_STC × (G/1000) × f_T × f_loss.

---

## Part 5 — Implementation plan and status

| Step | Status |
|---|---|
| Audit of existing model and renderer | Complete (Part 1) |
| Lesson specification | Complete (Part 2) |
| Structured content model + block schemas | Complete (`schemas/content.ts`) |
| Content/Presentation separation | Complete (`content/lessons/`, `src/data/lessonContent.ts`, `src/ui/lessonBlocks.ts`) |
| Rebuilt irradiance lesson | Complete (`content/lessons/solar-irradiance-and-insolation.json`) |
| Working renderer + interactions | Complete (`src/ui/lessonBlocks.ts`, wired in `src/main.ts`) |
| Objective → assessment traceability | Complete (`assessedObjectives()`, `unassessedObjectives()`, surfaced in the lesson rail) |
| Progress capture for demonstrated objectives and responses | Complete (`progress.demonstratedObjectives`, `progress.responses`) |
| Automated tests | Complete (`tests/contentBlocks.test.ts`) |
| References and validation record | This document, Part 6 |
| Remaining programme converted to the new model | **In progress** — see Part 7 |

---

## Part 7 — Programme conversion status and the Content Studio

### 7.1 Structured lessons delivered
| Document | Lesson | Content |
|---|---|---|
| `solar-irradiance-and-insolation` | `pv-pilot-l1` | Resource physics, geometry, irradiation, output estimation, limits of linear models (33 blocks) |
| `pv-photovoltaic-conversion` | `pv-pilot-l2` | Photovoltaic effect, single-diode model, I-V interpretation, temperature and irradiance response, degradation signatures (21 blocks) |
| `pv-array-faults` | `pv-pilot-l3` | Datasheet interpretation and tolerances, shading/mismatch/bypass behaviour, fault signatures, diagnostic method (16 blocks) |
| `pv-string-sizing` | `pv-pilot-l4` | String voltage and current, cold/hot limits, inverter window checks, DC cable sizing, configuration judgement (18 blocks) |

Each document carries its own objectives, assessments, integrity record and
references, and every objective in every document is demonstrated by at least
one assessment (enforced by test).

### 7.2 Content Studio (`#/studio`)
Replaced in Phase 13 by the full in-app authoring and technical-review
workspace described in `docs/CONTENT_STUDIO_REQUIREMENTS.md`. What changed:

- **No JSON required.** The reviewer browses the curriculum tree, reads the
  lesson in the learner rendering, edits any field of any block inline, runs
  the quality checks and records a decision — all in the browser. JSON export
  is no longer part of the reviewer's workflow.
- **Every block type is editable** from one declarative field specification, so
  there is a single generic editor rather than one editor per block type.
- **Review decisions are recorded**: submit, approve, request changes, revert.
  Each carries a named reviewer, a note, a timestamp and an audit-trail entry.
- **Only an approved revision replaces published content.** The learner route
  resolves the document through `resolveLessonDocument()`; a draft, a
  submitted revision or one with changes requested is invisible to learners.
  The learner page labels a locally revised lesson explicitly.
- **Schema problems are surfaced, not hidden.** A document that does not meet
  the content schema is quarantined by the loader: it is never rendered, it is
  reported in the console and it appears in the studio with the exact reasons.
  `npm run content:validate` checks the whole set and exits non-zero.

The original register view (pipeline status, per-document validation state,
block inventory and JSON export) is retained in substance: the same
information is now presented as the studio's tree status chips and the
Quality panel, and the JSON export remains available for committing a change
to the shared content repository.

### 7.3 Programme-wide migration (Phase 10)

A reproducible, idempotent migration tool (`build/migrate-legacy-content.mjs`,
run with `npm run content:migrate`, dry-run with `npm run content:migrate:dry`)
converts every remaining legacy text lesson into a structured document:

- **39 documents migrated**, taking the total register to **43** (4 authored,
  39 migrated). Only laboratory and assessment lessons remain on the legacy
  path (6 lessons), because they are practical or assessed activities rather
  than prose.
- Each migrated document carries objectives derived from the lesson outcomes, an
  explanation block from the legacy body, a question set from the existing
  knowledge checks (mapped to objectives), an applied open response with
  criteria, a summary, and a references block from the course-level reference
  list.
- **Provenance is recorded, and the review requirement is visible.** Every
  migrated document is marked `provenance.origin = "migrated"` and
  `provenance.requiresReview = true`, and the learner view shows a
  "Lesson pending technical review" banner. A mechanical conversion cannot
  classify claims into principles, models and illustrative data, so the
  reviewer must do that before a migrated document may be published.
- **Content discovery no longer requires a code change.** The register uses an
  eager `import.meta.glob` over `content/lessons/*.json`, so dropping a file
  into the folder registers it. Every document is schema-validated at load, so
  an invalid document fails the build.

### 7.4 Authored upgrade — Electrical Fundamentals (7 lessons)The seven lessons of **Electrical Fundamentals and Safe Fault-Finding** have been
rewritten to the authored standard and are no longer flagged for review:

| Document | Depth |
|---|---|
| `electrical-fundamentals-l1` | Circuit fundamentals: closed paths, open vs short signatures, worked lamp diagnosis, resistor sizing |
| `electrical-fundamentals-l2` | Temperature coefficient, power/thermal resistance, derating, plausibility auditing of calculations |
| `electrical-fundamentals-l3` | Series rules, voltage divider and its loading limit, LED current-limiting design, break location by measurement |
| `electrical-fundamentals-l4` | Component characteristics, ratings, breaking capacity, time-current curves, fuse selection with coordination |
| `electrical-fundamentals-l5` | DMM architecture, input impedance, loading error calculation, accuracy vs resolution, measurement category |
| `electrical-fundamentals-l6` | Test-source method, continuity's blind spot (degraded joint), two-wire vs four-wire, insulation resistance and PI |
| `electrical-fundamentals-l7` | Isolation as a control sequence, prove-test-prove, unexpected sources, lockout discipline |

Each carries its own objectives, terminology, equations with units and
assumptions, worked examples with unit checks and stated limitations, guided
calculations, misconception feedback on every knowledge question, an applied
open response with criteria, a practical activity with safety notes, references
with edition and verification status, and a classified integrity record.

Register status after this upgrade: **11 authored documents** (4 Solar PV +
7 Electrical Fundamentals) and **32 migrated documents** pending review.

### 7.5 Content enrichment pipeline (all remaining courses)
A second reproducible tool, `build/enrich-legacy-content.mjs`
(`npm run content:migrate` → `npm run content:enrich`), attaches curated
engineering material to the migrated documents. The banks live in
`content/enrichment/` and are authored by a subject-matter reviewer:

- `content/enrichment/<course>.json` — per lesson: terminology with units,
  the governing equation with its assumptions, a worked example with method,
  unit check and stated limitations, common misconceptions, a practical
  activity with safety notes, and a classified technical integrity record.
- `content/enrichment/feedback.json` — per knowledge question: progressive
  hints and misconception feedback for each distractor.

**Result: all 32 migrated documents now carry** terminology, an equation, a
worked example, misconceptions, a practical activity, an applied open response,
references, question feedback on every question, and a classified integrity
record — while remaining flagged `requiresReview` for sign-off.

Enrichment is deterministic and idempotent: the tool filters and rebuilds the
blocks it owns (`<lessonId>-xNN`), so running it repeatedly produces identical
output. A content test enforces the enrichment invariants, so a document cannot
silently lose its engineering blocks or its question feedback.

Register status: **11 authored** documents (Solar PV pilot + Electrical
Fundamentals), **32 migrated and enriched** documents pending review, 43
structured lessons, 6 legacy laboratory and assessment lessons.

### 7.6 Deliberately not done in this phase
- A full in-browser authoring editor (WYSIWYG) — **delivered in Phase 13**
  (`docs/CONTENT_STUDIO_REQUIREMENTS.md`). The file-based contribution workflow
  remains for committing an approved revision to the shared content repository.
- The technical sign-off itself. The studio provides the review workflow and
  the audit trail, but no document is marked reviewed until a named reviewer
  approves it in the application.
- A scenario builder, an assessment builder and a media library. These are
  recorded as not implemented rather than stubbed.
- No change to the visual design tokens or the engine.

---

## Part 6 — References and technical validation record

### Sources used (no invented citations)
| Source | Use | Verification status |
|---|---|---|
| Duffie & Beckman, *Solar Engineering of Thermal Processes*, 4th ed., Wiley, 2013 | Solar geometry, atmospheric attenuation, measurement | title and edition verified; page/section references to be confirmed by the technical reviewer before publication |
| Kalogirou, *Solar Energy Engineering: Processes and Systems*, Academic Press, 2009 | PV system design and performance modelling | title verified |
| WMO-No. 8, *Guide to Instruments and Methods of Observation* | Solar radiation measurement practice | title verified |
| IEC 60904-1 | Reference test conditions for module rating | title verified; standard not reproduced |
| IEC 60904-5 | Cell temperature measurement | title verified; standard not reproduced |
| IEC 61730-1 | Module design including partial shading and bypass diodes | title verified; standard not reproduced |
| PVGIS (European Commission JRC) | Resource assessment tooling | open access, title verified |
| Global Solar Atlas (World Bank / ESMAP) | Resource mapping | open access, title verified |
| NREL, *Best Practices in Photovoltaic System Operations and Maintenance*, 2nd ed. | Performance monitoring and performance ratio | title verified |

### Numerical claims in the lesson and their basis
| Claim | Basis |
|---|---|
| STC: 1000 W/m², 25 °C, AM 1.5 | Industry reference test condition (IEC 60904 series); stated as the rating condition, not as a site measurement. |
| Silicon band gap ≈ 1.12 eV | Established semiconductor property. |
| Silicon module power temperature coefficient ≈ -0.35 %/°C | Presented explicitly as an illustrative value with a stated range (typical published values for crystalline silicon are -0.3 to -0.45 %/°C). |
| Voc temperature coefficient -0.29 %/°C, Isc +0.05 %/°C | Values of the **illustrative** Vector module; no manufacturer data is claimed. |
| Module area 1.72 m², 306 W, 17.8 % efficiency | Illustrative teaching data, explicitly labelled in the datasheet extract and the integrity record. |
| Cooper declination relation | Established empirical approximation; accuracy limitation stated (±1°). |
| Hourly irradiance profile, sky-condition irradiance bands, rooftop scenario | Illustrative magnitudes, labelled as such. |
| Bypass diode behaviour (3 diodes per module) | General module construction fact; the resulting loss is presented as approximate and topology-dependent. |

### Verification statement
Every quantitative statement in the lesson is either (a) an established physical
principle, (b) an explicitly labelled simplified educational model, (c) explicitly
labelled illustrative data, or (d) an engineering requirement attributed to a
referenced standard. No manufacturer specification, measured dataset, test
result or standard clause is presented without a verifiable source, and no
citation is invented. The lesson is marked `unreviewed` in the platform and the
technical reviewer is required to confirm section-level references before
publication.
