# Solar PV Engineering Programme — Implementation and Completion Report

**Date:** 2026-11-16
**Course:** PV-201 Solar PV Engineering and Installation

## 1. Original state

- One pilot course (`solar-pv-pilot`, code PV-101): 3 modules, 4 lessons, no installation, testing, commissioning, maintenance, professional practice or projects.
- No PV-specific engineering diagram library.
- No transparent sizing simulation; only a module/string characterisation lab.
- No source register for PV content.
- `program.ts` imported the pilot course and referenced non-existent competency ids.
- Baseline: `npm run content:validate` passed (10 courses, 109 documents, 410 VIQS warnings); `npm test` 286 tests.

## 2. Changes made

### 2.1 Course definition
- Created `content/courses/solar-pv-engineering.json`: 12 modules, 23 lessons, code PV-201, full metadata, sources, jurisdiction note, limitation notice, assessment methodology, equipment and software lists.
- Registered the course in `src/data/program.ts` (import, `courseJsons`, stage-10 pathway with all 12 module ids, level 4).
- Removed the pilot from registration; the pilot file remains as staged content.

### 2.2 Lessons
- Re-homed 4 pilot lessons in place (courseId/moduleId updated, provenance note appended):
  - `solar-irradiance-and-insolation` → pv-m1
  - `pv-photovoltaic-conversion` → pv-m2
  - `pv-string-sizing` → pv-m7
  - `pv-array-faults` → pv-m11
- Authored 17 new lesson documents for modules 3–12:
  - pv-dc-array-circuits, pv-ac-fundamentals, pv-system-architectures, pv-components-selection, pv-protection-components, pv-site-assessment, pv-load-analysis, pv-array-sizing, pv-battery-sizing, pv-cable-protection-design, pv-electrical-drawings, pv-mechanical-installation, pv-dc-installation, pv-testing-commissioning, pv-system-faults, pv-maintenance, pv-capstone-assessment.
- Authored 2 additional lessons earlier in the programme: pv-solar-geometry (pv-m1), pv-module-characteristics (pv-m2).
- Migrated `pv-module-characteristics` and `pv-solar-geometry` were authored new.

Total published lessons for the course: 23.

### 2.3 Diagrams
- Added `src/ui/pvFigures.ts` with 22 labelled SVG engineering figures.
- Extended `schemas/content.ts` `DiagramKindSchema` with the 22 PV kinds.
- Hooked the figures into `diagramSvg` in `src/ui/lessonBlocks.ts`.

### 2.4 Simulations and calculations
- Created `engine/pvDesign.ts`: `sizeArray`, `sizeBattery`, `stringWindow`, `voltageDrop`, `chargeControllerCurrent`, `checkInverter`, `sizePumping`, with documented formulas and tests (14 tests, all passing).
- Created `src/views/labPvDesign.ts` (Design Studio, 5 tabs: array, battery, string window, voltage drop, pumping) with presets and evidence recording/export.
- Routed `#/lab-pv-design` and `#/design-studio` in `src/main.ts`; added nav alias; added `pv-design-studio` to `virtualLabs` in `src/data/program.ts`.

### 2.5 Assessments and projects
- Upgraded every lesson with knowledge checks carrying progressive hints, misconception feedback and cognitive-level tags; at least one application/analysis/engineering-judgement question and one `secondTier` reasoning prompt per lesson; open responses with explicit criteria; practicals with safety, evidence, predictions and acceptance criteria.
- Rewrote `src/data/projects.ts` with 6 projects (A–F): small standalone, residential hybrid, grid-connected residential, commercial, agricultural pumping, industrial, each with calculation, interpretation, design, justification and report tasks, a rubric and a full deliverable set (load schedule, sizing, cable and protection schedule, SLD, installation plan, commissioning plan, handover pack, bill of quantities, and where applicable fault diagnosis and monitoring plans).
- Added an integrated capstone assessment lesson with a design brief, scenario tasks, a 5-criterion rubric and a 300-word limitation statement.

### 2.6 Competencies
- Added 12 missing canonical competencies to `src/data/program.ts`: C1.3, C1.5, C2.1, C2.8, C4.2, C4.3, C4.5, C6.7, C8.1, C8.3, C8.4, C8.6.
- Removed non-existent ids C2.9 and C6.9 from the course and from lesson evidence.

### 2.7 Tests
- Updated `tests/courses.test.ts`, `tests/contentBlocks.test.ts` and `tests/projects.test.ts` to the new course id and project ids.
- Added `tests/pvDesign.test.ts` (14 tests).
- All 307 tests pass.

### 2.8 Documentation
- `docs/SOLAR_PV/00_AUDIT_AND_GAP_ANALYSIS.md`
- `docs/SOLAR_PV/01_CURRICULUM_MAP.md`
- `docs/SOLAR_PV/02_SOURCE_REGISTER.md`
- `docs/SOLAR_PV/03_COMPETENCY_MAP.md`
- `docs/SOLAR_PV/04_IMPLEMENTATION_REPORT.md` (this file)
- `docs/SOLAR_PV/AUTHORING_BRIEF.md` (internal)

## 3. Validation results

- `npm run content:validate`: passed — 10 published courses, 127 lesson documents, 127 lessons. Schema, referential integrity, quality, hygiene and VIQS conditional checks all verified. Staged: `solar-pv-pilot.json` and `solar-pv-pilot-pv-pilot-l8`.
- `npx tsc --noEmit`: passed.
- `npm test`: 307 tests passed.
- `npm run build`: passed (Vite production build).

## 4. Competencies, lessons, diagrams, simulations, assessments summary

- Competencies addressed: 21 course-level + 11 lesson-level additions = 32 distinct canonical ids.
- Lessons: 23 (4 migrated, 19 authored) for PV-201.
- Diagrams: 22 PV-specific engineering figures, used across the lessons.
- Simulations: PV lab (module/string) + Design Studio (5 calculators).
- Assessments: knowledge checks in every lesson, 6 projects, 1 capstone.
- Practical activities: defined per module with safety, evidence, predictions and acceptance criteria.

## 5. Limitations

1. Standards are cited at title/year level only. Clause-level requirements must be verified against the purchased standards before use as compliance claims. Edition currency of IEC 62548, IEC 61730-1 and IEC 61727 must be re-checked before publication.
2. Zimbabwean requirements (ZETDC, ZERA, SAZ, local authority) are described as authority-confirmation items. No tariff, export limit, licence class, clause or approval outcome is asserted.
3. Structural design, roof capacity, wind pressure and fixing pull-out values are not calculated; they require a structural engineer or the mounting manufacturer's project-specific design.
4. Battery room ventilation and fire requirements are not asserted; they must be confirmed with the authority having jurisdiction and the battery manufacturer.
5. Cost data is not presented as current; cost exercises use a stated date and a labelled assumption set.
6. Manufacturer values used in teaching are illustrative and are replaced by the project datasheet in every assessed task.
7. Physical competence is never claimed from the platform alone; it is marked `verified` only where supervised physical performance is evidenced.
8. The content is an educational programme. It does not certify competence, authorise work on energised installations, or replace national wiring regulations, supply authority requirements, manufacturer instructions or site-specific risk assessments.

## 6. Validation commands

```
npm run content:validate   # passed
npx tsc --noEmit          # passed
npm test                  # 307 passed
npm run build             # passed
```
