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
