# 00_README.md
# Vector Post-Audit Improvement Blueprint

**Status:** Blueprint for review and approval. No implementation has been performed.  
**Inputs:** `audit/` package, `docs/MOBILE_FIRST_AUDIT_AND_PLAN.md`, repository inspection.

## Deliverables

- `A_REVISED_AUDIT.md`
- `B_TARGET_ARCHITECTURE.md`
- `C_MOBILE_UX_BLUEPRINT.md`
- `D_REFERENCE_COURSE.md`
- `E_IMPLEMENTATION_PLAN.md`
- `F_TASK_REGISTER.md`
- `G_RELEASE_GATES.md`

## Guiding principle

Improve Vector into a coherent, useful, professionally designed technical learning platform. Do not optimise merely to raise audit scores. Preserve the simulation engine, working laboratories, content pipeline and passing tests unless evidence shows a change is necessary.


---

# A_REVISED_AUDIT.md
# A. Revised Audit Findings

## 1. Confirmed problems

- The application is desktop-first despite the mobile-first mission.
- Touch targets are below the recommended 44–48px in many controls.
- Navigation is too dense for phones and contains duplicate routes in the new bottom bar.
- Most courses do not yet have a first-class syllabus object.
- Laboratory workflows are not consistently structured as the required 8-step mobile sequence.
- `src/main.ts` is monolithic and mixes routing, rendering, state and storage.
- The production bundle is 1.8 MB with no code splitting.
- There is no authentication or authorisation boundary for hosted/institutional use.
- Dependency audit reports 13 vulnerabilities, including 2 critical and 2 high.
- Several features are partial or unverified (offline journey, E2E tests, accessibility, mobile lab usability).

## 2. Problems needing further verification

- Exact mobile usability of each laboratory at 360/390/430px.
- Contrast ratios and screen-reader behaviour.
- Technical accuracy of all 99 lessons.
- Assessment coverage and correctness across all courses.
- Offline transitions and data recovery.
- Bundle performance on low-end devices.

These require hands-on testing and specialist review.

## 3. Recommendations that may be unnecessary or premature

- Replacing the current architecture wholesale. The engine, content pipeline and tests are valuable and should be preserved.
- Adding more courses before the reference course is validated.
- Adding gamification or social features, which are out of scope and not aligned with the mission.

## 4. Missing investigations

- Formal accessibility audit.
- Performance profiling on low-end mobile devices.
- Security threat modelling for hosted and offline modes.
- Usability testing with actual learners.
- Content review by subject-matter experts.

## 5. Incorrect or overstated priorities in the audit

- The audit treated mobile UX and security as high priority, which remains correct.
- However, some P3 items (such as help pages) are less important than completing the reference course and mobile lab validation.
- Dependency vulnerabilities are critical for hosted use but less severe for a standalone offline prototype; the security model must be clarified.

## 6. Dependencies between improvements

- Mobile-first shell depends on navigation simplification.
- Syllabus completion depends on schema stability.
- Lab mobile validation depends on the mobile shell.
- Assessment improvements depend on syllabus and outcome alignment.
- Security hardening depends on the intended deployment model.

## 7. Security model clarification

### Standalone offline mode

- Single user per device.
- No network, no accounts.
- Staff/learner distinction is a local preference, not a security boundary.
- Acceptable if the product is clearly scoped as a personal learning tool.

### Hosted institutional mode

- Requires authentication, role-based access control, data isolation, audit logs and secure session management.
- Staff tools must be protected by server-side authorisation.
- Learner data must be private and recoverable.

### Offline-capable hosted mode

- Requires encrypted local storage, synchronisation, conflict resolution and device management.
- This is a later-phase capability, not a prototype requirement.

## 8. Conclusion

The audit findings are broadly correct. The main correction is to avoid over-engineering: preserve the strong technical substrate and focus on mobile-first UX, syllabus completion, assessment alignment and a clearly scoped security model.


---

# B_TARGET_ARCHITECTURE.md
# B. Target Architecture

## 1. Mobile-first application shell

