# Vector — Implementation Roadmap

**Status:** Phase 4 deliverable.

## Phase 0 — Audit (complete)
Repository audit, MODERNIZATION_PLAN.md.

## Phase 1 — Storage consolidation + migrations (complete)
Typed storage module, schema versioning, migration runner, export/import, tests.

## Phase 2 — Engine verification (complete)
Property-based solver tests, exhaustive safety tests, multimeter scenario tests, ENGINE_MODEL.md, ENGINE_FINDINGS.md.

## Phase 3 — F-001 fix + additional tests + docs (complete)
Shorted measurement fix, assessment/circuit/migration tests, docs updates.

## Phase 4 — Educational architecture (this phase, docs complete)
Educational gap analysis, theory-to-practice framework, Solar PV programme spec, theory-practice mapping, teaching structure, virtual lab architecture, project/assessment framework, content studio requirements, implementation roadmap. Plus one pilot module (below).

## Phase 5 — Pilot module implementation (in progress)
Implement one complete pilot module demonstrating intended educational quality:
- Recommended: "Module Electrical Characteristics" or "DC Circuit Behaviour" (fits existing DC engine).
- Theory lessons with knowledge checks, a guided lab exercise, assessment.
- Validate before expanding.

## Phase 6 — Expand programme (future)
Implement remaining Solar PV modules per programme spec, with interactive labs where technically justified (or transparent guided demonstrations).

## Phase 7 — Content studio (future)
Implement authoring environment per CONTENT_STUDIO_REQUIREMENTS.md.

## Phase 8 — Institutional/platform (future)
Instructor classroom, institutional admin, offline sync, platform ops per screen inventory.

## Out of scope (explicitly deferred)
UI framework migration, Web Worker move, scenario authoring pipeline, Playwright offline tests, backend/auth. See MODERNIZATION_PLAN.md.

## Definition of success
A Vector learner understands the engineering behind technical work, can solve unfamiliar problems, justify decisions, and demonstrate competence with evidence — not merely follow procedures.