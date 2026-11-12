# PROJECT_STATUS

## Environment
- Windows, Node v24.18.0, npm 11.16.0.

## Implemented
- **Vector Engine (reusable):** MNA DC solver, multimeter (voltage/load, resistance, continuity), safety state machine, fault injection, assessment, attempt records.
- **VP-001:** 12 V DC lamp open-fuse scenario, lab UI, tests, PWA build.
- **VP-002 foundation:** Application shell with persistent navigation and routing; course schema/content (`Electrical Fundamentals and Safe Fault-Finding`, 10 lessons); data-driven course library and learning paths; lesson player with knowledge checks; lab library/launcher integrating existing engine; assessments, competencies, attempt detail/review; instructor workspace (local JSON import, logs/measurements/safety/model-path comparison); progress persistence (localStorage) and attempts (IndexedDB); course package install/remove with SHA-256 integrity verification (local bundled package).

## Tests
- `npm test` → exit 0 (6 files, 25 tests)
- `npx tsc --noEmit` → exit 0
- `npm run build` → exit 0 (PWA, 8 precache entries)

## Known limitations
- Download is local package install of bundled content (no remote fetch); full per-asset integrity/signing not implemented.
- In-progress lab session not restored after navigation/reload (completed attempts persisted).
- Full offline/airplane-mode learner journey and screenshots not formally captured in this environment.
- No backend/accounts; instructor workspace is local-only.

## Research and design (Phase 1–2)
- **Phase 1 (completed):** 100 unique verified/partially verified sources in `research/VECTOR_SOURCE_REGISTER.xlsx` (+ CSV), licensing register (`A` 49 / `B` 16 / `C` 35), research report, source gaps, competitor analysis (partial), progress register. Registers regenerated via `python research/build_registers.py`.
- **Phase 2 (design baseline completed):** `research/VECTOR_CURRICULUM_BLUEPRINT.md` (six levels, 42 modules, 338 proposed hours), `VECTOR_LEARNING_PATHWAYS.md` (5 pathways + custom), `VECTOR_COMPETENCY_FRAMEWORK.md` (50 competencies, P0–P5, E1–E5), `VECTOR_ASSESSMENT_FRAMEWORK.md` (methods, blueprints, rubrics, safety gate), `VECTOR_MODULE_MAP.xlsx` (+ CSV, built by `python research/build_module_map.py`), and `VECTOR_JURISDICTIONAL_SAFETY_MATRIX.md` (EU/UK verified at overview level; ZA partial; ZW unverified/blocked).
- **Not yet done:** expert/legal review of the Phase 2 design set, authored module content, assessment evidence data model, and closure of the VP-002 offline evidence gaps above.
