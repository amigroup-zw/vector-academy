# VECTOR Platform Architecture Specification (Phase 3)

**Date:** 2026-11-12  
**Phase:** 3 — Learning experience, scenario/assessment/offline/integration/platform specifications  
**Status:** Design specification. Describes the current prototype and the target platform; target items are not implemented.

## 1. Purpose

This document defines the platform architecture needed to deliver the Phase 2 curriculum and the Phase 3 experience, scenario, offline and integration specifications. It covers application structure, data, APIs, roles, security, performance, localisation, observability, release and testing.

It is intentionally implementation-aware: it maps current code to target modules so the working prototype is preserved and extended rather than replaced.

## 2. Current architecture (verified)

| Layer | Current implementation | Notes |
|---|---|---|
| Build | Vite + TypeScript + `vite-plugin-pwa` | Static build, service worker precache |
| UI | Single-page app, hash routing, DOM rendering in `src/main.ts` + `src/views/labLamp.ts` | Views are functions; no component framework |
| Engine | `engine/` — circuit model, MNA DC solver, multimeter, safety FSM, faults, assessment | Framework-independent, tested |
| Schemas | `schemas/course.ts`, `schemas/scenario.ts` (Zod) | Runtime validation |
| Content | `content/courses/*.json`, `content/scenarios/*.json` | Bundled at build |
| Storage | `src/storage.ts` (IndexedDB attempts/sessions), `src/packageStore.ts` (packages), `localStorage` progress | No backend |
| Tests | Vitest — 6 files, 25 tests | Engine-focused |
| Docs | `docs/`, `research/` | Extensive |

Known structural issues:

- `src/main.ts` is large and mixes routing, state, rendering and business logic.
- Session persistence exists in storage but is not wired to the lab.
- Package handling is hard-coded to one course/scenario.
- No evidence/competency data model yet.
- No authoring/validation CLI.
- No i18n layer; strings are inline.

## 3. Target architecture

```text
┌──────────────────────────────────────────────────────────────┐
│ Presentation                                                  │
│  Router · Views · Components · Accessibility · i18n           │
├──────────────────────────────────────────────────────────────┤
│ Application services                                          │
│  LearningService · ScenarioService · EvidenceService          │
│  CompetencyService · PackageService · SyncService (optional)  │
├──────────────────────────────────────────────────────────────┤
│ Domain                                                        │
│  Engine (solver, instruments, safety, faults)                 │
│  Assessment · Rubrics · Evidence rules                        │
│  Content schemas · Validation                                 │
├──────────────────────────────────────────────────────────────┤
│ Infrastructure                                                │
│  IndexedDB repositories · CacheStorage · File import/export   │
│  Crypto (hashing/signing) · Clock · Logging                   │
└──────────────────────────────────────────────────────────────┘
```

Rules:

- Domain has no UI or storage imports (preserve the current engine discipline).
- Application services orchestrate domain + infrastructure; views call services.
- Infrastructure is replaceable (e.g. swap IndexedDB for a server repository later).
- Content is data validated by schemas; no content-driven code execution.

## 4. Module breakdown

| Module | Responsibility | Depends on |
|---|---|---|
| `engine/` | Simulation, instruments, safety, faults, scoring | types only |
| `domain/assessment` | Rubrics, evidence rules, decision logic | engine types |
| `domain/evidence` | Evidence record creation and validation | schemas |
| `schemas/` | Course, scenario, evidence, package, competency schemas | zod |
| `services/learning` | Progress, next activity, module completion | storage, schemas |
| `services/scenario` | Session lifecycle, resume, attempt finalisation | engine, storage |
| `services/evidence` | Evidence append, competency aggregation | storage, domain |
| `services/package` | Install/verify/remove, compatibility | storage, crypto |
| `services/sync` (optional) | Queue, conflict detection, merge policy | storage, network |
| `views/` | Screen rendering and interaction | services |
| `components/` | Reusable UI (meter, evidence log, rubric, safety banner) | none |
| `i18n/` | Strings, pluralisation, locale data | none |
| `platform/` | Clock, IDs, logging, feature flags | none |

## 5. Data architecture

### 5.1 Stores

