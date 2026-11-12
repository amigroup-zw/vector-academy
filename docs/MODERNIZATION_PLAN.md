# Vector Modernization Plan — Phase 0 Audit

**Status:** Phase 0 — audit only. No code changes performed in this phase.

This document is the output of the Phase 0 audit requested for the Vector
modernization effort. It records what the repository currently is, where its
data lives, which engine code is pure, and where the migration risks are.

---

## 1. Repository snapshot

- **Project:** `vector-learning` (Vector), version `0.1.0`, private.
- **Runtime stack:** TypeScript 5.9.3, Vite 5.4.21, vite-plugin-pwa, Zod 3.25.76, idb 8.0.4, Vitest 2.1.9, jsdom.
- **Application model:** single-page app, hash routing, vanilla TypeScript views, no framework, no backend, no auth.
- **Entry:** `index.html` → `src/main.ts` (module script). Vite root is `.`; build output `dist/`.
- **Tests:** 7 test files, 33 tests (Vitest + jsdom). Gates currently green: `tsc --noEmit`, `vite build`, `vitest run`.
- **Content:** one course (`electrical-fundamentals`, 10 lessons), one scenario (`lamp-12v-open-fuse`).
- **Engine:** `engine/` (framework-free) + `src/views/labLamp.ts` (UI + engine orchestration).

## 2. Dependency versions vs. current stable

Installed versions vs. typical current stable at time of audit (Nov 2026):

| Dependency | Installed | Notes |
|---|---|---|
| `zod` | 3.25.76 | v3 line. v4 is stable and available; migration is a larger API change (schemas, error shapes). Keep v3 for now; revisit in a later phase. |
| `idb` | 8.0.4 | Current stable line. No change needed. |
| `vite` | 5.4.21 | Vite 6/7 available. Not in scope for Phase 0; upgrade later with care for PWA plugin compatibility. |
| `vite-plugin-pwa` | 0.20.5 | Pairs with Vite 5. Upgrade alongside Vite. |
| `typescript` | 5.9.3 | Current stable. No change needed. |
| `vitest` | 2.1.9 | Vitest 3/4 available. Property-based testing (Phase 2) needs `fast-check` added as a dev dependency. |
| `workbox-window` | 7.1.0 | Current. |
| `@types/node` | 22.x | Fine. |

**Phase 1 additions (planned, not yet installed):**
- `fast-check` (dev dependency) for property-based engine tests in Phase 2.
- No new runtime dependencies are required for Phase 1 storage consolidation (idb + Zod already present).

**Deliberately not touched in Phase 0:** dependency upgrades, framework migration, Web Worker move, scenario authoring pipeline, Playwright offline tests, backend/auth.

## 3. `src/main.ts` structure

`src/main.ts` is a monolithic module (~880 lines) that owns: progress state, routing, all view renderers, topbar/sidebar wiring, command palette, notifications, toasts, and lab mounting.

Top-level shape:

- **Imports:** styles, `renderLampLab`, course/scenario JSON, Zod schemas, storage, package store, UI helpers, program data.
- **State:** `progress` (loaded from `localStorage` `vector_progress`), `course` parsed from JSON.
- **Helpers:** `allLessons`, `isLessonComplete`, `markLessonComplete`, `courseCompleted`, `lessonById`, `moduleById`, `setActiveNav`, `setTopbar`, `toast`/`showToast`, `updateIcons`, `renderNotifications`, command palette, search results, global click handler, `closeSidebar`, `route`, `render` (alias), `main()`.
- **Route dispatch:** `route()` maps `location.hash` path to one of: `renderHome`, `renderLearning`, `renderLibrary`, `renderPaths`, `renderLabs`, `renderLab`, `renderLesson`, `renderModule`, `renderCourse`, `renderAssessments`, `renderCompetencies`, `renderAttempt`, `renderInstructor`, `renderNotes`, `renderProfile`, `renderSettings`, `renderOffline`.
- **View renderers:** 20+ functions, each assigning `view.innerHTML` template strings and attaching listeners.
- **`main()`**: wires topbar, sidebar, search, notifications, user menu, reset progress, offline pill, then calls `render()` and registers `hashchange`.

