# VECTOR Integration Specification (Phase 3)

**Date:** 2026-11-12  
**Phase:** 3 — Learning experience, scenario/assessment/offline/integration/platform specifications  
**Status:** Design specification. Integration is not implemented. Platform capabilities marked unverified must be confirmed against current official documentation before development.

## 1. Purpose

Vector must work as a standalone offline app and, where institutions require it, inside existing learning platforms. The goal is to integrate without rebuilding the host platform and without surrendering the scenario engine, evidence model or offline behaviour.

This specification defines integration boundaries, candidate mechanisms, data mapping, constraints and acceptance tests for:

- standalone PWA (primary);
- Moodle;
- Kolibri;
- generic LMS via standards (SCORM/xAPI/cmi5/LTI/QTI).

It does not claim that any host currently supports a given mechanism. Each mechanism carries a verification status.

## 2. Boundary principles

1. **Host owns the institution.** Identity, enrolment, roster, gradebook, reporting and retention belong to the host.
2. **Vector owns the learning engine.** Scenarios, simulation, evidence capture, competency logic and offline packaging remain Vector components.
3. **Loose coupling.** Integration uses documented standards or a thin adapter; no forked host code.
4. **Offline first.** A host integration must not make the core journey depend on connectivity. If the host cannot run offline, Vector must still be usable standalone.
5. **No credential inflation.** A host gradebook entry is not a statutory qualification; Vector’s evidence labels and limitation notices must survive integration.
6. **Data minimisation.** Packages contain no learner PII; learner identity is supplied at runtime by the host or a local profile.
7. **Exit is possible.** Learner evidence exports in open formats even if the host relationship ends.

## 3. Standalone PWA (primary target)

| Aspect | Design |
|---|---|
| Delivery | Static build (Vite) + service worker; installable PWA |
| Identity | Local learner profile; optional pseudonymous ID |
| Storage | IndexedDB + localStorage (see offline spec) |
| Assessment | Vector assessment framework; E1/E2 awarded locally |
| Evidence export | JSON/PDF/CSV |
| Host dependency | None |
| Status | Implemented prototype; formal offline evidence outstanding |

Standalone is the reference implementation. Every other integration is a wrapper or adapter around it.

## 4. Moodle

### 4.1 Candidate mechanisms

| Mechanism | How it works | Strengths | Constraints | Status |
|---|---|---|---|---|
| SCORM 1.2 package | Vector scenario wrapped as a SCO; Moodle SCORM activity tracks completion/score | Widely supported; simple grade passback | `suspend_data` size limits; limited evidence fidelity; offline depends on host/app | Mechanism standard verified; Moodle behaviour to verify |
| SCORM 2004 package | Richer sequencing and interaction data | Better status model | More complex; host support varies | To verify |
| LTI 1.3 tool | Vector hosted as an external tool; Moodle launches it and receives grades | Clean separation; SSO; deep linking | Requires a hosted endpoint, which conflicts with pure offline use | To verify |
| Embedded HTML5 | Vector build embedded in a Moodle resource/page | Simple | Service worker scope, storage origin and grading issues | To verify |
| xAPI / cmi5 | Vector emits statements to an LRS | Rich evidence and offline queueing | Requires LRS; Moodle native support limited | To verify |
| QTI items | Export knowledge checks as QTI | Reuse in Moodle quiz | Loses scenario evidence | To verify |

### 4.2 Recommended approach

- **Phase 3/4:** SCORM 1.2 wrapper for the simplest grade/completion passback, plus a full standalone mode.
- **Phase 5:** evaluate LTI 1.3 for institutions that want SSO and central gradebooks.
- Keep the scenario engine and evidence record inside the package; map only summary fields to the host.

### 4.3 Mapping

