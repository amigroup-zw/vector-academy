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