**Coupling risks:** view logic, storage access, and DOM mutation are interleaved; `progress` is a module-global mutated by views. Phase 1 must introduce a typed storage module and migrate call sites without changing view behavior.

## 4. Storage inventory — localStorage

All keys are stringified JSON (or string flags). No versioning today.

| Key | Writer(s) | Shape | Notes |
|---|---|---|---|
| `vector_progress` | `main.ts` (loadProgress/saveProgress, markLessonComplete, reset) | `{ completedLessons: string[], completedLabs: string[], lastRoute: string }` | Core learner progress. Must survive migration. |
| `vector_notes` | `main.ts` (renderNotes save) | `Record<string, { text: string; updatedAt: string (ISO) }>` | Keyed by course/lesson id. |
| `vector_preferences` | `main.ts` (profile/settings change handlers) | `Record<string, string>` (e.g. `experience`, `interest`, `contentType`, `accessibility`) | Loose string map; Phase 1 should tighten to typed record. |
| `vector_bookmarks` | (referenced in reset; no read/write found in current code) | unknown/unused | Referenced by reset-progress handler; treat as opaque optional during migration. |
| `vector_course_electrical-fundamentals` | `packageStore.ts` (`installCoursePackage`/`removeCoursePackage`) | string `"1"` flag | Tracks installed package. Should move into IndexedDB package record or be derived from package presence. |

## 5. Storage inventory — IndexedDB

### Database A: `vector-learning` (version 2)

Object stores:

| Store | Key path | Record shape | Writer/reader |
|---|---|---|---|
| `attempts` | `attemptId` | `AttemptRecord` (see `engine/types.ts`): `{ attemptId, learnerId, learnerName?, scenarioId, scenarioVersion, engineVersion, startedAt, completedAt?, status, actionLog: ActionEvent[], measurements: MeasurementResult[], safetyEvents: ActionEvent[], diagnosis?, repair?, score?, verificationPassed? }` | `storage.ts` (`saveAttempt`, `listAttempts`, `getAttempt`); `labLamp.ts` calls `saveAttempt`. |
| `sessions` | `sessionId` | Lab session snapshot (loosely typed `any` in storage; built in `labLamp.ts` `snapshot()`): `{ sessionId, scenarioId, scenarioVersion, updatedAt, sourcesEnabled, safety:{state,supplyIdentified,isolated,verified,events}, circuit:{components:[RuntimeComponent...], appliedFaults:string[]}, attempt: AttemptRecord, ui:{meterMode,redProbe,blackProbe,diagComponent,diagFault,diagNotes} }` | `storage.ts` (`saveLabSession`, `getLabSession`, `listLabSessions`, `deleteLabSession`); `labLamp.ts`. |

Migration note: DB version upgrades are handled by idb `upgrade(db, oldVersion)` callbacks. Currently upgrades from v1→v2 add `sessions`. Phase 1 must add a schema-version table and ordered migration runner without breaking existing v2 data.

### Database B: `vector-packages` (version 1)

Object stores:

| Store | Key path | Record shape | Writer/reader |
|---|---|---|---|
| `packages` | `courseId` | `{ courseId, version, title, installedAt, integrity, manifest:{packageId,assets[]}, course: CourseJson, scenarios: { [scenarioId]: ScenarioJson } }` | `packageStore.ts`. |

## 6. Engine purity audit

### Pure (no side effects, deterministic given inputs)

- `engine/solver.ts`
  - `solveCircuit(circuit: RuntimeCircuit, opts: SolveOptions): SolveResult` — pure numerical solve (MNA). No mutation of inputs except reading. Returns finite-checked result or `{ok:false, singular:true}`.
  - `solveLinear(A, b)` — pure Gaussian elimination with partial pivoting.
  - `UF` class — internal helper, deterministic.
  - `isOpen`, `isShorted`, `isNum` — pure predicates.
- `engine/circuit.ts`
  - `buildRuntimeCircuit(def)` — pure transform from `CircuitDefinition` to `RuntimeCircuit`.
  - `findComponent(circuit, id)` — pure lookup.
  - `applyFault(circuit, fault)` — **mutates** `circuit` (state/params/appliedFaults). Not referentially pure; deterministic given inputs but has side effects on the passed circuit. Treat as an action, not a pure function.
  - `removeFault`, `replaceComponent`, `toggleSwitch` — **mutate** circuit. Actions.
