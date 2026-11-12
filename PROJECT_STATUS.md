# PROJECT_STATUS

## Environment
- Windows, Node v24.18.0, npm 11.16.0.

## Implemented
- **Vector Engine (reusable):** MNA DC solver, multimeter (voltage/load, resistance, continuity), safety state machine, fault injection, assessment, attempt records.
- **VP-001:** 12 V DC lamp open-fuse scenario, lab UI, tests, PWA build.
- **VP-002 foundation:** Application shell with persistent navigation and routing; course schema/content (`Electrical Fundamentals and Safe Fault-Finding`, 10 lessons); data-driven course library and learning paths; lesson player with knowledge checks; lab library/launcher integrating existing engine; assessments, competencies, attempt detail/review; instructor workspace (local JSON import, logs/measurements/safety/model-path comparison); progress persistence (localStorage) and attempts (IndexedDB); course package install/remove with SHA-256 integrity verification (local bundled package); lab session save/resume for the sample scenario, gated by scenario version.

## Tests
- `npm test` → exit 0 (7 files, 33 tests)
- `npx tsc --noEmit` → exit 0
- `npm run build` → exit 0 (PWA, 8 precache entries)

## Known limitations
- Download is local package install of bundled content (no remote fetch); full per-asset integrity/signing not implemented.
- In-progress lab session resume is implemented for the sample lab (scenario-version gated); other scenarios do not yet have lab views. A version change starts a fresh session rather than guessing compatibility.
- Full offline/airplane-mode learner journey and screenshots not formally captured in this environment.
- No backend/accounts; instructor workspace is local-only.

## Research and design (Phase 1–2)
- **Phase 1 (completed):** 100 unique verified/partially verified sources in `research/VECTOR_SOURCE_REGISTER.xlsx` (+ CSV), licensing register (`A` 49 / `B` 16 / `C` 35), research report, source gaps, competitor analysis (partial), progress register. Registers regenerated via `python research/build_registers.py`.
- **Phase 2 (design baseline completed):** `research/VECTOR_CURRICULUM_BLUEPRINT.md` (six levels, 42 modules, 338 proposed hours), `VECTOR_LEARNING_PATHWAYS.md` (5 pathways + custom), `VECTOR_COMPETENCY_FRAMEWORK.md` (50 competencies, P0–P5, E1–E5), `VECTOR_ASSESSMENT_FRAMEWORK.md` (methods, blueprints, rubrics, safety gate), `VECTOR_MODULE_MAP.xlsx` (+ CSV, built by `python research/build_module_map.py`), and `VECTOR_JURISDICTIONAL_SAFETY_MATRIX.md` (EU/UK verified at overview level; ZA partial; ZW unverified/blocked).
- **Not yet done:** expert/legal review of the Phase 2 design set, authored module content, assessment evidence data model, and closure of the VP-002 offline evidence gaps above.

## Research and design (Phase 3 — specifications)
- `research/VECTOR_LEARNING_EXPERIENCE_SPEC.md` — journey, screens, interaction/feedback, evidence UX, accessibility, performance budgets.
- `research/VECTOR_SCENARIO_ENGINE_SPEC.md` — current DC engine baseline, target scenario model v2, measurement/safety/assessment contracts, authoring/validation, AC/equipment/control gaps.
- `research/VECTOR_OFFLINE_ARCHITECTURE_SPEC.md` — storage layers, package v2, sync/conflict, backup/restore, device targets, airplane-mode acceptance test.
- `research/VECTOR_INTEGRATION_SPEC.md` — standalone, Moodle, Kolibri and standards (SCORM/xAPI/cmi5/LTI/QTI) boundaries, mapping and acceptance tests.
- `research/VECTOR_PLATFORM_SPEC.md` — current vs target architecture, modules, data model, roles, security, performance, testing, technical-debt sequencing.
- All Phase 3 documents are design baselines; none are implemented or reviewed.
