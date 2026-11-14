# VECTOR Mobile-First Academic & Technical Learning Architecture

## Audit and Reference-Course Implementation Plan

**Status:** First deliverable — audit + proposed plan. No platform-wide rewrite has been started.  
**Source of authority:** `VECTOR — MOBILE-FIRST ACADEMIC & TECHNICAL LEARNING ARCHITECTURE` directive.  
**Existing platform baseline:** 9 courses, 96 learning activities, 90 structured lesson documents, 25 competencies, 3 interactive labs, assessments, instructor workspace, IndexedDB progress storage, PWA build.

---

## 0. Implementation note — phone shell shipped (2026-11-14)

Sections 2 and 3 of this document are the audit and the proposal. The phone
shell described in §3.2 has since been implemented; this section records what
was actually built, so the audit below is read against the current code.

**Navigation (§3.2).** The proposed bottom bar is in place, and the side rail
has been removed from the phone rather than merely collapsed.

| Surface | Where | Contents |
|---|---|---|
| Rail | 1024 px and wider | Every destination, grouped Learn / Practice / Personal / Staff tools |
| Tab bar | Below 1024 px | Home, Courses, Labs, Progress, More |
| "More" sheet | Below 1024 px | Every destination that has no tab, plus the workspace switch |

The hamburger drawer was removed. It duplicated the tab bar, cost a tap on
every navigation, and hid the destinations that did not fit in four tabs
behind an overlay. The "More" sheet replaces it: one thumb-reachable place
that holds the complete destination list, so nothing is desktop-only.

The destination list lives in `src/ui/navigation.ts` and is rendered into
both shells, so the rail and the sheet cannot drift apart.

**Layout.** The gaps recorded in §2.2 have been closed:

| Audit finding | Resolution |
|---|---|
| Layout generally avoids horizontal overflow | Wide tables were clipping their content and pushing the lesson 175 px past the screen edge. Tables now scroll sideways where there is room and become stacked cards below 640 px. |
| Touch targets below preferred size | 44 px minimum for buttons, action buttons, record tabs, list-row links and sliders. |
| Body text below directive target | 15–16 px on a phone. |
| Responsive tables | One card per row, with the column heading beside each value. |
| Responsive diagrams | The laboratory diagram scales to the screen and stays zoomable. |
| Sidebar drawer on a phone | Removed. |

**Scrolling.** `overflow-x: hidden` on the root element was turning the body
into a scroll container, which broke the sticky header, the fixed tab bar and
the scroll-to-top on route change. The root now uses `overflow-x: clip`.

**Section 3.5 (lesson presentation contract)** and **§3.6 (laboratory
presentation contract)** are not yet implemented and remain open.

---

## 1. Executive summary

Vector already has a substantial technical-learning foundation: structured courses, module/lesson hierarchy, competency evidence, knowledge checks, guided calculations, three interactive laboratories, attempt review and offline PWA support. The platform is not starting from zero.

The main gap is not the absence of content or functionality. The gap is **product shape**:

1. The experience is still organised around a desktop-style application shell rather than a mobile-first learning journey.
2. Course data has rich metadata, but it does not yet expose a first-class academic **syllabus** contract (numbered modules, topics/subtopics, dependencies, study time, practical activities, assessments).
3. Mobile ergonomics are partial: responsive breakpoints exist, but touch targets, navigation, table/equation handling and lesson chunking are not yet governed by a mobile-first standard.
4. The learning journey is present in fragments (home, learning, library, paths, lessons, labs), but not yet unified into the directive’s short-session, resume-friendly, clearly guided loop.
5. Laboratories are strong technically, but their workflow is not yet consistently expressed as the required 8-step mobile laboratory sequence.

**Recommendation:** Do not rewrite the platform. Use the existing engine, content and storage as the substrate, and implement one complete **reference course** on a mobile-first academic architecture. Only after that reference course passes academic, content, practical and mobile UX review should the architecture become the template for the remaining courses.

---

## 2. Stage 1 audit — existing platform

### 2.1 Preserved strengths

| Area | Current state | Assessment |
|---|---|---|
| Course content | 9 courses, 96 activities, 90 lesson documents | Strong baseline; preserve |
| Course metadata | Level, strand, blueprint modules, delivery tier, licensing, jurisdiction, competencies, source documents with SHA-256 | Strong; extend rather than replace |
| Lesson blocks | Structured blocks: sections, equations, figures, worked examples, experiments, knowledge checks, references, misconception handling | Strong; keep and mobile-optimise |
| Knowledge checks | Progressive hints, misconception feedback, reasoning prompts/criteria | Strong; keep |
| Guided calculations | Recompute from learner inputs | Strong; keep |
| Competencies | Knowledge/simulated evidence channels, delivery-tier limits | Strong; keep |
| Laboratories | Lamp fault-finding, PV virtual lab, electronics Ohm’s-law console with A–J workflow | Strong engine; standardise workflow |
| Assessments | Attempt records, review, scoring | Good baseline; expand coverage |
| Storage | IndexedDB progress, notes, preferences, attempts, package install/remove | Good; keep |
| Offline | PWA precache, offline shell | Good; keep |
| Content pipeline | Authoring specs → builder → courses/lessons; content validation gate | Strong; preserve |
| Tests | 259 tests passing across 24 files | Preserve coverage |