| Store | Key | Contents |
|---|---|---|
| `packages` | `packageId` | Manifest, assets, integrity |
| `attempts` | `attemptId` | Attempt records |
| `sessions` | `sessionId` | In-progress lab state |
| `evidence` (new) | `evidenceId` | Evidence items |
| `competencies` (new) | `competencyId+learnerId` | Aggregated records |
| `profiles` (new) | `learnerId` | Local profile and settings |
| `syncQueue` (optional) | `opId` | Pending operations |

### 5.2 Invariants

- Attempts and evidence are append-only once finalised.
- A competency record must reference at least one evidence item.
- Deleting a package never deletes learner records.
- Every record carries schema version, engine version and content hash.
- IDs are generated locally and are collision-resistant (UUID v4 or equivalent).

### 5.3 Migration

- Each store has a schema version and forward migration.
- Migrations are idempotent and tested against fixture data.
- A failed migration preserves the old store and blocks writes with an export prompt.

## 6. Service contracts (illustrative)

```ts
interface ScenarioService {
  start(scenarioId: string, learnerId: string): Promise<LabSession>;
  resume(sessionId: string): Promise<LabSession | null>;
  measure(sessionId: string, input: MeasurementInput): Promise<MeasurementResult>;
  act(sessionId: string, action: LearnerAction): Promise<ActionResult>;
  submitDiagnosis(sessionId: string, diagnosis: Diagnosis): Promise<AttemptRecord>;
  finalise(sessionId: string): Promise<AttemptRecord>;
}

interface EvidenceService {
  append(item: EvidenceInput): Promise<EvidenceRecord>;
  listForCompetency(learnerId: string, competencyId: string): Promise<EvidenceRecord[]>;
  aggregate(learnerId: string, competencyId: string): Promise<CompetencyRecord>;
}

interface PackageService {
  install(source: PackageSource): Promise<InstallResult>;
  verify(packageId: string): Promise<VerifyResult>;
  remove(packageId: string): Promise<void>;
  list(): Promise<PackageSummary[]>;
}
```

Contracts are TypeScript interfaces in the prototype; a future server adapter implements the same contracts.

## 7. Roles and permissions

| Capability | Learner | Instructor | Assessor | Author | Admin |
|---|---|---|---|---|---|
| Study, attempt scenarios | ✓ | ✓ | ✓ | ✓ | ✓ |
| View own evidence | ✓ | ✓ | ✓ | ✓ | ✓ |
| View others’ evidence | — | cohort (consent) | assigned | — | policy |
| Score E1/E2 | auto | ✓ | ✓ | — | — |
| Sign E3/E4 | — | — | ✓ | — | — |
| Author/publish content | — | — | — | ✓ | ✓ |
| Install/remove packages | — | ✓ | ✓ | ✓ | ✓ |
| Export/clear device data | own | cohort | assigned | own | device |

Phase 3 has no authentication; permissions are UI-level and documented as such. Any multi-user deployment requires real identity and authorisation before E3/E4 records are accepted.

## 8. Security and privacy

- No secrets in client bundles; no API keys in content.
- Content is data; no `eval`, no remote script, no arbitrary fetch from scenarios.
- Packages are hash-verified; signing proposed for distributed content.
- Learner data is local by default; exports are explicit.
- Input is validated at the boundary (Zod) and rendered as text, not HTML, unless sanitised.
- File imports are size-limited and schema-validated; malformed imports fail closed.
- Logging excludes free-text notes and measurement payloads by default.
- Threat model: tampered package, malicious import, shared device, lost device, XSS via content. Mitigations: signing, validation, sanitisation, profiles, OS encryption, CSP.

Recommended headers for hosted deployments: strict CSP, `X-Content-Type-Options`, `Referrer-Policy`, HSTS (host-dependent).

## 9. Performance and reliability

| Budget | Target |
|---|---|
| Initial JS (gzip) | < 250 KB core; engine < 500 KB total |
| Route transition | < 300 ms |
| Scenario start | < 500 ms |
| Measurement round-trip | < 100 ms |
| Crash-free sessions | > 99% (local metric) |
| Data-loss incidents | 0 silent losses; all failures surfaced |

Reliability rules:

