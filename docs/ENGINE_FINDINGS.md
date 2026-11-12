# Vector Engine Findings

**Status:** Phase 2 deliverable. Lists real engine limitations/bugs discovered
during verification. No silent fixes were made.

## F-001: Short-circuit (zero-resistance) resistance/continuity measurement unresolved

- **Severity:** Low (no crash/NaN; measurement returns `valid: false`).
- **Location:** `engine/multimeter.ts` → `measureResistance` (and `measureContinuity`).
- **Symptom:** When the two probes land on the same supernode (e.g., a closed
  switch or wire between them), `measureResistance` cannot compute a value:
  the 1 V test source is stamped across a zero-potential-difference node pair,
  making the MNA matrix singular, so `solveCircuit` returns `null` and the
  multimeter reports `valid: false` with reason "Solver failed" instead of
  `0 Ω` / continuity beep.
- **Impact:** Continuity across a closed switch or short will not beep; resistance
  across a short shows an error rather than ~0 Ω. Learner-facing measurements
  on low-resistance paths may be misleading, though no NaN or crash occurs.
- **Root cause:** Test-source method is singular for zero-resistance paths; no
  special-casing of equal-supernode probe pairs.
- **Proposed fix (not implemented):** In `measureResistance`, detect when
  `redNode` and `blackNode` resolve to the same supernode (or when a direct
  zero-resistance path exists) and return `{ valid: true, value: 0, overload: false }`
  (continuity beeps). Requires exposing supernode equality or a pre-check.
- **Test reference:** `tests/multimeter.scenario.test.ts` —
  "TP2 to TP3 (closed switch) cannot be resolved by test-source method" asserts
  the current (graceful) behavior. A skipped test asserting the desired `0 Ω`/
  beep behavior may be added when implementing the fix.
- **Constraint honored:** No engine code was changed in Phase 2.