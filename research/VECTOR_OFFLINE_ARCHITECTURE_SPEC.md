# VECTOR Offline Architecture Specification (Phase 3)

**Date:** 2026-11-12  
**Phase:** 3 — Learning experience, scenario/assessment/offline/integration/platform specifications  
**Status:** Design specification. Current prototype implements a partial offline shell; formal airplane-mode evidence is still outstanding.

## 1. Purpose and scope

Vector is designed for learners and institutions with unreliable or absent connectivity. Offline is not a fallback mode; it is the primary operating model for the core journey.

This specification defines:

- the offline-first principles and what must work without a network;
- storage layers and data ownership;
- package format, integrity and install semantics;
- optional sync and conflict handling;
- backup, restore and device transfer;
- update and migration rules;
- the airplane-mode acceptance test and evidence requirements.

Out of scope: multi-tenant cloud infrastructure, real-time collaboration, and institutional SSO (covered only as integration boundaries in `VECTOR_INTEGRATION_SPEC.md`).

## 2. Offline-first principles

1. **Local-first writes.** Every learner action is written locally first. No action waits for a network.
2. **No hidden dependency.** The core journey must not call a remote API, CDN, font service, analytics endpoint or authentication provider at runtime.
3. **Explicit sync.** Sync is a user- or policy-triggered operation with visible state, not a background assumption.
4. **Deterministic packages.** A package is a self-contained, versioned bundle with integrity metadata.
5. **Graceful degradation.** If storage is unavailable, the app still runs in memory and clearly says progress cannot be saved.
6. **Recoverable state.** Interrupted sessions can be resumed or explicitly abandoned.
7. **Portable evidence.** Attempts and competency records export to open formats without a server.
8. **No silent data loss.** Conflicts and migrations are surfaced, never resolved by discarding without notice.

## 3. What must work offline

| Capability | Offline requirement | Current state |
|---|---|---|
| App shell load (after first visit) | Full | PWA precache (8 entries) |
| Course/lesson content | Full | Bundled JSON |
| Knowledge checks | Full | Local |
| Lab scenarios | Full | Bundled JSON + engine |
| Attempt saving | Full | IndexedDB |
| Progress saving | Full | localStorage |
| Package install/remove | Full (local bundled install) | IndexedDB + SHA-256 |
| In-progress lab session resume | Full for the sample lab | IndexedDB `sessions`, scenario-version gated |
| Package integrity check | Full | Implemented |
| Export attempt/evidence | Full | JSON export |
| Instructor import/review | Full (local file) | Implemented |
| Sync to a server | Optional | Not implemented |
| Remote content download | Not required at runtime | Not implemented by design |
| Account login | Not required | Not implemented |

## 4. Storage layers

| Layer | Technology | Contents | Lifetime | Notes |
|---|---|---|---|---|
| App shell cache | Service worker `CacheStorage` | HTML, JS, CSS, icons, manifest | Until update | Precached at build |
| Content packages | IndexedDB `vector-packages` | Course + scenarios + manifest | Until removed | Integrity-checked |
| Attempts | IndexedDB `vector-learning` / `attempts` | Completed and in-progress attempt records | Until cleared/exported | Keyed by `attemptId` |
| Sessions | IndexedDB `vector-learning` / `sessions` | In-progress lab state | Until completed/abandoned | Implemented for the sample lab; keyed by scenario ID |
| Progress | `localStorage` `vector_progress` | Lesson/module completion, next activity | Until cleared | Small, synchronous |
| Preferences | `localStorage` | Jurisdiction profile, language, reduced motion, hints | Until cleared | Proposed |
| Evidence records | IndexedDB (proposed `evidence`) | Competency evidence items | Until cleared/exported | Append-only |
| Settings/backup | File export/import | Full backup bundle | User-controlled | Proposed |

### 4.1 Storage rules

- Learner data stays on the device unless the learner explicitly exports or syncs it.
- Clearing browser data is destructive; the app must warn and offer export before any in-app clear.
- Storage quota is checked before large writes; failure is surfaced with an export option.
- No learner data is written to logs or URLs.
- IndexedDB schema changes use versioned migrations; migrations must be tested with existing data.

## 5. Data model (offline)

```text
LearnerProfile
  learnerId, displayName?, createdAt, jurisdictionProfile?, language?, settings

CoursePackage
  packageId, version, title, installedAt, integrity, signature?, manifest, course, scenarios

AttemptRecord
  attemptId, learnerId, scenarioId, scenarioVersion, engineVersion, startedAt, completedAt?,
  status, actionLog[], measurements[], safetyEvents[], diagnosis?, repair?, score?, verificationPassed?

LabSession
  sessionId, attemptId, scenarioId, scenarioVersion, circuitState, safetyState, instrumentState,
  evidence[], updatedAt

EvidenceRecord
  evidenceId, attemptId, competencyId, method, evidenceLevel, timestamp, observation,
  decision, criterionResults[], assessor?, limits, contentHash

CompetencyRecord
  competencyId, learnerId, level (P0–P5), evidenceLevel (E1–E5), evidenceIds[], awardedBy?,
  awardedAt?, scope?, jurisdiction?, reviewDate?
```

