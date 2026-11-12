# Airplane-mode / offline acceptance run — 2026-11-12

## Scope
Formal offline journey for the Vector VP-002 prototype, as defined in
`research/VECTOR_OFFLINE_ARCHITECTURE_SPEC.md` §6 (test matrix rows 1–10).
Build under test: `dist/` served on `http://localhost:4174/` (Vite preview),
built with `npm run build` (PWA, `generateSW`, 8 precache entries, 6 cached
at runtime).

## Environment
- OS: Windows (PowerShell)
- Node 24.18.0, npm 11.16.0
- Browser automation: OpenCode browser tool (tab `tab_43080df0-…`)
- "Offline" simulated by stopping the port-4174 preview server (processes
  `npx vite preview --port 4174 --strictPort` terminated). `navigator.onLine`
  remained `true` throughout, so this is a *server-unreachable* test, not true
  OS airplane mode. See Limitations.

## Steps and results

| # | Step | Result | Evidence |
|---|---|---|---|
| 1 | Open app shell | PASS — title "Vector Practice", nav (8 items) rendered | snapshot |
| 2 | Install bundled course package | PASS — "Package: electrical-fundamentals@1.0.0 · Installed … · Integrity: verified (SHA-256 match)" | DOM text |
| 3 | Service worker precache | PASS — controller active, scope `http://localhost:4174/`, 6 cached entries | `navigator.serviceWorker` + `caches.keys()` |
| 4 | Navigate to lab | PASS — "12 V DC Lamp — Fault-Finding Laboratory" rendered | DOM text |
| 5 | Safe isolation: identify / isolate / verify | PASS — state `isolation_verified`, TP1/TP2/TP3 all 0.000 V while isolated | DOM + action log |
| 6 | Continuity across blown fuse while isolated | PASS — `OL (open)` | meter display |
| 7 | Re-energise + live voltages | PASS — TP1 = 12.000 V, TP2 = 0.000 V, TP3 = 0.000 V | meter display |
| 8 | Submit diagnosis (fuse1, open) | PASS — Score `Diagnosis 50/50, Method 24/30, Safety 20/20, Total 94/100` | score panel |
| 9 | Safety events recorded | PASS — 3 events: `supply_identified`, `supply_isolated`, `isolation_verified` | `attempt.safetyEvents` |
| 10 | Export attempt | PASS — download `attempt-attempt-70mtcrn0.json`; attempt persisted (1 in `attempts` store); saved session deleted (0 in `sessions`) | IndexedDB counts |
| 11 | Session resume across navigation | PASS — notice "Resumed in-progress session saved …"; safety state, pills, score, notes, action log (13 lines) restored | DOM text |
| 12 | Reload while server is down | PASS — shell + lab rendered, SW controlled, 6 precache entries, no console errors, `app.innerHTML` 5999 chars | DOM + SW state |
| 13 | Attempt history viewable offline | PASS — `attempt-70mtcrn0 · lamp-12v-open-fuse v1.0.0 · completed · Score 94/100 (D50 M24 S20) · Safety events: 3` | DOM text |
| 14 | Live measurement while offline | PASS — isolated-supply measurement returns `0.000 V` with safety `isolation_verified` | meter display |

## Measurement evidence (single run)

- TP1 (supply side, isolated): 0.000 V
- TP2 (fuse downstream, isolated): 0.000 V
- TP3 (lamp side, isolated): 0.000 V
- Continuity fuse→TP2: OL (open)
- TP1 (live): 12.000 V
- TP2 (live): 0.000 V
- TP3 (live): 0.000 V
- Diagnosis: `fuse1` / `open`
- Score: 94/100 (D 50/50, M 24/30, S 20/20)
- Safety events: 3 (`supply_identified`, `supply_isolated`, `isolation_verified`)

## Floating-node fix evidence
Before the fix, measuring TP2/TP3 while the supply was isolated (n1 floating because the fuse was open) made the MNA matrix
singular and the multimeter returned `INVALID`. After anchoring only supernodes reachable from ground, those measurements
return a valid `0.000 V`. Regression test added:
`tests/multimeter.test.ts` → "isolated supply-side node does not invalidate safe-isolation voltage measurements".

## Limitations
- No true OS airplane mode was toggled; the test used an unreachable preview server. `navigator.onLine` stayed `true`,
  so code paths that branch on `navigator.onLine` were not exercised in the false state.
- Screenshots could not be captured (`browser.screenshot` requires a visible desktop tab). Evidence is DOM snapshots,
  console logs, network list, and IndexedDB contents instead.
- Only the single bundled scenario (`lamp-12v-open-fuse` v1.0.0) was exercised; other scenarios have no lab views yet.
- Package "download" is a local bundled install, not a remote fetch (by design).

## Test status at time of run
- `npm test`: 7 files, 33 tests, all passing
- `npx tsc --noEmit`: exit 0
- `npm run build`: exit 0 (PWA, 8 precache entries)
