# VECTOR Screen Implementation Register

Status legend: **Not started**, **In progress**, **Implemented**, **Tested**.

This register tracks the learner-facing, practical investigation, assessment, evidence, personal knowledge, operations, offline and preference surfaces that make up the Vector technical learning interface.

## Design system status

- Central design tokens implemented in `src/styles/vector.css`.
- Token set: Graphite surfaces, Vector cyan, Signal amber, semantic success/warning/error/info.
- Typography tokens: Inter/system sans and IBM Plex Mono/system mono.
- Layout tokens: 248 px sidebar, 60 px top bar, 1440 px content width, 28 px content padding.
- Reusable patterns: cards, panels, forms, badges, status pills, progress, alerts, empty states, logs, command palette, notifications, toasts.

## Implemented screens

| Screen ID | Screen | Role | Route | Status | Notes |
|---|---|---|---|---|---|
| B01 | Learner home | Learner | `#/home` | Implemented | Continue-learning primary action, course position, objectives, readiness, recommended lab. |
| B02 | My learning | Learner | `#/learning` | Implemented | Module progress, lesson status, course progress. |
| B03 | Course library | Learner | `#/library` | Implemented | Course package status, offline install/remove, progress. |
| B04 | Course overview | Learner | `#/course?id=…` | Implemented | Outcomes, prerequisites, references, review status, limitation notice. |
| B05 | Learning path | Learner | `#/paths` | Implemented | Three-stage practical DC pathway with progress. |
| B06 | Module overview | Learner | `#/module?id=…` | Implemented | Module lessons, status, direct lesson/lab access. |
| B07 | Lesson viewer | Learner | `#/lesson?id=…` | Implemented | Theory, outcomes, knowledge checks, mark-complete, next lesson. |
| B11 | Knowledge check | Learner | Within B07 | Implemented | Local formative checks with explanations and completion behaviour. |
| B12 | Reading notes | Learner | `#/notes` | Implemented | Local annotation creation/listing. |
| C01 | Practical training home | Learner | `#/labs` | Implemented | Lab catalogue and start actions. |
| C06 | Investigation workspace | Learner | `#/lab?id=…` | Implemented | Safety, schematic state, multimeter, diagnosis, scoring, export. |
| C07 | Measurement laboratory | Learner | Within C06 | Implemented | Voltage, resistance, continuity and measure-all workflows. |
| C14 | Scenario completion | Learner | Within C06 | Implemented | Diagnosis, repair, verification, score and attempt export. |
| D01 | Assessment centre | Learner | `#/assessments` | Implemented | Final assessment guidance and local attempt records. |
| D07 | Results and feedback | Learner | `#/attempt?id=…` | Implemented | Score breakdown, measurements, action timeline, safety events. |
| D08 | Competency profile | Learner | `#/competencies` | Implemented | Local competency/evidence summary. |
| E01 | Personal library/reference area | Learner | `#/library` | Implemented | Course resources and offline package context. |
| F01 | Instructor workspace | Instructor | `#/instructor` | Implemented | Local attempt queue and exported-attempt import. |
| I01 | Offline centre | Learner | `#/offline` | Implemented | Connectivity, package, local activity status. |
| J01 | Personal profile | Learner | `#/profile` | Implemented | Local learner and preference surface. |
| J04 | Appearance/preferences | Learner | `#/settings` | Implemented | Local interface preference surface. |

## Implemented reusable interaction states

- Loading skeletons and structured empty states.
- Success, warning, error and informational feedback.
- Offline status indicator.
- Progress indicators.
- Competency status badges.
- Activity timeline display.
- Measurement/log panels.
- Command palette.
- Notification centre.
- Toast feedback.
- Confirmation for destructive local progress reset.

## Explicitly deferred or not started

The following areas from the broader Vector specification remain future programme work rather than being represented as functional Vector screens in the current release:

- A08 organisation invitation and workspace selection (no authentication provider).
- B08 reading workspace, B09 video learning, B10 generic interactive simulation, B12 bookmarks (notes implemented locally).
- C02–C05 scenario catalogue, C08 simulation workspace, C09–C13 evidence notebook/hypothesis/report/submission/review beyond current lab workflow.
- D02–D06 additional assessment types, D10 certificates.
- E02–E07 broader technical library/download manager/glossary.
- F02–F11 full instructor classroom, assignment, feedback, competency verification and reporting workflows.
- G content studio, H institutional administration, K platform operations.
- I02–I09 complete offline/synchronisation/device management.
- J02–J08 remaining account/security/help/about screens.

These are intentionally not rendered as dead Vector controls. The current release exposes only implemented local functionality.

## Navigation map

Primary learner navigation implemented:

1. Home — `#/home`
2. My Learning — `#/learning`
3. Course Library — `#/library`
4. Learning Paths — `#/paths`
5. Practice Labs — `#/labs`
6. Assessments — `#/assessments`
7. Competencies — `#/competencies`
8. Instructor Workspace — `#/instructor`

Secondary personal/operations routes:

- Module — `#/module?id=…`
- Lesson — `#/lesson?id=…`
- Course — `#/course?id=…`
- Lab — `#/lab?id=…`
- Attempt — `#/attempt?id=…`
- Notes — `#/notes`
- Profile — `#/profile`
- Settings — `#/settings`
- Offline — `#/offline`

## Acceptance criteria for future screens

A future screen should not be added merely to satisfy an inventory row. It must have:

1. A defined user problem.
2. A real data dependency.
3. A permission boundary.
4. At least one meaningful user action.
5. Loading, empty, error and success states.
6. A tested route and interaction.
7. Design-token compliance.
