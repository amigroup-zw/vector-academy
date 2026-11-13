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
