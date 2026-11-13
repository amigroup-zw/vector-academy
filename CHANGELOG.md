# CHANGELOG

## Brand assets and electronics laboratory — 2026-11-13

### Brand
- The application was shipping a degraded copy of the logo whose dark arm was clipped and dissolving. The intact artwork in `public/Modern Charcoal and Orange Ribbon V Logo.png` is now the source: `build/build-brand-assets.py` crops it to its content, optimises it and generates `public/logo-v.png` (35 KB, down from 468 KB), the square app icons and a favicon built from the measured ribbon geometry.
- The mark now has an explicit box with `object-fit: contain` everywhere it appears, so it can never be cropped by its container again.
- Rebuilt the PWA app icons, which were a flat dark square with a barely visible letter.
- Fixed the topbar title being truncated at narrow widths: the brand mark is now hidden below 1023 px, where the sidebar drawer carries it, and the spacer no longer competes with the heading for space.

### Electronics laboratory
- The laboratory view had been rewritten against a class vocabulary that the stylesheet did not define: 34 of its classes — the header, the canvas card, the stage list, the fields, the readouts, the notebook and the footer — had no rules at all, so the lab rendered as unstyled markup. Added a complete stylesheet for the laboratory and removed the stale rules for the vocabulary it no longer uses.
- The laboratory now reads as one dark instrument console: header, circuit canvas, panels and readouts share the same surface, and every control is styled for it.
- The circuit canvas now draws a real schematic. It computes each component's terminals from the node topology, joins terminals that share a node with orthogonal wiring, labels the nodes, and fits the view box to the drawn content so the diagram fills the canvas at any width. Previously the components floated unconnected in the corner of an 800-unit canvas.
- **Functional fix:** the ground symbol was dropped when the circuit was built for the solver, which left the bonded node floating. Every run reported 0 mA through the resistor, so every Ohm's law result the learner recorded was wrong. The ground is now emitted as the ideal wire it represents, and the default circuit solves to 36.363 mA.
- The circuit construction is now a pure, exported function (`buildLabCircuitDefinition`) with a regression test, so the ground bond cannot be dropped again.
- The stage list becomes a two-column checklist on narrow screens, and the brand mark moves above the title block so the source line is not broken across lines.
- The topbar now names the laboratory rather than falling back to "Vector Learning".

## Programme restructure and VECTOR integration — 2026-11-13

### Content
- Authored three new courses from the VECTOR source library: **Electronic Components and Semiconductor Devices** (14 lessons), **Microcontrollers and Embedded Systems** (14 lessons) and **Fundamentals of Telecommunications** (11 lessons). The programme now stands at nine courses and ninety lesson documents.
- Introduced an authoring pipeline: `content/authoring/*.spec.json` → `build/build-courses.mjs` → `content/courses/` and `content/lessons/`. The builder is the only writer of course and lesson files and enforces the review, provenance, integrity, objective-coverage and reference rules structurally.
- Added `content/authoring/sources.json`, the source register: every source document with its VECTOR inventory id, subject and SHA-256. A course or lesson cannot cite a document the programme does not hold.
- Added `build/build-subject-register.mjs` and `content/subjects/vector-subjects.json`: the VECTOR subject register covering all 11 subjects, 195 documents and 6,429 pages, with the authoring status of each.
- Extracted verbatim source text from 107 documents via `VECTOR/scripts/extract_text.py`, with an index recording each document's hash and page count.
- Upgraded `build/validate-content.mjs` into a full content gate: schema, referential integrity, quality and hygiene, including mojibake detection.
- Repaired the eight quarantined Phase 2 documents: real questions with progressive hints and misconception feedback, references to the VECTOR sources, competency evidence and a summary that points at the next lesson.
- Added provenance records to the four Solar PV documents that had none.
- Synchronised all migrated documents: module identity, prerequisites, document-level references and the review flag.

### Programme architecture
- Added VECTOR curriculum metadata to the course schema and to every course: level, strand, blueprint modules, delivery tier, licensing category, jurisdiction note, canonical competency ids and source documents with their hashes.
- Replaced the local competency scheme with the canonical Phase 1 framework identifiers (C1.1 … C8.6) and migrated stored records.
- Made every module and lesson identifier globally unique, closed the solar PV numbering gap, and added a runtime identifier migration so no learner evidence is lost.
- Rebuilt the learning pathways so that every module in the programme belongs to exactly one of twelve stages.

### Application
- Added the VECTOR programme page: coverage, source library, delivery tiers, courses grouped by level and the subject register.
- Added the VECTOR curriculum metadata panel and the source-document table to the course overview.
- Fixed laboratory links in lesson blocks pointing at the wrong laboratory.
- Fixed the module view rendering an empty paragraph for structured lessons.
- Fixed the reference count in the lesson rail double-counting the same source.
- Added the `recompute` expression to guided calculations, so the expected answer is recalculated from the learner's own inputs; fourteen documents carry one.
- Completed the in-progress electronics laboratory view: the missing render helpers, the timestamp fix and the corrected circuit definition, including the ground bond.

### Repairs
- Repaired mojibake in eight content files (257 lines), worst in `pv-array-faults.json`, which had been through a UTF-8/Windows-1252 round trip three times.
- Activated the Phase 2 pilot course, which had failed the content schema and been invisible to the application.
- Reorganised the repository: build tooling under `build/`, one-off migrations under `build/migrations/`, and the earlier scratch scripts under `tools/legacy/`.

## VP-002 (foundation) — 2026-11-12
- Evolved single-lab prototype into Vector Practice app shell with persistent navigation and routing.
- Added course/module/lesson schema and first course: Electrical Fundamentals and Safe Fault-Finding (10 lessons).
- Implemented Home, My Learning, Course Library, Learning Paths, Lesson Player, Labs, Assessments, Competencies, Attempt detail, Instructor Workspace.
- Integrated existing 12 V lamp lab via reusable engine; added progress/attempt persistence, package install/integrity, attempt review and model-path comparison.
- Added VP-002 completion report and updated docs.

## 0.1.0 — 2026-11-11
- VP-001: engine, scenario, UI, tests, PWA.