| Vector field | Host field | Rule |
|---|---|---|
| Attempt score (0–100) | `cmi.core.score.raw` (SCORM 1.2) | Pass raw score only if the host requires it |
| Pass/fail | `cmi.core.lesson_status` | Pass only when the assessment framework passes |
| Completion | `cmi.core.lesson_status` | Completion ≠ competence; do not mark “passed” for viewing |
| Evidence level | Not natively supported | Include in a downloadable report; do not fake a grade |
| Safety critical error | Fail status | Must force non-pass |
| Limitation notice | Package description/report | Must remain visible |

### 4.4 Constraints

- SCORM `suspend_data` is small (commonly cited as 4096 characters for SCORM 1.2; verify against the host). Do not store full attempt logs there.
- SCORM has no concept of E1–E5; any mapping is a summary and must be labelled.
- Moodle’s web experience is online by default; offline use depends on the Moodle app and its capabilities (unverified for this use case).
- Service workers inside an LMS iframe may be blocked or scoped unexpectedly; test before committing.

## 5. Kolibri

### 5.1 Candidate mechanisms

| Mechanism | How it works | Strengths | Constraints | Status |
|---|---|---|---|---|
| HTML5 app / content channel | Vector build packaged as an HTML5 resource in a Kolibri channel | Offline-first distribution, local server, coach tools | Custom app grading/evidence integration is limited; verify channel format | Kolibri offline capability verified; packaging details to verify |
| Kolibri Studio channel | Curate Vector content alongside OER | Curriculum alignment, localisation | Studio workflow and custom app support to verify | To verify |
| External link | Link to standalone Vector | Simple | Requires connectivity if hosted | N/A |

### 5.2 Recommended approach

- Package Vector as a self-contained HTML5 app/channel for offline distribution.
- Keep assessment and evidence inside Vector; expose completion to the coach only if the channel format supports it.
- Provide a printable/exportable evidence summary for coaches where native integration is unavailable.

### 5.3 Constraints

- Kolibri’s strengths are offline distribution and coach reporting; it is not an industrial scenario engine.
- Custom HTML5 apps may run in a sandbox with storage restrictions; verify IndexedDB and service worker behaviour.
- Do not assume grade passback from a custom app without verification.

## 6. Generic LMS standards

| Standard | Use | What it carries | What it cannot carry |
|---|---|---|---|
| SCORM 1.2/2004 | Completion and score | Status, score, interactions (limited) | Rich evidence, competency levels, offline logs |
| xAPI | Evidence statements | Actions, measurements, context, results | Host-side rendering; requires LRS |
| cmi5 | xAPI-based course launch | Launch, completion, credentials | Broad host support |
| LTI 1.3 | Launch, SSO, deep linking, grade passback | Identity, context, scores | Offline operation without a tool endpoint |
| QTI 2.x/3.0 | Item interchange | Questions, responses, scoring | Scenario simulation |
| OneRoster | Roster/grade exchange | Users, classes, results | Learning interactions |

### 6.1 xAPI mapping (proposed)

| Vector event | xAPI verb | Object | Result |
|---|---|---|---|
| Scenario opened | `launched` | `activity/scenario/{id}` | — |
| Measurement taken | `measured` | `activity/test-point/{id}` | value, unit, valid |
| Safety event | `experienced` (or custom) | `activity/hazard/{id}` | success/failure |
| Diagnosis submitted | `answered` | `activity/scenario/{id}` | response, success, score |
| Repair performed | `completed` | `activity/repair/{id}` | success |
| Attempt completed | `completed` | `activity/scenario/{id}` | score, duration, completion |
| Competency evidenced | `achieved` | `activity/competency/{id}` | level, evidence level |

Custom verbs must be documented in a profile; do not invent semantics that hosts cannot interpret.

## 7. Identity and privacy

| Context | Identity approach | Notes |
|---|---|---|
| Standalone | Local profile, pseudonymous ID | No PII required |
| Moodle/LTI | Host-supplied identity (LTI 1.3 `sub`) | Vector stores only what it needs |
| Kolibri | Kolibri learner context where available | Verify what the app receives |
| Export | Learner ID + display name optional | Consent and data-protection rules apply |