- Bottom navigation as the primary mobile navigation.
- Compact top bar with title and contextual actions.
- Sidebar retained as an enhanced desktop adaptation.
- Safe-area support and fixed bottom navigation spacing.
- One primary action per screen.

## 2. Course and syllabus management

- First-class `Course`, `Syllabus`, `SyllabusModule`, `SyllabusTopic`.
- Topics own lessons, estimated time, assessments and source references.
- Dependencies between modules/topics.
- Course identity: code, category, level, equipment, software, assessment methodology.

## 3. Lesson presentation

- Reusable lesson template: header, introduction, concepts, explanations, diagrams, equations, examples, application, takeaways, knowledge check, references.
- Mobile chunking into sequential sections.
- Expandable advanced explanations.
- Responsive formula and table containers.

## 4. Educational source integration

- Source documents at course level.
- Topic-level source references.
- Lesson-level source references.
- Clear distinction between established principles, educational models, illustrative data and manufacturer data.

## 5. Laboratory workspace

- Standard 8-step workflow.
- Step persistence and resume.
- Mobile-friendly controls.
- Landscape/zoom support where needed.
- Clear distinction between theoretical, simulated and measured values.

## 6. Simulation engine

- Preserve the existing DC solver and multimeter engine.
- Add validation, error handling and reproducibility.
- Keep simulation pure and testable.

## 7. Assessments

- Lesson-level knowledge checks.
- Module-level assessments.
- Practical assessment criteria.
- Final assessment.
- Method-aware marking for numerical work.

## 8. Learner progress

- Lesson, topic, module and course completion.
- Laboratory step completion.
- Assessment attempts.
- Competency evidence.
- Resume from last point.

## 9. Offline capabilities

- PWA caching.
- IndexedDB persistence.
- Offline lesson and lab access.
- Clear offline status.
- Synchronisation deferred to a later phase.

## 10. Security and user roles

- Standalone mode: local preference, no auth.
- Hosted mode: backend auth and RBAC.
- Staff tools protected server-side in hosted mode.

## 11. Content authoring and administration

- Preserve the builder and validation pipeline.
- Extend authoring specs to emit syllabus and topic data.
- Keep content review and provenance records.

## Component disposition

| Component | Disposition |
|---|---|
| DC solver | Preserve |
| Multimeter engine | Preserve |
| Safety controller | Preserve |
| Assessment scoring | Preserve and extend |
| Content pipeline | Preserve and extend |
| IndexedDB storage | Preserve |
| PWA | Preserve |
| `src/main.ts` | Refactor |
| Sidebar/topbar shell | Refactor mobile-first |
| Course schema | Extend |
| Lesson blocks | Extend mobile presentation |
| Labs | Refactor workflow and mobile UX |
| Studio | Preserve, improve usability |


---

# C_MOBILE_UX_BLUEPRINT.md
# C. Mobile UX Blueprint

## Learner journey

Home → Course → Syllabus → Module → Lesson → Exercise → Laboratory → Assessment → Progress.

## Navigation model

- Bottom navigation: Home, Courses, Labs, Progress, Profile.
- Course header with progress.
- Syllabus drawer or expandable module list.
- Lesson next/previous actions.
- Laboratory step navigator.

## Wireframe descriptions

### Home (360–430px)

- Compact header with title.
- Primary card: Continue learning, progress, next action.
- Secondary cards: practical readiness, course position.
- No oversized hero.

### Course overview

- Course title, code, level, duration.
- Outcomes.
- Prerequisites and equipment.
- Syllabus entry point.
- Progress summary.

### Syllabus

- Numbered modules.
- Expandable topics.
- Study time and dependencies.
- Links to lessons, labs and assessments.

### Lesson

- Lesson number, title, module, time, objectives.
- Compact sections.
- Formula panels.
- Diagrams with zoom.
- Knowledge check.
- Next lesson action.

### Laboratory

- Step navigator with 8 steps.
- Each step shows content and controls.
- Measurements and observations.
- Analysis and calculations.
- Results and submission.
- Assessment and feedback.

### Assessment