Requirements:

- `AttemptRecord` and `EvidenceRecord` are immutable once finalised; corrections are new records.
- `LabSession` is mutable and may be discarded after completion.
- `CompetencyRecord` references evidence; it never duplicates raw measurements.
- Every record carries content/engine versions for reproducibility.

## 6. Package format

### 6.1 Current

- Course JSON + scenario JSON bundled into the app at build time.
- Install copies the bundled content into IndexedDB with a manifest and a SHA-256 over concatenated JSON.
- “Download” means **install bundled content locally**, not fetch from a server.

### 6.2 Target package v2

```jsonc
{
  "manifestVersion": 2,
  "packageId": "electrical-fundamentals",
  "version": "2.1.0",
  "title": "Electrical Fundamentals and Safe Fault-Finding",
  "createdAt": "2026-11-12T00:00:00Z",
  "compatibility": { "minEngine": "0.3.0", "maxEngine": "1.x" },
  "jurisdictions": ["universal", "UK", "ZA"],
  "assets": [
    { "path": "course.json", "sha256": "...", "bytes": 12345 },
    { "path": "scenarios/lamp-12v-open-fuse.json", "sha256": "...", "bytes": 6789 }
  ],
  "contentHash": "...",
  "signature": { "alg": "ed25519", "keyId": "vector-2026", "value": "..." },
  "review": { "status": "reviewed", "reviewer": "pending", "date": "pending" },
  "limitationNotice": "..."
}
```

Rules:

- Per-asset hashes allow partial verification and precise corruption reporting.
- A package-level content hash covers the manifest and assets.
- Signing is required for institution-distributed packages; optional for self-authored local content.
- Unknown manifest fields are rejected (fail closed) or explicitly ignored with a warning; the choice must be documented.
- Packages declare engine compatibility; incompatible packages are blocked with a clear message.

### 6.3 Install/remove semantics

- Install: verify manifest → verify hashes → check compatibility → write assets atomically → record install.
- If any step fails, no partial package is left installed.
- Remove: confirm, delete package and its cache entries; learner attempts are retained unless explicitly deleted.
- Reinstall/update: keep learner records; mark attempts with the package version they used.
- Storage estimate is shown before install.

### 6.4 Resume and download semantics (current prototype)

- **Download** installs the content bundled in the app into local storage. It does not fetch content from a remote server at runtime.
- **Session save** is triggered by every lab action that changes evidence or state: safety steps, switch/fuse actions, measurements, diagnosis submission, and UI selection changes.
- **Resume** happens automatically when the learner returns to the lab, but only if the saved session has the same scenario version and its attempt is still `in_progress`. A notice states when the session was saved and offers **Start over**.
- **Start over** deletes the saved session after confirmation and reloads a fresh lab.
- **Export** finalises the attempt, saves it to the attempts store, downloads the JSON file and deletes the saved session.
- **Version change** never resumes an old session silently: the learner starts fresh rather than inheriting state that may no longer match the scenario's faults, safety steps or assessment rules.
- **Storage failure** during save is logged as a warning; the lab remains usable in memory, but the learner is not told the session is durable when it is not. Surfacing this in the UI is still outstanding.

## 7. Optional sync

Sync is not required for Phase 3 delivery, but the data model must not prevent it.

### 7.1 Sync scope

| Data | Syncable | Default |
|---|---|---|
| Attempts | Yes | Off (manual export) |
| Evidence records | Yes | Off |
| Competency records | Yes (with verification) | Off |
| Progress | Yes | Off |
| Packages | Yes (institution distribution) | Off |
| Settings | Yes | Off |
| Learner identity | Yes (pseudonymous ID) | Off |

### 7.2 Conflict model

- Records are append-only with stable IDs, so most conflicts are duplicates, not edits.
- Duplicate `attemptId`/`evidenceId` with identical content: keep one.
- Same ID with different content: keep both, flag as conflict, require reviewer choice.
- Progress is last-writer-wins per lesson with a conflict log; completion is monotonic (never un-complete silently).
- Competency records are never merged automatically; a human verifies.

### 7.3 Sync states

`offline → pending → syncing → synced | conflict | failed`

The UI shows the state and the last successful sync. Failed syncs retain local data and explain the error.

## 8. Backup, restore and device transfer

- **Export all**: a single archive (JSON + manifest) containing profile, progress, attempts, evidence, competency records and installed package IDs.
- **Import**: validates schema and hashes; previews what will be added; never overwrites without confirmation.
- **Device transfer**: export on old device, import on new; learner ID is preserved so records remain attributable.
- **Instructor export**: cohort-scoped bundle with learner consent; excludes unrelated data.
- Backups are plain files; encryption at rest is the device’s responsibility, with an optional passphrase-wrapped export proposed.

