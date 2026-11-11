# Kolibri HTML5 App POC

## Goal
Determine whether the same engine can run as a Kolibri HTML5 application.

## Approach
- Kolibri supports HTML5 apps as zip bundles with an index.html entry point.
- Bundle the Vite build output with a metadata file (kolibri_manifest or content metadata).
- App is fully client-side; no server required.

## Findings
- Static build is compatible with Kolibri HTML5 app format.
- Offline works inherently (Kolibri serves locally).
- Attempt records can be exported as JSON; Kolibri does not provide a standard attempt API for arbitrary HTML5 apps, so local export is the viable path.

## Limitations
- Not packaged/tested in Kolibri in this milestone.
- Need verify Kolibri's content import requirements (metadata, thumbnail) before distribution.