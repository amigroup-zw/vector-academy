# G. Security, Performance and Reliability Report

## Security

Findings:

- No authentication or user identity system.
- Role switching is a local client-side setting (`src/data/visibility.ts`), not a security boundary.
- Instructor and staff tools are hidden by UI flags, not access control.
- All data is local to the browser.
- No evidence of input sanitisation audit for all HTML rendering paths.
- Dependency audit reports 13 vulnerabilities: 2 critical, 2 high, 7 moderate, 2 low.

Severity: High for a multi-user or institutional deployment; lower for a single-learner local prototype.

## Performance

Evidence:

- `npm run build` produces a 1.8 MB JavaScript bundle.
- Vite warns about chunks larger than 500 kB.
- No code splitting or lazy loading.
- PWA precaches 13 entries.

Findings:

- Initial load may be slow on low-end mobile devices.
- No performance measurements were taken in this audit.
- Image optimisation and asset sizes were not deeply audited.

## Reliability

Strengths:

- Automated tests pass.
- Content validation passes.
- Build passes.

Weaknesses:

- No backend, so no server-side reliability or backup.
- IndexedDB data can be lost if browser storage is cleared.
- No documented recovery procedure.
- Offline transitions are not fully tested.

## Conclusion

Vector is acceptable as a local prototype but not as a secure, multi-user or institutionally deployed platform. Security and bundle size need attention before release.