- `engine/multimeter.ts`
  - `measureVoltageDC`, `measureResistance`, `measureContinuity` — pure given circuit + probe nodes + sources flag (they call `solveCircuit` internally, no mutation).
- `engine/assessment.ts`
  - `scoreAttempt(scenario, attempt)` — pure; reads attempt, returns `ScoreBreakdown`; does not mutate inputs.
- `engine/safety.ts`
  - `SafetyController` — **stateful** class; methods mutate instance. The logic is deterministic but the object is a mutable state machine. Phase 2 tests should treat it as a state machine and enumerate transitions.
- `src/sessionPolicy.ts`
  - `shouldResumeSession(saved, scenarioVersion)` — pure predicate.

### Impure / side-effecting (must be mocked in tests)

- `src/storage.ts` — all IndexedDB I/O.
- `src/packageStore.ts` — IndexedDB + `localStorage` flag + `crypto.subtle`.
- `src/main.ts` — DOM mutation, routing, storage calls, `localStorage`.
- `src/views/labLamp.ts` — DOM mutation, storage, `new Date()`, `Math.random()` for IDs, `URL.createObjectURL`, `confirm()`.
- `engine/circuit.ts` `applyFault`/`removeFault`/`replaceComponent`/`toggleSwitch` — mutation.

### Known solver characteristics (for Phase 2 property tests)
- Handles open circuits by anchoring only ground-reachable components; isolated components report 0 V (not NaN).
- Singular matrices (e.g., ideal voltage source shorted by zero-resistance wire) return `{ok:false, singular:true}`.
- Floating nodes / no path to ground are treated as 0 V rather than failing.
- No AC, inductive/capacitive transients, three-phase, or non-linear (diode/transistor) modeling — DC resistive only. This must be documented in `docs/ENGINE_MODEL.md` (Phase 2).

## 7. Riskiest parts of the migration (Phase 1+)

1. **Dual storage during migration.** localStorage and IndexedDB must both be readable; migration must be idempotent and must not delete source data until verification passes. Risk: partial failure leaves split state.
2. **Lab session resume + circuit mutation.** Sessions store mutated `RuntimeComponent` arrays and `appliedFaults`. Schema changes to `RuntimeCircuit`/component params must be backward-compatible or versioned; otherwise resumed sessions break. Phase 1 must version session records and reject/migrate incompatible ones rather than crashing `restoreSession`.
3. **Attempt records are append-only evidence.** Any migration must preserve `attemptId`, `startedAt`, measurements, action/safety logs, and scores. Loss here destroys learner evidence.
4. **Loosely typed storage.** `saveLabSession`/`getLabSession` use `any`; `packageStore` returns `any`. Phase 1 introduces Zod validation at boundaries, but existing on-disk records may not conform. Need tolerant parsing + quarantine, not hard failures.
5. **`vector_progress` shape drift.** `completedLabs` includes scenario/lab ids; `lastRoute` is a hash. Keep exact shape in v1 of the new schema to avoid UI breakage.
6. **Export/import overwrite safety.** Must preview before overwrite, validate with Zod, and be atomic-ish (write to temp then swap, or transaction). Browser IndexedDB has no cross-store transaction easily; design import as: validate full payload first, then write in a single transaction per DB, with rollback on failure.
7. **PWA/offline cache.** Changing storage code paths must not break offline shell. Keep service worker behavior; test offline after changes.
8. **Tests in jsdom.** IndexedDB is available in jsdom via `idb`? Current tests don't exercise IndexedDB. Phase 1 tests will need a real IndexedDB shim or `fake-indexeddb`. Adding `fake-indexeddb` as a dev dependency is likely required.
9. **No silent engine fixes.** Phase 2 may surface bugs; must be recorded in `docs/ENGINE_FINDINGS.md` with skipped failing tests, not fixed silently.

## 8. What Phase 0 deliberately did not do

