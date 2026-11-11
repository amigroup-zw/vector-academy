# Moodle SCORM 1.2 POC

## Goal
Determine whether the PWA engine can be packaged as SCORM 1.2.

## Approach
- Build the Vite app into static files.
- Wrap in a SCORM 1.2 package (imsmanifest.xml) with resource href index.html.
- SCORM API (window.parent.API) optional; app does not require LMS calls.
- Offline: SCORM package runs from LMS content frame; assets cached by LMS.

## Findings
- The engine is framework-independent and runs as static HTML/JS, so SCORM packaging is feasible.
- No backend required; attempt export via JSON download works in LMS frame, but LMS file system access may restrict downloads.
- SCORM 1.2 has limited data model; storing detailed attempt logs requires `cmi.suspend_data` (4096 char limit) or external export. Full attempt JSON likely exceeds limit.
- Recommendation: provide a "Export attempt JSON" download and optionally map summary score to `cmi.core.score.raw`.

## Limitations
- Not implemented/tested as actual SCORM package in this milestone.
- LMS security/CORS may affect service worker; PWA features not needed under LMS.