- Question card.
- Mobile-friendly controls.
- Immediate feedback.
- Progress through questions.

### Progress

- Course progress.
- Module progress.
- Lab completion.
- Assessment results.
- Competency evidence.

## Responsive targets

- 360px: single column, large touch targets, compact text.
- 390px: same layout with slightly more spacing.
- 430px: same layout, no desktop-only elements.
- Tablet/desktop: enhanced spacing and optional sidebar.

## Existing product changes

- Replace desktop sidebar as primary mobile navigation.
- Reduce card density and padding.
- Standardise touch targets.
- Chunk long lessons.
- Add syllabus drawer.
- Add laboratory step navigator.


---

# D_REFERENCE_COURSE.md
# D. Reference Course Specification

## Selected course

Electrical Fundamentals and Safe Fault-Finding (`electrical-fundamentals`).

## Course identity

- Code: EF-101
- Category: Electrical Engineering / Fundamentals
- Academic level: Foundation (Level 1)
- Estimated duration: 6 hours
- Required equipment: 12 V DC supply, digital multimeter, lamp and fuse assembly, connecting leads, basic hand tools
- Required software: Vector web/PWA shell
- Assessment methodology: Knowledge checks, guided calculations, practical laboratory performance, final assessment

## Syllabus

### Module 1 — Circuit Fundamentals (50 min)

Topics:
1.1 Introduction to electrical circuits  
1.2 Voltage, current, resistance and power  
1.3 Series circuits  
1.4 Electrical components  

Outcomes:
- Explain basic circuit quantities.
- Apply Ohm's law.
- Analyse simple series circuits.

### Module 2 — Measurement and Safety (45 min)

Topics:
2.1 Voltage measurement  
2.2 Continuity and resistance measurement  
2.3 Safe isolation  

Outcomes:
- Measure voltage and resistance safely.
- Perform isolation sequence.

Dependencies: Module 1.

### Module 3 — Practical Fault-Finding (75 min)

Topics:
3.1 Guided 12 V DC lamp laboratory  
3.2 Independent fault-finding challenge  
3.3 Final assessment  

Practical activities:
- 12 V lamp open-fuse fault-finding laboratory.

Assessments:
- Final knowledge and practical assessment.

Dependencies: Modules 1 and 2.

Outcomes:
- Locate a simple DC fault.
- Record measurement evidence.
- Complete an assessment.

## Lesson mapping

- ef-l1 → 1.1
- ef-l2 → 1.2
- ef-l3 → 1.3
- ef-l4 → 1.4
- ef-l5 → 2.1
- ef-l6 → 2.2
- ef-l7 → 2.3
- ef-l8 → 3.1
- ef-l9 → 3.2
- ef-l10 → 3.3

## Source mapping

Source documents are declared at course level with SHA-256. Topic-level source references are present as empty arrays and must be populated during implementation.

## Completion criteria

- All lessons completed.
- Knowledge checks attempted.
- Guided laboratory completed.
- Final assessment completed.
- Competency evidence recorded where applicable.


---

# E_IMPLEMENTATION_PLAN.md
# E. Technical Implementation Plan

## Stage 0 — Recovery and baseline

- Confirm modified files and create a recovery point.
- Record current test/build results.
- No source changes.

## Stage 1 — Security and dependency decisions

- Decide standalone vs hosted scope.
- Upgrade or document dependency vulnerabilities.
- Define role model.

## Stage 2 — Mobile-first shell

- Implement bottom navigation.
- Standardise touch targets.
- Reduce card density.
- Add scroll-to-top on route change.

## Stage 3 — Syllabus completion

- Add syllabus to reference course.
- Extend other courses incrementally.
- Add topic-level source references.

## Stage 4 — Lesson presentation

- Apply reusable lesson template.
- Chunk long lessons.
- Improve formula/table mobile presentation.

## Stage 5 — Laboratory mobile workflow

- Convert lamp lab to 8-step workflow.
- Add step persistence.
- Test on 360/390/430px.

## Stage 6 — Assessments

- Add module-level assessments.
- Align assessments with outcomes.
- Improve feedback.