### 2.2 Mobile responsiveness audit

| Requirement | Current implementation | Finding | Priority |
|---|---|---|---|
| Mobile-first primary design | Desktop sidebar + topbar adapted with breakpoints | Desktop-first shell; mobile is adaptation | High |
| Typical phone width 360–430px | Breakpoints at 1023px and 767px; padding reduces | Layout generally avoids horizontal overflow, but not designed mobile-first | High |
| No persistent desktop sidebar on phone | Sidebar becomes drawer below 1023px | Acceptable, but no bottom navigation or compact course nav | Medium |
| Touch targets 44–48px | Buttons 38px desktop / 40px mobile; icon buttons 36px / 40px; inputs 40px | Below preferred target; needs 44–48px | High |
| Body text ~16px on phones | Base 14px (`--text-body`); premium layer sets 15px | Below directive target | Medium |
| Compact lesson sections | Structured blocks exist, but lesson pages can be long | Need chunking and sequential sections | Medium |
| Responsive tables | `.table-wrap` horizontal scroll; tables min-width 560px on mobile | Page does not scroll horizontally, but tables are wide | Medium |
| Responsive equations | `.equation` flex-wrap; controlled overflow possible | Needs consistent container scrolling | Medium |
| Zoomable diagrams | SVG diagrams scale to width; no explicit zoom affordance | Add zoom/pan for detailed diagrams | Medium |
| One primary action per screen | Mixed; cards and buttons compete in places | Simplify mobile hierarchy | Medium |

### 2.3 Navigation audit

Current primary navigation:

- Home
- My Learning
- Course Library
- Learning Paths
- Programme
- Practice Labs
- Engineering Projects
- Assessments
- Competencies
- Instructor Workspace / Content Studio (staff)

Directive primary navigation:

- Home
- My Courses
- Labs
- Progress
- Profile

**Findings**

- The current navigation exposes too many top-level destinations for a phone.
- “My Learning”, “Course Library”, “Learning Paths” and “Programme” overlap and should be consolidated into a clearer course/progress journey.
- There is no persistent bottom navigation.
- Course-internal navigation is not consistently available as a compact syllabus drawer.
- The current lesson is reachable, but not always with a single, obvious “continue” action.

### 2.4 Course architecture audit

Current hierarchy:

`Course → Module → Lesson`

Directive hierarchy:

`Course → Module → Topic → Lesson → Example/Exercise → Laboratory → Assessment`

**Findings**

- There is no explicit `Topic` layer in `ModuleSchema`; topics are implicit inside lessons.
- There is no first-class `Syllabus` object. Syllabus information is distributed across course metadata, module descriptions and lesson outcomes.
- Modules do not declare numbered topics, subtopics, dependencies, estimated study time, practical activities or assessment links.
- `LessonSchema` has `estimatedMinutes`, `outcomes`, `knowledgeChecks`, `labId`, but no explicit `topicId`, `sequence`, `prerequisites`, `assessmentRefs` or `sourceRefs`.
- `CourseSchema` has strong VECTOR metadata, but lacks course code, subject category, required equipment/software, assessment methodology and a syllabus array.
- Progress is lesson-centric; it does not yet track topic completion, laboratory completion by step or assessment attempts by module.

### 2.5 Content audit

Strengths:

- Structured lesson documents with provenance, review status, integrity records, assessed objectives and references.
- Knowledge checks with progressive hints and misconception feedback.
- Guided calculations that recompute from learner input.
- Technical blocks: equations, figures, worked examples, experiments, assumptions, limitations, safety notes.

Gaps against directive:

- Lessons are not yet consistently chunked into mobile sequential sections.
- Not every lesson follows the full reusable lesson architecture (introduction, core concepts, explanations, diagrams, equations, worked examples, practical application, takeaways, knowledge check, references).
- Tables and equations need a consistent mobile presentation contract.
- Source-to-syllabus mapping exists partially through `sourceDocuments`, but not at topic level.
- There is no explicit “advanced explanation” expand/collapse pattern at block level.
- References are present, but citation traceability can be made more explicit per topic.

### 2.6 Laboratory audit

Current labs:

1. 12 V lamp open-fuse fault-finding.
2. PV virtual laboratory.
3. Electronics Ohm’s-law laboratory with A–J workflow.

Strengths:

- Real simulation engine and measurement logic.
- Evidence logs and attempt records.
- Safety state handling.
- Electronics lab has a complete dark instrument-console UI.

Gaps:

- Laboratory workflow is not uniformly expressed as the required 8-step sequence:
  1. Introduction and objectives
  2. Equipment and setup
  3. Diagram and system configuration
  4. Experiment or simulation
  5. Measurements and observations
  6. Analysis and calculations
  7. Results and submission
  8. Assessment and feedback
- Mobile laboratory interactions need explicit step navigation and progress persistence per step.
- Some labs may require landscape or zoom; this is not consistently disclosed.
- Theoretical, simulated and measured values are not always clearly distinguished in the UI.

### 2.7 Assessment audit

Current:

- Knowledge checks inside lessons.
- Assessments route and attempt detail.
- Competency evidence records.

Gaps:

- Assessment coverage is uneven across courses.
- Module-level assessments are not consistently linked to syllabus topics.
- Practical assessment criteria are not consistently rendered.
- Mobile question formats and controls need standardisation.
- Numerical method assessment is supported in guided calculations, but not yet systematically assessed.

### 2.8 Quality and accessibility audit

Strengths:

- Focus-visible styles.
- Reduced-motion support.
- Semantic headings and ARIA in several components.
- Offline support.

Gaps:

- Touch targets below preferred size.
- Contrast needs verification at 360px.
- Screen-reader support for dynamic meter/safety updates needs review.
- No explicit mobile UX test matrix in the repo.
- No documented accessibility statement or help/glossary route.

---

## 3. Stage 2 — proposed mobile-first academic architecture

### 3.1 Design principle

The mobile experience becomes the reference. Desktop is an enhanced, wider adaptation of the same information architecture.

### 3.2 Proposed navigation model

Primary mobile navigation (bottom bar):

1. Home
2. My Courses
3. Labs
4. Progress
5. Profile

Secondary navigation:

- Course syllabus drawer.
- Lesson “next/previous” actions.
- Breadcrumbs only where useful, kept compact.

Staff tools remain hidden unless staff workspace is active.

### 3.3 Proposed data architecture

Extend rather than replace the current schema.

#### Course

Add:

- `code` (string)
- `subjectCategory` (string)
- `academicLevel` (enum/string)
- `requiredEquipment` (string[])
- `requiredSoftware` (string[])
- `assessmentMethodology` (string)
- `syllabus` (Syllabus)

#### Syllabus

```ts
interface Syllabus {
  modules: SyllabusModule[];
}
```

#### SyllabusModule

```ts
interface SyllabusModule {
  number: number;
  title: string;
  description: string;
  estimatedMinutes: number;
  topics: SyllabusTopic[];
  practicalActivities: string[];
  assessments: string[];
  dependencies: string[]; // module/topic ids
  outcomes: string[];
}
```

#### SyllabusTopic

```ts
interface SyllabusTopic {
  id: string;
  number: string; // e.g. "3.2"
  title: string;
  subtopics: string[];
  lessonIds: string[];
  estimatedMinutes: number;
  assessmentRefs: string[];
  sourceRefs: string[]; // source document ids
}
```

#### Lesson

Add:

- `topicId`
- `sequence`
- `prerequisites`
- `assessmentRefs`
- `sourceRefs`
- `mobileSections` (optional chunking metadata)

#### Laboratory

Add a standard step model:

```ts
interface LabStep {
  key: "introduction" | "equipment" | "diagram" | "experiment" | "measurements" | "analysis" | "results" | "assessment";
  title: string;
  content: string;
  status: "not_started" | "in_progress" | "complete";
}
```

#### Source attribution

Keep `SourceDocumentSchema`, but add topic-level source mapping in the syllabus.

### 3.4 Proposed mobile component system

Core components:

- Bottom navigation bar.
- Compact course header with progress.
- Syllabus drawer / expandable module list.
- Lesson section card (short, readable).
- Formula panel.
- Zoomable diagram viewer.
- Compact comparison table / stacked key-value list.
- Knowledge check card.
- Lab step navigator.
- Measurement record card.
- Progress indicator.
- Empty/offline/error states.

### 3.5 Proposed lesson presentation contract

Each lesson should render as ordered sections:

1. Lesson header (number, title, module, time, objectives)
2. Introduction
3. Core concepts
4. Structured explanations
5. Diagrams
6. Equations and definitions
7. Worked examples
8. Practical application
9. Key takeaways
10. Knowledge check
11. References
12. Next lesson action

Long lessons should be divided into sequential mobile sections with a visible “Next section” action.

### 3.6 Proposed laboratory presentation contract

Each lab should render as:

1. Introduction and objectives
2. Equipment and setup
3. Diagram and system configuration
4. Experiment or simulation
5. Measurements and observations
6. Analysis and calculations
7. Results and submission
8. Assessment and feedback

