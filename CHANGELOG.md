# CHANGELOG

## Phone experience, encoding repair and navigation rethink — 2026-11-14

### Encoding
- **Fixed:** typographic punctuation reached the screen as mojibake. An em dash arrived as three characters, a curly quote as three, a middle dot as two. The cause was UTF-8 bytes decoded as Windows-1252 somewhere in the content pipeline and written back out as UTF-8; it had spread to 116 places in `src/main.ts`, which renders the home, learning, library, course, lesson, assessment, competency, project, profile, settings, notes and offline views — so the artefact appeared on nearly every page.
- Added `tools/encoding/fix-mojibake.mjs`, an exact and reversible repair: each affected character maps to a single Windows-1252 byte, and only byte runs that decode as valid UTF-8 into a sensible character are converted. Genuine accented text is never touched. Run it with `--dry-run` to report, or `--check` to fail a pipeline.
- Added `tests/encoding.test.ts`, a repository-wide guard: every text file must be valid UTF-8 and free of mojibake. The content validator already caught this inside lesson files; this catches it everywhere, including the application source.

### Mobile layout
- **Fixed:** several pages were cut off on a phone. A wide specification table was clipped by its container, and its minimum width was propagated up through a `1fr` grid track, pushing the lesson content 175 px past the edge of the screen. Tables now scroll sideways where there is room and become stacked cards — one card per row, with the column heading beside each value — below 640 px.
- **Fixed:** the document did not scroll on a phone. `overflow-x: hidden` on the root element turned the body into a scroll container of its own, so the sticky header, the fixed tab bar and the scroll-to-top that runs on every route change all stopped working, and a learner landed halfway down the lesson they had just opened. The root now uses `overflow-x: clip`, which suppresses sideways overflow without taking the document out of the viewport's scroll box, and the router resets the scroll position of every scrollable ancestor.
- **Fixed:** the laboratory diagram forced a 520 px canvas that could only be reached by panning sideways. It now scales to the width of the screen and stays zoomable.
- **Fixed:** long file paths and hashes overflowed their card and were clipped. Technical identifiers now wrap.
- Touch targets are at least 44 px: buttons, the laboratory action buttons, the record tabs, the list-row links and the virtual-laboratory sliders. Inputs are 16 px so iOS does not zoom when a field is focused.
- The laboratory record tabs had no stylesheet at all and rendered as bare buttons; they are now tabs, and the panel around them is styled.

### Navigation
- **The side menu is gone from the phone.** A side rail costs a third of a phone screen and a second tap for every destination, and the bottom bar already covers the destinations a learner uses most. The rail is now a desktop surface (1024 px and wider) and the phone gets a bottom tab bar: **Home, Courses, Labs, Progress, More**.
- The "More" sheet holds every remaining destination — Learning Paths, Programme, Course Library, Engineering Projects, Assessments, Competencies, Profile, Reading Notes, Preferences, Offline Centre and, in the staff workspace, the authoring tools — so nothing is desktop-only. It closes on Escape, on a tap outside, and on navigation, and it carries the workspace switch, which the top bar hides on small screens.
- The navigation list now lives in one place (`src/ui/navigation.ts`) and is rendered into both shells, so the rail and the phone menu cannot drift apart. `tests/navigation.test.ts` holds that guarantee.
- The mobile stylesheet is imported last, so it wins over the theme layer on a phone instead of losing to it.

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
