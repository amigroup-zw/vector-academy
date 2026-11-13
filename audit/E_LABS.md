# E. Laboratory and Simulation Audit

## Laboratory inventory

1. **12 V DC Lamp — Open Fault** (`src/views/labLamp.ts`)
2. **PV Virtual Laboratory** (`src/views/labPv.ts`)
3. **Electronics Laboratory 001 — Ohm’s Law** (`src/views/labElectronics.ts`)

## Common laboratory strengths

- Real simulation engine rather than static demonstration.
- Measurement functions for voltage, resistance and continuity.
- Safety state machine with identify/isolate/verify sequence.
- Evidence logs and attempt records.
- Lab session save/resume for the lamp scenario.
- Assessment scoring for attempts.

## Laboratory-specific findings

### Lamp lab

- Implements a full fault-finding workflow with measurements, safety actions, component replacement and scoring.
- Uses the Vector circuit solver.
- Mobile usability is unverified; the layout uses rails and panels that may be dense on phones.

### PV lab

- Provides PV-specific simulation and measurement interactions.
- Mobile usability is unverified.
- Some values and controls may be difficult to use on small screens.

### Electronics lab

- Has a complete dark instrument-console UI.
- Uses an A–J workflow.
- Circuit canvas is fitted to content.
- Ground/solver issues were previously fixed and are covered by tests.
- Still a dense, desktop-oriented workspace.

## Simulation integrity

Evidence:

- `tests/circuit.test.ts`, `tests/solver.test.ts`, `tests/solver.property.test.ts` passed.
- `tests/electronicsLabCircuit.test.ts` passed.
- `tests/electronics_lab_verification.test.ts` passed.

Findings:

- The solver is a genuine DC resistive solver.
- Regression tests exist for circuit construction and solver behaviour.
- Simulation correctness is better tested than UI usability.
- Independent analytical verification of all lab scenarios was not performed in this audit.

## Mobile laboratory usability

Not verified on 360–430px devices. The labs rely on multi-panel layouts, small controls and dense information. They are likely to require significant mobile redesign.

## Conclusion

Laboratories are one of Vector’s strongest capabilities. They are technically real, not decorative. Their main weakness is mobile usability and consistent workflow structure.
