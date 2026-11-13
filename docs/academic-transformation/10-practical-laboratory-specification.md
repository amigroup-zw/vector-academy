# 10. Complete Practical Laboratory Specification

## 10.1 Title
12 V DC Lamp Circuit — Open-Fault Investigation (simulation)

## 10.2 Linked software
- Scenario id: `lamp-12v-open-fuse` (version 1.0.0)
- Simulator: `src/views/labLamp.ts` (Vector DC engine)
- Test points: TP0 (ground), TP1 (battery +), TP2 (fuse output/switch input), TP3 (switch output/lamp input)
- Components: BAT 12 V (r = 0.05 Ω), FUSE 5 A (0.1 Ω, blown/open), SW (closed), LAMP 12 V/21 W (modelled as R = 6.857 Ω)

## 10.3 Learning outcomes
- Use a multimeter safely to diagnose an open circuit.
- Predict and compare node voltages before measuring.
- Distinguish an open circuit from a short circuit by signature.
- Perform safe isolation before resistance/continuity testing.
- Record evidence and justify a diagnosis.

## 10.4 Safety
- Simulation only; no live work. The in-simulator isolation sequence (identify → isolate → verify) must be completed before any resistance or continuity measurement, enforced by the safety state machine.
- Real-world note: real electrical work requires appropriate procedures, equipment, training and supervision (see scenario `limitationNotice`).

## 10.5 Pre-lab prediction (required before measuring)
Predict and record, for the faulted circuit with the switch closed:
- TP1, TP2, TP3 (to ground), and the voltage across the fuse, the switch and the lamp.
- Whether the lamp is on.

Model answers (with r = 0.05 Ω, fuse open, switch closed, lamp intact):
- TP1 = 12.000 V, TP2 = 0.000 V, TP3 = 0.000 V.
- V_fuse = 12.000 V, V_switch = 0.000 V, V_lamp = 0.000 V.
- Lamp: OFF.

## 10.6 Procedure
1. Identify the supply (safety step 1).
2. Observe the symptom: lamp off, switch appears to operate.
3. Measure all node voltages to ground (TP1, TP2, TP3) with the switch closed. Record.
4. Compare with prediction. Reconcile any difference.
5. Hypothesise the fault location from the signature.
6. Isolate the supply (safety step 2) and verify absence of voltage (step 3).
7. Measure continuity across the fuse (expect open / OL).
8. Replace the fuse (repair) and re-energise.
9. Measure TP3 to ground and confirm the lamp is on. Expected: TP3 ≈ 11.91 V, lamp ON.
10. Submit diagnosis (component + fault type + notes) and review the score.

## 10.7 Data table (to be completed by learner)
| Measurement | Predicted (V) | Measured (V) | Within tolerance? |
|---|---|---|---|
| TP1 to ground | 12.000 | | |
| TP2 to ground | 0.000 | | |
| TP3 to ground | 0.000 | | |
| V_fuse | 12.000 | | |
| V_switch | 0.000 | | |
| V_lamp | 0.000 | | |
| TP3 to ground (repaired) | 11.913 | | |

Tolerance: ±0.05 V for voltage readings.

## 10.8 Edge-case investigation (extension)
With the repaired circuit, introduce (in a second run) an open switch and an open lamp and record the node-voltage signature for each, producing the comparison table from doc 02 (A1). This is the key transfer exercise.

## 10.9 Acceptance criteria (pass)
- All safety steps completed in order before any resistance/continuity measurement.
- At least three voltage measurements recorded with predicted values.
- Diagnosis identifies the fuse as open (or, in the extension, correctly identifies the injected fault).
- Post-repair verification measurement TP3 > 10 V.
- Written conclusion states the signature that distinguished open from short.

## 10.10 Assessment mapping
- Diagnosis (50 %): correct component and fault type.
- Method (30 %): measurements taken, evidence recorded, prediction made.
- Safety (20 %): isolation sequence followed.
- Passing score: 70 / 100 (from scenario).