- No code, schema, storage, engine, UI, dependency, or config changes.
- No new files except this audit document (`docs/MODERNIZATION_PLAN.md`).
- No commits.

## 9. Recommended Phase 1 entry criteria (for confirmation)

Before starting Phase 1, confirm:
- Add `fake-indexeddb` (dev) for deterministic IndexedDB tests.
- Decide storage DB version bump strategy (e.g., `vector-learning` v3 with a `meta` store for schema version).
- Confirm export/import format version (`vector-export@1`).
- Confirm whether `vector_bookmarks` should be preserved as opaque/unknown or dropped (recommend: preserve opaque).

---

**Phase 0 complete. Awaiting confirmation to proceed to Phase 1.**

---

## Phase completion status

- **Phase 0 (Audit):** Complete. This document.
- **Phase 1 (Storage consolidation + migrations):** Complete. Single typed
  storage module (`src/storage.ts`), v2→v3 migration with verify-before-clear,
  export/import with preview, tests in `tests/storage.test.ts`.
- **Phase 2 (Engine verification):** Complete. Property-based solver tests,
  exhaustive safety state-machine tests, multimeter scenario tests, plus
  `docs/ENGINE_MODEL.md` and `docs/ENGINE_FINDINGS.md`.
- **Phase 3 (F-001 fix + additional tests + docs):** Complete.
  - F-001 resolved: shorted probe paths now report `0 Ω` / continuity beep
    via `areProbesShorted` in `engine/multimeter.ts`.
  - Added `tests/assessment.edge.test.ts`, `tests/circuit.test.ts`, and migration
    edge cases in `tests/storage.test.ts`.
  - Updated `docs/ENGINE_FINDINGS.md` (F-001 resolved), `docs/ENGINE_MODEL.md`,
    and this plan.

All gates green at end of each phase (tsc, build, test).

## Phase 5 — Photovoltaic model and virtual laboratory (complete)
- `engine/pv.ts`: single-diode PV model with datasheet-calibrated I0/Rs,
  temperature scaling, I-V/P-V sweeps, MPP, series/parallel strings, partial
  shading, bypass-diode behaviour, inverter DC-window check, NOCT cell
  temperature. 20 validation tests (`tests/pv.test.ts`).
- `src/views/labPv.ts`: virtual PV laboratory (route `#/lab-pv`) with live
  curves, readouts, inverter check, design-check reasoning exercise, evidence
  recording and export.

## Phase 6 — Competency evidence model (complete)
- Storage schema v2, DB v4: new `competencies` store.
- Three independent evidence channels per competency: `knowledge` (lessons /
  knowledge checks), `simulated` (scored attempts / lab exercises) and
  `verified` (assessor-confirmed practical performance only).
- Verified competence is **never** set by reading completion or quiz scores.
- Instructor workspace gained competency verification (assessor name, note,
  verify / pending / reject) with an auditable evidence trail.
- Competency evidence is included in learner-data export/import.
- Tests: `tests/competency.test.ts` (8 tests).

## Phase 13 — Content Studio (complete)
- `src/ui/studio.ts`: the in-app authoring and technical-review workspace.
  Curriculum tree with review status, learner-accurate preview, a generic
  editor generated from one declarative field specification covering all 18
  block types, document metadata editing, quality checks, and the review
  workflow (submit / approve / request changes / revert) with a named reviewer
  and an audit trail.
- Publication rule: **only an approved revision replaces published content**
  (`src/data/publishedContent.ts`). A draft, a submitted revision or one with
  changes requested is invisible to learners; the learner page labels a
  locally revised lesson explicitly.
- Storage: `contentDrafts` and `contentReviews` stores (DB v8, schema v4),
  draft API and review audit trail, with the upgrade handler creating any
  missing store so an interrupted upgrade cannot lose one.
- Content quarantine: a document that does not meet the content schema is
  never rendered; it is reported in the console and in the studio with the
  exact reasons. `npm run content:validate` (`build/validate-content.mjs`)
  checks the whole set strictly.
- Tests: `tests/studio.test.ts` (21 tests) covering field-specification
  coverage, draft round-trip, audit trail, the publication rule and the
  quarantine.