The learner must be able to move between steps without losing progress.

---

## 4. Stage 3 — reference course plan

### 4.1 Recommended reference course

Use the existing **Electrical Fundamentals** course as the reference course.

Rationale:

- It is already the primary course.
- It has modules, lessons, labs, outcomes and source references.
- It is used throughout the app and tests.
- It is representative of the platform’s technical scope.
- Improving it will validate the architecture without requiring a new subject.

Alternative: a new “Electrical Measurements” course. However, the directive’s example should not override the existing validated content base. Electrical Fundamentals is the safer reference.

### 4.2 Reference course deliverables

1. Course overview with code, category, level, duration, prerequisites, equipment/software, outcomes, competencies, assessment methodology.
2. Complete syllabus with numbered modules, topics, subtopics, study time, dependencies, practical activities and assessments.
3. Structured modules using the new topic layer.
4. Fully developed lessons following the reusable lesson architecture.
5. Integrated source mapping at topic level.
6. At least one complete practical laboratory using the 8-step mobile workflow.
7. At least one module-level or course-level assessment.
8. Mobile-first course navigation.
9. Mobile-first lesson interface.
10. Progress tracking and resume.

### 4.3 Reference course implementation sequence

1. Define and validate the extended schema.
2. Add course code, category, equipment/software and assessment methodology to Electrical Fundamentals.
3. Build the syllabus object for Electrical Fundamentals.
4. Map existing modules and lessons to syllabus topics.
5. Add topic-level source references.
6. Refactor one representative module into the full lesson architecture.
7. Convert the lamp laboratory into the 8-step mobile workflow.
8. Add one module-level assessment.
9. Implement mobile navigation and bottom bar.
10. Run mobile UX, accessibility and content reviews.
11. Only then promote the architecture to a template.

### 4.4 What should not change in Stage 3

- Do not remove existing courses.
- Do not break existing tests.
- Do not replace the simulation engine.
- Do not replace IndexedDB storage.
- Do not remove content validation.
- Do not perform a platform-wide migration before reference-course validation.

---

## 5. Stage 4 — validation plan

### 5.1 Viewport matrix

Test at:

- 360px
- 390px
- 430px
- Tablet (768px)
- Desktop (1280px+)

### 5.2 Mobile UX checks

- No unintended horizontal overflow.
- Touch targets at least 44px, preferably 48px.
- Readable 16px body text on phones.
- Clear heading hierarchy.
- Responsive diagrams and equations.
- Usable laboratory interactions.
- Clear navigation and one obvious next action.
- Progress resume works after reload.

### 5.3 Academic checks

- Logical syllabus progression.
- Complete learning outcomes.
- No unexplained knowledge gaps.
- Technical accuracy.
- Source traceability.
- Correct formulas and examples.
- No fabricated references.

### 5.4 Practical checks

- Correct laboratory procedure.
- Working simulation.
- Valid measurements and calculations.
- Safety information present.
- Clear competency criteria.

---

## 6. Stage 5 — standardisation

After the reference course passes review:

1. Document the architecture as the Vector course template.
2. Update authoring specs and builder to emit the new schema fields.
3. Update content validation to require syllabus and topic coverage.
4. Create a mobile component checklist.
5. Train future course authoring against the template.

---

## 7. Stage 6 — scaling

Migrate remaining courses in controlled batches:

1. Add syllabus and topic mapping.
2. Normalise lesson architecture.
3. Convert at least one lab per course where educationally appropriate.
4. Add assessments where missing.
5. Preserve working functionality and tests.

Do not measure progress by number of courses or lessons. Measure by academic quality, technical correctness, practical competence, navigation quality and mobile learning experience.

---

## 8. Immediate next actions

1. Approve the extended schema direction.
2. Select Electrical Fundamentals as the reference course.
3. Build the syllabus object for Electrical Fundamentals.
4. Implement one mobile-first lesson in the full reusable structure.
5. Convert the lamp laboratory to the 8-step workflow.
6. Run the viewport and accessibility review.
7. Present results before scaling.

---

## 9. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Scope creep into full rewrite | Enforce reference-course-only Stage 3 |
| Breaking existing tests | Keep schema extensions backward-compatible |
| Mobile lab usability | Use step-based workflow and persist step state |
| Content quality regression | Reuse existing content validation and add syllabus checks |
| Accessibility gaps | Add touch-target and screen-reader review to Stage 4 |
| Overlong lessons on phones | Chunk into sequential mobile sections |

---

## 10. Conclusion

Vector already has the technical substrate to become a professional mobile-first technical education platform. The correct next step is not a rewrite, but a controlled reference-course implementation that validates the mobile-first academic architecture. Electrical Fundamentals should be that reference course. Once it passes academic, content, practical and mobile UX review, the architecture can become the standard for the rest of the platform.
