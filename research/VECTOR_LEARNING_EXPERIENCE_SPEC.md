# VECTOR Learning Experience Specification (Phase 3)

**Date:** 2026-11-12  
**Phase:** 3 — Learning experience, scenario/assessment/offline/integration/platform specifications  
**Status:** Design specification. Not implemented beyond the VP-001/VP-002 prototype. Requires instructional-design, accessibility, technical and safety review.

## 1. Purpose

This specification defines how a learner experiences Vector: the journey, screens, interactions, feedback, evidence capture and accessibility expectations. It translates the Phase 2 curriculum, pathways, competency and assessment frameworks into experience requirements.

It does not define new competencies or assessment standards. Where this document and the Phase 2 framework differ, the framework prevails.

## 2. Experience principles

| # | Principle | Requirement |
|---|---|---|
| 1 | **Competence, not completion** | The UI must always distinguish “viewed/completed” from “evidence recorded”. A finished lesson is not a competency. |
| 2 | **Safety before action** | Any hazardous simulated action is gated by the safety sequence and an explicit confirmation of the scenario’s limits. |
| 3 | **Evidence is visible** | The learner can see their measurement log, decisions and safety events at any time; nothing is hidden until the end. |
| 4 | **Progressive disclosure** | Scenarios reveal symptoms, test points and documentation as the learner investigates, not all at once. |
| 5 | **Explain, then test** | Each module states what will be assessed and what evidence is required before the learner starts. |
| 6 | **Offline is the default state** | The core journey works with no network; online is an enhancement for sync/import, never a requirement for learning. |
| 7 | **No dark patterns** | No streak pressure, no loss-framed messaging, no forced social sharing, no artificial scarcity. |
| 8 | **Plain language** | Target reading age is stated per audience; technical terms are defined in a glossary on first use. |
| 9 | **Reversible actions** | Destructive actions (reset scenario, remove package) require confirmation and state what is lost. |
| 10 | **Honest limits** | Simulation limits, unreviewed content and jurisdictional caveats are visible in context, not buried in a footer. |

## 3. Learner roles

| Role | Description | Primary needs | Current support |
|---|---|---|---|
| Learner | Studies modules, completes labs, builds evidence | Clear next step, offline access, feedback, record of evidence | Prototype supports lessons, KCs, one lab, progress, attempts |
| Instructor / facilitator | Runs a cohort, reviews evidence, imports attempts | Roster-free local review, rubric scoring, export | Local JSON import and attempt review only |
| Assessor (E3+) | Observes physical performance, signs records | Structured rubric, identity, scope, audit trail | Not implemented |
| Content author | Authors modules/scenarios | Schema validation, preview, versioning | JSON authoring by hand; no authoring UI |
| Administrator | Installs packages, manages device/cohort | Package integrity, backup, user switching | Local install/remove only |

Role separation is a design requirement, not a security boundary in the offline prototype. There is no authentication; device possession is the current access control.

## 4. End-to-end learner journey

### 4.1 First run (no package installed)

1. **Welcome** — one screen: what Vector is, what it is not (“not a qualification”), how offline works, and a single primary action: *Explore the sample course*.
2. **Choose a pathway** — Foundation, Maintenance, Automation, Power, Diagnostic (RPL), or Custom. Each card states entry requirements, estimated hours and the evidence ceiling.
3. **Jurisdiction profile** — required before safety modules: EU, UK, ZA or ZW. The learner sees the verification status of each profile and an educational-not-legal-advice acknowledgement.
4. **Install content** — explains that “download” installs bundled content locally (no remote fetch at runtime), shows size and integrity check.
5. **Diagnostic check (optional)** — short, unscored probe that recommends a starting module. Results are private and never block entry.
6. **Home** — “Continue learning” with one primary next action.

### 4.2 Core loop (module)

1. **Module brief** — purpose, outcomes, prerequisites, estimated time, assessment methods, evidence required, safety notes, jurisdiction, content review status.
2. **Learn** — short sections with diagrams, worked examples and inline definitions. Progress is local and resumable.
3. **Check** — knowledge checks with immediate explanatory feedback. Unlimited retries; the record stores attempts, not just the best score.
4. **Explore** — optional simulator or guided visualization. Clearly labelled as conceptual, not assessed.
5. **Practise** — lab/scenario with progressive disclosure and an evidence log.
6. **Demonstrate** — summative assessment for the module (KC/SA/SIM/SCN as applicable).
7. **Reflect** — three prompts: what I did, what evidence supports it, what I would do differently. Stored with the evidence record.
8. **Module summary** — what was evidenced, at which evidence level, what remains unverified, and the next module.

### 4.3 Lab / scenario loop

