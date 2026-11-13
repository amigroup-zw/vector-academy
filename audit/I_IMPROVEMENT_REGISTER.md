# I. Improvement Register

| ID | Category | Description | Severity | User impact | Recommended solution | Effort |
|---|---|---|---|---|---|---|
| I-001 | Security | No authentication or authorisation; staff mode is a local flag | Critical | High | Add identity/role model or clearly scope as single-user prototype | High |
| I-002 | Security | Dependency vulnerabilities (2 critical, 2 high) | Critical | Medium | Upgrade vulnerable dependencies or justify/ignore with risk assessment | Medium |
| I-003 | Mobile UX | Desktop-first shell and navigation | P1 | High | Redesign primary navigation and layouts mobile-first | High |
| I-004 | Mobile UX | Touch targets below 44px in many controls | P1 | High | Set minimum 44px touch targets globally | Medium |
| I-005 | Mobile UX | No verified mobile lab usability | P1 | High | Test and redesign lab workflows on 360–430px | High |
| I-006 | Academic | Most courses lack syllabus object | P1 | High | Add syllabus and topic mapping to all courses | High |
| I-007 | Academic | Inconsistent lesson architecture | P2 | Medium | Enforce lesson template in authoring pipeline | Medium |
| I-008 | Academic | Uneven assessment coverage | P2 | Medium | Add module-level assessments aligned to outcomes | High |
| I-009 | Architecture | `src/main.ts` is oversized and mixes concerns | P2 | Medium | Split routing, views and state | High |
| I-010 | Performance | 1.8 MB JS bundle, no code splitting | P2 | Medium | Lazy-load routes and heavy views | Medium |
| I-011 | Accessibility | Touch targets, contrast and screen-reader behaviour unverified | P2 | High | Perform accessibility audit and fixes | Medium |
| I-012 | Offline | Offline journey not fully tested | P2 | Medium | Create offline test matrix | Medium |
| I-013 | Content | Topic-level source traceability partial | P2 | Medium | Add source refs to topics and lessons | Medium |
| I-014 | Product | Duplicate navigation routes in bottom nav | P3 | Low | Consolidate mobile navigation | Low |
| I-015 | Testing | E2E tests not executed | P3 | Medium | Run and maintain Playwright suite | Medium |
| I-016 | Documentation | No accessibility statement or help route | P3 | Low | Add help/glossary/accessibility pages | Low |