## Stage 7 — Architecture modularisation

- Split `src/main.ts`.
- Lazy-load heavy views.
- Reduce bundle size.

## Stage 8 — Verification

- Run unit, integration, E2E, accessibility and mobile tests.
- Perform content and simulation review.

## Stage 9 — Scale

- Apply validated architecture to remaining courses.
- Update authoring pipeline.


---

# F_TASK_REGISTER.md
# F. Technical Task Register

| Task ID | Problem | Files/components | Proposed change | Dependencies | Risks | Acceptance criteria | Tests | Effort |
|---|---|---|---|---|---|---|---|---|
| T-001 | Desktop-first shell | `index.html`, `src/styles/*` | Mobile-first navigation and layout | None | UX regression | Usable at 360px without horizontal overflow | Responsive/manual | Medium |
| T-002 | Touch targets | `src/styles/*` | Minimum 44px touch targets | T-001 | Layout density | All primary controls ≥44px | Manual/DOM | Low |
| T-003 | Monolithic main.ts | `src/main.ts` | Split routing/views/state | None | Break routes | All routes render correctly | Unit/integration | High |
| T-004 | Missing syllabus | `schemas/course.ts`, course JSON | Add syllabus to all courses | Schema stable | Data migration | Syllabus validates and renders | Content validation | High |
| T-005 | Lab mobile usability | `src/views/labLamp.ts` etc. | 8-step mobile workflow | T-001 | Lab regression | Lab completable on phone | Manual/E2E | High |
| T-006 | Bundle size | `vite.config.ts`, `src/main.ts` | Code splitting/lazy loading | T-003 | Build complexity | Initial JS < agreed budget | Build | Medium |
| T-007 | Security model | Architecture/docs | Define standalone vs hosted security | None | Scope creep | Documented and approved model | Review | Medium |
| T-008 | Dependency vulnerabilities | `package.json` | Upgrade or document risks | T-007 | Breaking changes | Audit passes or documented exceptions | Build/tests | Medium |
| T-009 | Accessibility | Styles/components | Contrast, focus, screen reader | T-001/T-002 | UX changes | Accessibility checklist pass | Manual/automated | Medium |
| T-010 | Offline verification | PWA/storage | Offline test matrix | None | Untested paths | Documented offline behaviour | Manual | Medium |
| T-011 | Assessment coverage | Courses/lessons | Add module assessments | T-004 | Content quality | Assessments aligned to outcomes | Content tests | High |
| T-012 | Source traceability | Course/lesson data | Topic/lesson source refs | T-004 | Data effort | Source refs present and valid | Content validation | Medium |


---

# G_RELEASE_GATES.md
# G. Release Acceptance Criteria

Vector may be presented to real learners only when all of the following are satisfied:

## Security

- Security model is documented and approved.
- Hosted mode has authentication and authorisation.
- Dependency vulnerabilities are resolved or explicitly accepted with justification.

## Mobile usability

- Primary flows work at 360px, 390px and 430px.
- No unintended horizontal overflow.
- Touch targets are at least 44px.
- Laboratory workflows are usable on phones.

## Academic completeness

- Reference course has a complete syllabus.
- Lessons follow the reusable architecture.
- Assessments align with stated outcomes.

## Technical accuracy

- Technical content reviewed by a subject-matter expert.
- Formulas and calculations verified.
- Simulation results independently checked.

## Laboratory functionality

- All labs run correctly.
- Measurements are consistent.
- Safety information is present and clear.

## Assessment correctness

- Answers verified.
- Marking logic tested.
- Feedback is useful.

## Offline reliability

- Offline behaviour documented and tested.
- Progress persists across reloads.
- No data loss in tested scenarios.

## Performance

- Initial load acceptable on low-end mobile.
- No severe rendering jank.
- Bundle size within agreed budget.

## Accessibility

- Keyboard navigation works.
- Focus is visible.
- Contrast meets WCAG 2.2 AA where feasible.
- Reduced motion is respected.

No release should proceed if any P0 or P1 item remains unresolved.


---