1. **Brief** — symptom, system boundary, available tools, safety requirements, what counts as done, simulation limits.
2. **Prepare** — select PPE/instruments, identify supply, isolate, verify (where the scenario requires it). Unsafe attempts are recorded and explained, not silently blocked.
3. **Investigate** — choose test points, take measurements, inspect components, record notes. Each action appends to the evidence log with a timestamp.
4. **Decide** — submit diagnosis with component, fault type and reasoning. The learner may continue investigating after submission only if the scenario allows it; otherwise the attempt closes.
5. **Repair/verify** — where in scope, perform the simulated repair and re-measure to verify restoration.
6. **Review** — score breakdown, model path comparison, safety events, and the exact evidence that supported or contradicted the diagnosis.
7. **Record** — attempt saved; export available; competency evidence updated only if the criteria and evidence level are met.

### 4.4 Return visit

- Home shows the last activity and a single resume action.
- In-progress lab sessions resume with circuit, safety and measurement state intact. Implemented for the sample lab: the session is saved locally, resumes only when the scenario version matches and the attempt is still in progress, and “Start over” clears it.
- If a package version changed, the learner is told what changed and whether their in-progress attempt can continue.

## 5. Screen inventory

| Screen | Route (current/proposed) | Purpose | Current state |
|---|---|---|---|
| Welcome / first run | `#/welcome` (proposed) | Explain product, limits, offline model | Not implemented |
| Home | `#/` | Continue learning, status, recent activity | Implemented |
| Pathway chooser | `#/paths` | Select/compare pathways | Partial (learning paths list) |
| My Learning | `#/learning` | Course/module progress and evidence summary | Implemented |
| Course Library | `#/library` | Install/remove packages, integrity, offline state | Implemented |
| Module brief | `#/module?id=` (proposed) | Outcomes, prerequisites, assessment, safety | Not implemented (lesson-level only) |
| Lesson player | `#/lesson?id=` | Content, KCs, mark complete, launch lab | Implemented |
| Lab library | `#/labs` | Available labs, objectives, prerequisites | Implemented |
| Lab session | `#/lab?id=` | Simulation, instruments, evidence log | Implemented (one scenario) |
| Assessment centre | `#/assessments` | Summative assessments and results | Partial |
| Competency record | `#/competencies` | Evidence by competency, level and limit | Partial (completion/attempts) |
| Attempt detail | `#/attempt?id=` | Measurements, log, safety, score, model path | Implemented |
| Reflection | inline in module (proposed) | Structured reflection stored with evidence | Not implemented |
| Jurisdiction profile | `#/jurisdiction` (proposed) | Select profile, view status, acknowledge limits | Not implemented |
| Instructor workspace | `#/instructor` | Import/review attempts, rubric scoring | Partial (import/review) |
| Assessor sign-off | `#/assess?id=` (proposed) | E3 observation rubric and signature | Not implemented |
| Settings / data | `#/settings` (proposed) | Backup, restore, export all, clear data, language | Not implemented |
| Help / glossary | `#/help` (proposed) | Glossary, keyboard help, accessibility statement | Not implemented |

## 6. Interaction patterns

### 6.1 Progressive disclosure

- Scenario brief shows only the symptom and available tools. Test points are revealed by inspecting the circuit or opening documentation.
- Hints are optional and recorded as “hint used”; they reduce the method score but never block completion.
- Model answers are available only after submission or after an explicit “give up and review” action, which records the choice.

### 6.2 Measurement interaction

- Instrument selection is explicit (mode, range where relevant, probe placement).
- Invalid or unsafe configurations produce a clear, non-punitive explanation and are logged.
- Values display with unit and resolution; “OL” is explained in context.
- A measurement is only added to the evidence log when the learner confirms it (or automatically, with the confirmation shown).

### 6.3 Feedback

| Feedback type | Timing | Content | Tone |
|---|---|---|---|
| Inline validation | Immediate | What is wrong and how to correct it | Neutral, specific |
| Knowledge-check feedback | After answer | Why the answer is right/wrong, with reference | Explanatory |
| Safety feedback | Immediate | Hazard, consequence, correct sequence | Direct, non-shaming |
| Scenario review | After submission | Evidence-based comparison with model path | Analytical |
| Module summary | End of module | Evidence achieved vs required, next step | Encouraging, honest |

Feedback never states or implies that simulated performance is real-world competence.

### 6.4 Empty, error and offline states

| State | Message requirement | Action |
|---|---|---|
| No package installed | Explain what is available offline and how to install | Install sample course |
| Offline, package installed | Confirm full functionality; note sync is unavailable | Continue |
| Storage unavailable (private mode/quota) | Explain that progress cannot be saved; offer export | Continue in memory / export |
| Integrity check failed | Explain the package may be corrupted; do not silently load | Reinstall / remove |
| Scenario content invalid | Block launch; show validation error and support path | Report / choose another |
| Sync conflict | Show both versions, timestamps and evidence counts; require a choice | Keep local / keep remote / merge |
| Assessment interrupted | Preserve attempt; allow resume or abandon with confirmation | Resume / abandon |

