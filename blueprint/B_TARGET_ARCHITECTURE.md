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