## 9. Update and migration

- Service worker updates are versioned; the app shows “update available” and applies on next launch or explicit reload.
- Never activate a new service worker mid-attempt without warning.
- IndexedDB migrations are forward-only, tested against a fixture database, and logged.
- Package updates preserve attempts; if a scenario’s assessment changed, old attempts are not re-scored automatically.
- A migration failure leaves the previous data intact and surfaces an export path.

## 10. Device and browser targets

| Target | Minimum | Notes |
|---|---|---|
| Android tablet/phone | Chrome/Android 10+, 2 GB RAM | Primary low-cost target |
| Windows desktop | Chrome/Edge/Firefox current | Primary authoring/instructor target |
| iOS/iPadOS | Safari 16+ | Test IndexedDB eviction behaviour |
| Linux desktop | Chrome/Firefox current | Lab/authoring |
| Offline install | PWA install prompt where supported | Fallback: browser bookmark |

Known constraints:

- iOS may evict IndexedDB under storage pressure; export prompts and persistent-storage requests are required.
- Private/incognito modes may block storage; the app must detect and warn.
- Low-end devices need reduced animation and image budgets.

## 11. Airplane-mode acceptance test (required evidence)

This test closes a known VP-002 gap. It must be executed and recorded, not asserted.

| Step | Action | Expected | Evidence to capture |
|---|---|---|---|
| 1 | Build production PWA | Build succeeds; service worker precaches shell/assets | Build log, precache manifest |
| 2 | Load app online once | Home renders; package install available | Screenshot |
| 3 | Install sample course package | Integrity check passes; offline badge shown | Screenshot of package state |
| 4 | Enable airplane mode / disable network | OS confirms no connectivity | Screenshot |
| 5 | Reload app | App shell and content load from cache | Screenshot |
| 6 | Complete a lesson + knowledge check | Progress saves; feedback works | Screenshot |
| 7 | Launch lab; isolate, measure, diagnose | Engine works; attempt saves | Screenshot of score/review |
| 8 | Reload mid-lab | Session resumes with circuit, safety and evidence state intact | Screenshot + note |
| 9 | Export attempt JSON | File downloads locally | Exported file + screenshot |
| 10 | Restart browser/device, stay offline | Content and records persist | Screenshot |
| 11 | Re-enable network | No data loss; sync state shown if enabled | Screenshot |

Pass criteria:

- Steps 1–10 complete with no network requests required for core function.
- No uncaught errors in the console.
- Exported attempt contains measurements, safety events and score.
- The evidence bundle (screenshots, logs, export) is stored with the release record.

Current status: **not yet executed as a formal evidence run**. The prototype supports steps 1–10 in principle and step 8 (session resume) is now implemented for the sample lab, but screenshots, logs and the exported evidence bundle are outstanding.

## 12. Security and privacy

- No accounts, no telemetry by default; any analytics must be opt-in and documented.
- Learner data is local; exports may contain personal data and must be handled accordingly.
- Package integrity prevents accidental corruption; signing prevents tampering for distributed packages.
- The service worker must not cache authenticated or cross-origin content it does not own.
- A device shared by multiple learners requires profile separation (proposed) and export/clear controls.
- Threat model: lost/stolen device, shared device, tampered package, malicious content package. Mitigations: device encryption (OS), profile separation, signing, schema validation, no code execution from content.

## 13. Limits and non-goals

- Vector does not guarantee data survival if the learner clears browser data or the OS evicts storage.
- Vector does not provide server-side backup in Phase 3.
- Vector does not stream video offline by default; media must be explicitly packaged.
- Vector does not synchronise in real time.
- Offline capability does not extend to live plant data or remote equipment access.

## 14. Open questions

| Question | Status | Impact |
|---|---|---|
| Which sync backend, if any, should be supported first? | Unverified | Affects data model and identity |
| Is package signing required for all packages or only institution ones? | Proposed: institution-only at first | Affects key management |
| How should shared-device learner profiles work? | Proposed: local profiles + PIN (optional) | Affects UX and privacy |
| What is the maximum acceptable package size for low-end devices? | Proposed: 50 MB with media, 15 MB core | Affects content design |
| Should backups be encrypted by default? | Proposed: optional passphrase | Affects usability and recovery |

## 15. Status

| Area | Status |
|---|---|
| Offline principles and scope | Completed (design) |
| Storage/data model | Completed (design); current stores verified in code |
| Package v2 and integrity | Completed (design); v1 implemented |
| Sync/conflict model | Proposed |
| Backup/restore | Proposed |
| Airplane-mode evidence | **Open** (test defined, not executed) |
| Device targets | Proposed (to test) |
