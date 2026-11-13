# B. Technical Architecture Report

## Repository structure

Top-level areas include `src/` (application), `content/` (courses, lessons, scenarios, subjects), `schemas/`, `build/`, `tests/`, `public/`, `docs/`, `research/`, `engine/` (via `src/engine`), `instructor/`, `player/`, `tools/`. The application is a Vite + TypeScript PWA with no backend.

## Entry points

- `index.html` defines the application shell, sidebar, topbar, overlays and root containers.
- `src/main.ts` imports styles, data and views, and contains most route rendering logic.
- `vite.config.ts` configures Vite, PWA and build.

## Frontend architecture

- Single-page hash router in `src/main.ts` (`route()`).
- Views are functions returning HTML strings assigned to `#view`.
- State is module-level (`progress`, `courses`, etc.).
- Storage is IndexedDB via `src/storage.ts` and `src/packageStore.ts`.
- UI helpers in `src/ui/components.ts`, `src/ui/icons.ts`, `src/ui/lessonBlocks.ts`, `src/ui/studio.ts`.

### Strengths

- Clear separation between engine (`src/engine/*`) and UI.
- Content validation pipeline.
- Strong typed schemas with Zod.

### Weaknesses

- `src/main.ts` is very large and mixes routing, rendering, state, storage calls and event handling. This is a maintainability risk.
- Most views are string-templated HTML, which makes XSS safety depend on careful escaping; `escapeHtml` exists but usage must be audited.
- Global mutable state and direct DOM writes make complex interactions fragile.
- No backend or API layer, so cohort features, sync and identity are out of scope.

## Data models

- `schemas/course.ts`: Course, Module, Lesson, SourceDocument, VectorCurriculum, and the newly added Syllabus schemas.
- Lesson content documents are JSON under `content/lessons/`.
- Scenarios are JSON under `content/scenarios/`.

### Findings

- Course schema is rich and well-designed for curriculum metadata.
- Module/lesson schemas were previously too thin for a syllabus-driven experience; the recent extension begins to address this.
- `ModuleSchema.topics` and course-level `syllabus` are optional, so most courses do not yet use them.
- Lesson `outcomes` and `knowledgeChecks` exist, but module-level assessments are not first-class.

## Laboratory engine

- `src/engine/circuit.ts`, `solver.ts`, `multimeter.ts`, `safety.ts`, `assessment.ts`.
- Labs in `src/views/labLamp.ts`, `labPv.ts`, `labElectronics.ts`.
- The electronics lab has its own dark-console CSS and A–J workflow.

### Findings

- The solver is a real DC resistive solver, not a mock.
- Lab session save/resume exists for the sample lamp scenario.
- Lab workflows are not uniformly structured as the required 8-step mobile sequence.
- Lab views are large and complex; mobile usability is unverified.

## Offline functionality

- PWA configured in `vite.config.ts` with Workbox.
- Local IndexedDB storage.
- Course package install/remove with integrity verification.

### Findings

- Offline capability is partially implemented and scaffolded.
- No full offline journey has been formally tested.
- No synchronisation or conflict resolution exists (single-device only).

## Build and release

- `npm run build` passes.
- JS bundle is 1.8 MB, with Vite warnings about large chunks.
- No code splitting or lazy loading.
- PWA precaches 13 entries.

## Dependencies

- Runtime dependencies: `idb`, `zod`.
- Dev dependencies include Vite, Vitest, Playwright, Workbox.
- `npm audit` reports 13 vulnerabilities: 2 critical, 2 high, 7 moderate, 2 low.

## Testing infrastructure

- Vitest unit tests (24 files, 259 tests).
- Playwright configured (`test:e2e`) but no evidence of executed E2E tests in this audit.
- Content validation script.
- Scenario validation script.

## Dead code / complexity

- `src/main.ts` contains nearly all route rendering and is oversized.
- Some views and components are large and tightly coupled to global state.
- Content authoring is partly manual JSON, increasing maintenance cost.

## Conclusion

The architecture is suitable for a prototype and content-rich local learning tool, but it needs modularisation, security boundaries, bundle optimisation and a clearer mobile-first UI architecture before it can scale.