## 7. Evidence capture in the experience

Every assessed action produces an evidence item:

```json
{
  "evidenceId": "ev-...",
  "attemptId": "attempt-...",
  "competencyId": "C6.2",
  "method": "SCN",
  "evidenceLevel": "E2",
  "timestamp": "2026-11-12T10:00:00.000Z",
  "observation": "Measured 0 V across fuse; 12 V at supply; continuity OL across fuse",
  "decision": "Fuse open",
  "criterionResults": [{ "criterion": "evidence_interpretation", "score": 3 }],
  "limits": "Simulated 12 V ELV circuit; not industrial equipment"
}
```

Requirements:

- Evidence is append-only; corrections are new items referencing the original.
- The learner can view and export all evidence for a competency.
- Evidence records name the scenario/course version and content hash.
- E3/E4 evidence requires an assessor/employer identity and cannot be created by the learner alone.
- The UI must show the evidence level next to every claim of competence.

## 8. Accessibility and inclusion

| Requirement | Detail |
|---|---|
| Keyboard | All actions reachable and operable by keyboard; visible focus; logical order |
| Screen reader | Semantic headings, labels for all controls, live regions for meter/safety updates |
| Colour | Status conveyed by text/icon as well as colour; contrast meets WCAG 2.2 AA |
| Motion | Respect `prefers-reduced-motion`; no essential information conveyed only by animation |
| Text | Resizable to 200% without loss; plain-language mode for safety-critical text |
| Captions | All video/animated explanations captioned and transcribed |
| Alternatives | Printable lab briefs and evidence logs; oral alternative for written reports where the competency allows |
| Cognitive load | One primary action per screen; chunked content; consistent layout |
| Language | Localisable strings; technical glossary per jurisdiction; no idioms in safety text |
| Device | Works on low-end Android tablets and desktop browsers; touch targets ≥ 44 px |

Accessibility is a release gate for learner-facing content, not a post-launch enhancement.

## 9. Motivation and progression

- Progress is expressed as **evidence achieved** (competencies and levels), not points or badges.
- Optional streaks/reminders are off by default and never imply that missed practice loses competence.
- The learner can always see “what is still unverified” and why.
- RPL and prior experience are handled through evidence review, not by skipping safety content.
- Social features are out of scope for Phase 3; any future cohort feature must not expose learner evidence without consent.

## 10. Performance and device budgets

| Metric | Target | Notes |
|---|---|---|
| First meaningful render (cached) | < 2 s on a mid-range Android tablet | PWA precache |
| Route transition | < 300 ms | Local data, no network |
| Lab interaction response | < 100 ms for measurement/solver updates | DC solver is small; larger circuits need budgets |
| Initial install size | < 15 MB for core + one course | Excludes optional media |
| Memory | < 200 MB on a 2 GB device | Avoid large media in memory |
| Offline start | Full core journey after first load | Service worker precache |

Budgets are targets to validate, not measured results.

## 11. Content presentation rules

- Each lesson states: outcomes, estimated time, review status, sources, and limitation notice.
- Mathematical notation is text-based or rendered accessibly; no equation images without alt text.
- Diagrams have text alternatives describing the circuit and the relevant test points.
- Safety content is visually distinct and never collapsed by default.
- Jurisdiction-specific text is labelled with the profile and check date.
- Unreviewed content carries a visible “unreviewed — not for assessment” banner.

## 12. Open questions

| Question | Status | Impact |
|---|---|---|
| Should the first run require a pathway choice, or allow free exploration? | Proposed: allow exploration with a recommended pathway | Affects onboarding and drop-off |
| How much scenario state should resume after reload? | Proposed: full circuit + safety + evidence, not mid-animation | Affects storage design |
| Should hints be scored, recorded, or both? | Proposed: recorded and lightly scored | Affects method rubric |
| What reading age is required for launch languages? | Unverified | Affects authoring and translation |
| Is a printable workbook required for low-device contexts? | Proposed | Affects content format and cost |
| How will learners without email/identity be represented? | Proposed: local learner profile with exportable ID | Affects records and sync |

## 13. Status

| Area | Status |
|---|---|
| Principles, roles, journey | Completed (design) |
| Screen inventory | Completed (design; maps to current routes) |
| Interaction and feedback patterns | Completed (design) |
| Evidence capture UX | Completed (design) |
| Accessibility requirements | Completed (design) |
| Performance budgets | Proposed (to validate) |
| Prototype alignment | Partial (Home, Learning, Library, Lesson, Labs, Lab, Assessments, Competencies, Attempt, Instructor exist) |