- All writes are transactional per record.
- Failed writes retry once, then surface an error with export.
- The app never blocks on sync.
- Long operations show progress and can be cancelled where safe.

## 10. Localisation and jurisdiction

- All learner-facing strings externalised with keys; no concatenated sentences.
- Safety text is reviewed per jurisdiction and versioned.
- Dates/numbers use locale formatting; units are explicit and not localised.
- Right-to-left layout support is a design requirement for future languages.
- Content packages declare supported languages; missing translations fall back with a visible notice.

## 11. Observability (local-first)

- Local event log for diagnostics (opt-in, exportable, no PII by default).
- Error boundary captures stack, route, versions and offers export.
- No telemetry without explicit consent; if added, it must be documented and minimal.
- Instructor/administrator can export a diagnostic bundle for support.

## 12. Release and versioning

| Artifact | Versioning | Notes |
|---|---|---|
| App | SemVer | Service worker update flow |
| Engine | SemVer | Scenario compatibility declared |
| Schemas | SemVer | Migrations for breaking changes |
| Content packages | SemVer | Major = assessment/behaviour change |
| Competency framework | SemVer + date | Evidence records reference version |
| Jurisdiction profiles | Date-stamped | Re-review on legal/standard change |

Release gates:

1. Tests pass (engine, services, schemas).
2. Type-check and build pass.
3. Accessibility checks for changed screens.
4. Offline acceptance test for release candidates.
5. Content validation for bundled packages.
6. Changelog and migration notes.

## 13. Testing strategy

| Layer | Tests | Current |
|---|---|---|
| Engine | Unit tests for solver, meter, safety, faults, assessment | 25 tests |
| Schemas | Valid/invalid fixtures; migration tests | Partial |
| Services | Session lifecycle, resume, evidence aggregation | Not implemented |
| UI | Route rendering, keyboard, accessibility | Manual |
| Offline | Airplane-mode acceptance | Not executed |
| Integration | SCORM/LTI/Kolibri launches | Not implemented |
| Content | Every scenario solvable; known wrong paths fail | Partial (one scenario) |

Target: every scenario ships with a solution script and at least two wrong-path tests. Every service has contract tests. Offline and integration tests are release gates, not optional.

## 14. Technical debt and sequencing

| Item | Priority | Sequencing |
|---|---|---|
| Split `main.ts` into router/views/services | High | Before adding modules |
| Wire session persistence + resume | High | Closes VP-002 gap |
| Evidence/competency stores | High | Required for Phase 4 |
| Generic package format v2 | High | Required for multi-course |
| Authoring validation CLI | Medium | Required for scale |
| i18n extraction | Medium | Before translation |
| Sync adapter (optional) | Low | After offline is proven |
| Signed packages | Medium | Before institutional distribution |

## 15. Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Prototype architecture does not scale to 42 modules | Rework cost | Modularise before content scale-up |
| Evidence model designed too late | Data migration pain | Define stores before authoring Phase 4 |
| Offline claims outrun evidence | Credibility and safety | Gate claims on acceptance tests |
| Content volume outpaces review | Unsafe/unverified content | Review workflow and status labels |
| Platform integrations fragment the codebase | Maintenance | Standards-first adapters; standalone reference |

## 16. Open questions

| Question | Status | Impact |
|---|---|---|
| Adopt a UI framework or keep DOM rendering? | Proposed: keep minimal DOM for now; revisit at 10+ screens | Affects velocity and accessibility |
| Should the engine move to WebAssembly for larger models? | Unverified | Affects performance and build complexity |
| Which repository abstraction for future server sync? | Proposed: repository interfaces + IndexedDB adapter | Affects migration |
| What is the minimum device/browser matrix for launch? | Proposed: Android 10+, Chrome/Edge/Firefox/Safari 16+ | Affects testing |
| How will content authors be onboarded and reviewed? | Proposed: checklist + validation CLI + named reviewer | Affects scale |

## 17. Status

| Area | Status |
|---|---|
| Current architecture | Verified against code |
| Target architecture | Completed (design) |
| Data model and invariants | Completed (design) |
| Security/privacy | Completed (design) |
| Performance budgets | Proposed |
| Testing strategy | Completed (design); services/integration not implemented |
| Technical debt sequencing | Proposed |
