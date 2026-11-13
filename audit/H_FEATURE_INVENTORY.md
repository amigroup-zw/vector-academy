# H. Feature Inventory

| Feature | Status | Evidence | Notes |
|---|---|---|---|
| Course catalog | Implemented and verified | `src/main.ts`, `src/data/program.ts` | 10 courses |
| Module/lesson navigation | Implemented and verified | `src/main.ts` | Hash router |
| Structured lessons | Implemented and verified | `content/lessons/`, `src/ui/lessonBlocks.ts` | 93 documents |
| Knowledge checks | Implemented and verified | `src/ui/lessonBlocks.ts` | Hints/misconceptions |
| Guided calculations | Implemented and verified | `src/ui/lessonBlocks.ts` | Recompute supported |
| Competency evidence | Implemented and verified | `src/storage.ts` | Knowledge/simulated channels |
| Lamp laboratory | Implemented and verified | `src/views/labLamp.ts` | Solver-backed |
| PV laboratory | Implemented and verified | `src/views/labPv.ts` | Solver-backed |
| Electronics laboratory | Implemented and verified | `src/views/labElectronics.ts` | A–J workflow |
| Lab session resume | Implemented but unverified end-to-end | `src/sessionPolicy.ts`, `src/storage.ts` | Sample lab only |
| Assessments | Partially implemented | `src/main.ts` | Coverage uneven |
| Instructor workspace | Partially implemented | `src/main.ts` | Local only |
| Content Studio | Implemented but unverified | `src/ui/studio.ts` | Authoring UI |
| Offline PWA | Partially implemented | `vite.config.ts` | Not fully tested |
| Mobile bottom navigation | Implemented but unverified | `index.html`, `src/styles/premium.css` | Recently added |
| Syllabus schema | Implemented but unverified | `schemas/course.ts` | Only one course uses it |
| Authentication | Missing | N/A | No accounts |
| Authorisation | Missing | N/A | Local role flag |
| Cloud sync | Missing | N/A | Single device |
| Accessibility statement | Missing | N/A | Not implemented |
| Help/glossary | Missing | N/A | Not implemented |
| E2E tests | Available but not executed | `playwright` config | No evidence of run |
| Performance testing | Missing | N/A | Not measured |
| Security testing | Missing | N/A | Not performed |
