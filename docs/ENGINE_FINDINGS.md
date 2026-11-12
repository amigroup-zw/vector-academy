# Vector Engine Findings

**Status:** Phase 2 deliverable. Lists real engine limitations/bugs discovered
during verification. No silent fixes were made.

## F-001: Short-circuit (zero-resistance) resistance/continuity measurement — RESOLVED

- **Status:** Resolved in Phase 3 (engine change, documented).
- **Severity:** Low (no crash/NaN; previously returned `valid: false`).
- **Location:** `engine/multimeter.ts` → `measureResistance`, `measureContinuity`, `areProbesShorted`.
- **Symptom (before):** When the two probes landed on the same supernode (e.g., a
  closed switch or wire between them), `measureResistance` could not compute a
  value: the 1 V test source was stamped across a zero-potential-difference node
  pair, making the MNA matrix singular, so `solveCircuit` returned `null` and the
  multimeter reported `valid: false` instead of `0 Ω` / continuity beep.
- **Fix:** Added `areProbesShorted(circuit, redNode, blackNode)` mirroring the
  solver's ideal-short union pass (wires, closed switches, shorted components,
  zero/negative resistors). `measureResistance` now returns
  `{ valid: true, value: 0, overload: false }` when the probes are shorted;
  `measureContinuity` inherits this and beeps. Same-node probes still return
  `valid: false` (user error, unchanged behavior).
- **Tests:** `tests/multimeter.scenario.test.ts` — "TP2 to TP3 (closed switch)
  reads 0 Ω" and "...reads 0 Ω and beeps" now assert the desired behavior.
- **Constraint honored:** Scoring results and other engine behavior unchanged.