Rules:

- No learner PII inside content packages.
- Pseudonymous IDs are stable per learner per host.
- Integration logs must not contain measurement payloads or free-text notes unless required.
- Data retention follows the host or institution policy; Vector documents what it stores locally.

## 8. Content packaging for hosts

- Build output must be relocatable (configurable base path), with no absolute production URLs.
- Assets are local; no CDN, remote fonts or analytics.
- The service worker scope must be tested under the host’s path/iframe.
- The package declares engine compatibility and content hash.
- A host-specific adapter is a thin layer; it must not fork engine logic.
- Version and limitation notices are visible in the host activity description.

## 9. Offline capability matrix

| Host | Core learning offline | Evidence capture offline | Grade passback offline | Notes |
|---|---|---|---|---|
| Standalone PWA | Yes (target) | Yes | N/A (local) | Reference implementation |
| Moodle web | Host-dependent (unverified) | Only if Vector runs | No | Assume online unless proven |
| Moodle app | Unverified for this use | Unverified | Unverified | Test before claiming |
| Kolibri | Yes (verified platform capability) | Yes, inside Vector app | Unverified for custom apps | Distribution strength |
| Generic LTI tool | Only with a PWA-capable tool | Yes if PWA | Queued, not real-time | Requires hosted endpoint |

No row may be described as “offline supported” in marketing until the acceptance test in section 10 is passed for that host.

## 10. Integration acceptance tests

| Test | Pass criteria |
|---|---|
| Standalone offline | Airplane-mode test in the offline spec passes |
| SCORM launch | Package launches in a test Moodle; completion and score appear once |
| SCORM failure | Safety critical error forces non-pass in the host |
| SCORM suspend/resume | Resume restores the Vector session without data loss (or documented limit) |
| LTI launch | Launch, identity and grade passback verified in a test instance |
| Kolibri channel | App installs and runs from a local Kolibri server offline |
| Kolibri storage | IndexedDB/service worker behaviour verified in the channel sandbox |
| Export/exit | Evidence exports and remains readable without the host |
| Privacy | No PII in packages or logs; identity mapping documented |

Each test records host version, date, configuration and evidence (screenshots/logs).

## 11. Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Host iframe blocks storage/service worker | Offline broken inside host | Detect and fall back to standalone launch |
| SCORM data limits | Evidence truncation | Store full evidence in Vector; pass summary only |
| Grade passback implies qualification | Misrepresentation | Explicit labels and limitation notices |
| Platform version drift | Integration breaks | Pin versions; regression tests per release |
| Identity mismatch | Records attributed incorrectly | Stable pseudonymous mapping; reconciliation report |
| Duplicate platforms | Maintenance burden | Standards-first adapters; standalone reference |

## 12. Non-goals

- Building an LMS, gradebook, roster or reporting suite.
- Real-time collaboration or live remote equipment control.
- Replacing institutional identity, retention or compliance systems.
- Claiming accreditation through a host integration.

## 13. Open questions

| Question | Status | Impact |
|---|---|---|
| Which host is the first integration target? | Proposed: Moodle SCORM 1.2 first | Affects effort and testing |
| Is a hosted LTI endpoint acceptable for offline-first institutions? | Unverified | Affects architecture |
| Does the target Kolibri version support custom app storage? | Unverified | Blocks channel packaging |
| Should Vector emit xAPI by default or only when an LRS exists? | Proposed: only when configured | Affects complexity |
| Who owns learner records when a host and Vector both store them? | Proposed: host is system of record for enrolment; Vector for scenario evidence | Affects retention design |

## 14. Status

| Area | Status |
|---|---|
| Boundary principles | Completed (design) |
| Standalone | Implemented prototype; offline evidence open |
| Moodle mechanisms | Documented; host behaviour unverified |
| Kolibri mechanisms | Platform offline capability verified; packaging unverified |
| Standards mapping | Proposed |
| Acceptance tests | Defined, not executed |
