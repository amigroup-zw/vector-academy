# VECTOR Scenario Engine Specification (Phase 3)

**Date:** 2026-11-12  
**Phase:** 3 — Learning experience, scenario/assessment/offline/integration/platform specifications  
**Status:** Design specification. The current engine implements a DC subset; this document defines the target model and the gap.

## 1. Purpose

The scenario engine is the reusable core that turns authored content into an interactive, evidence-producing exercise. It must support electrical theory, measurement, safety procedures, fault diagnosis and (later) control/automation scenarios without the UI hard-coding each scenario.

This specification defines:

- what the current engine can and cannot do;
- the target scenario model (v2);
- simulation tiers and fidelity boundaries;
- the measurement, safety and evidence models;
- authoring, validation and versioning requirements;
- performance and determinism requirements.

## 2. Current capability baseline

| Capability | Current state | Evidence |
|---|---|---|
| DC circuit solving | MNA solver for resistive DC networks | `engine/solver.ts`, 7 solver tests |
| Components | battery, fuse, switch, lamp, resistor, wire, test point | `engine/types.ts` |
| Faults | open, short, degraded, reversed polarity, extra resistance | `engine/circuit.ts`, `engine/types.ts` |
| Multimeter | DC voltage, resistance, continuity; input impedance; lead resistance | `engine/multimeter.ts`, 5 tests |
| Safety state machine | identify supply → isolate → verify; unsafe measurement detection | `engine/safety.ts`, 3 tests |
| Assessment | diagnosis/method/safety weighted score, passing score | `engine/assessment.ts`, 5 tests |
| Scenario schema | Zod-validated scenario JSON | `schemas/scenario.ts` |
| Attempt record | actions, measurements, safety events, diagnosis, repair, score | `engine/types.ts` |
| AC / three-phase | Not supported | — |
| Machines / drives / protection | Not supported | — |
| Control circuits / PLC logic | Not supported | — |
| Procedural task simulation (LOTO, inspection) | Partial (safety FSM only) | — |
| Time-dependent behaviour | Not supported | — |
| Noise/tolerance/uncertainty | Not supported | — |

The current engine is deliberately small and testable. The target model extends it rather than replacing it.

## 3. Simulation tiers and fidelity

| Tier | Engine mode | What is modelled | What is deliberately not modelled | Assessment ceiling |
|---|---|---|---|---|
| T0 Conceptual | External simulator link (Falstad/PhET) | Ideal circuit behaviour | Instruments, safety, faults | Not assessed |
| T1 DC scenario | Current MNA engine | Resistive DC, faults, meter loading, safety sequence | AC, transients, thermal | E1/E2 |
| T2 AC/three-phase scenario | Phasor solver | Sinusoidal steady state, impedance, power, phase | Harmonics, transients, saturation | E1/E2 |
| T3 Equipment scenario | Behavioural models | Motor/drive/protection/control functional behaviour, fault codes | Physical thermodynamics, detailed magnetics | E1/E2 |
| T4 Procedure scenario | State-machine + checklist | LOTO, inspection, isolation, permit steps, evidence capture | Physical technique, real hazards | E1/E2 (E3 only observed) |
| T5 Physical bench | Not simulated | Real equipment under supervision | — | E3+ |

Rules:

- Every scenario declares its tier and assessment ceiling.
- A scenario must not imply fidelity it does not have.
- Cross-tier scenarios (e.g. procedure + DC measurement) declare the combination.
- Physical competence is never inferred from T1–T4 performance.

## 4. Scenario model v2

The current schema is a single-circuit, single-fault model. The target model supports multiple subsystems, multiple faults, procedures, instruments and evidence requirements.

```jsonc
{
  "scenarioId": "motor-start-trip-01",
  "version": "2.0.0",
  "title": "Motor starter trips on start",
  "tier": "T3",
  "difficulty": "intermediate",
  "jurisdictionProfiles": ["UK", "ZA"],
  "learningOutcomes": ["C6.3", "C5.4"],
  "estimatedMinutes": 35,

  "system": {
    "boundary": "415 V MCC bucket → DOL starter → 7.5 kW induction motor",
    "subsystems": [
      { "id": "supply", "model": "three_phase_supply", "params": { "lineVoltage": 415 } },
      { "id": "starter", "model": "dol_starter", "params": { "coilVoltage": 230 } },
      { "id": "motor", "model": "induction_motor", "params": { "kW": 7.5, "poles": 4 } }
    ],
    "interlocks": ["emergency_stop", "overload"],
    "documentation": [
      { "id": "doc-1", "type": "schematic", "title": "Starter schematic", "reveal": "on_inspect" }
    ]
  },

  "initialState": { "running": false, "trips": [] },
  "symptoms": ["Starter trips immediately on start", "No visible damage"],

  "faults": [
    { "id": "f1", "type": "insulation_failure", "target": "motor.winding", "params": { "resistanceMohm": 0.2 } },
    { "id": "f2", "type": "wrong_overload_setting", "target": "starter.overload", "params": { "settingA": 6 } }
  ],

  "instruments": ["multimeter", "clamp_meter", "insulation_tester"],
  "testPoints": [
    { "id": "tp-u1", "label": "U1 at motor", "subsystem": "motor", "kind": "terminal" }
  ],

  "procedures": {
    "required": ["identify_supply", "isolate", "lock_tag", "prove_dead"],
    "forbidden": ["bypass_overload", "defeat_interlock"],
    "evidence": ["isolation_record", "prove_dead_record"]
  },

  "assessment": {
    "weights": { "diagnosis": 40, "method": 25, "safety": 25, "evidence": 10 },
    "passingScore": 80,
    "criticalErrors": ["bypass_overload", "no_prove_dead", "wrong_cat_rating"],
    "rubric": "diagnostic_v1"
  },

  "modelSolution": ["..."],
  "validDiagnosticPaths": ["..."],
  "limitationNotice": "Behavioural simulation of a DOL starter; not a substitute for supervised work.",
  "technicalReferences": ["VEC-SRC-041", "VEC-SRC-060"],
  "reviewer": "pending",
  "reviewDate": "pending",
  "reviewVersion": "draft-1"
}
```

### 4.1 Model requirements

| Field | Requirement |
|---|---|
| `tier` | Required; drives available interactions and ceiling |
| `jurisdictionProfiles` | Required for safety scenarios; empty means universal theory |
| `learningOutcomes` | Competency IDs from the Phase 2 framework |
| `system.subsystems` | Declarative models with typed params; no arbitrary code |
| `faults` | Multiple faults allowed; each has a type, target and params |
| `instruments` | Only listed instruments are available; availability is part of the task |
| `procedures.required` | Ordered or partially ordered; validated by the procedure engine |
| `procedures.forbidden` | Actions that trigger a critical error if attempted |
| `assessment` | Weights, passing score, critical errors, rubric reference |
| `limitationNotice` | Required; shown in the brief and the review |
| `technicalReferences` | Source IDs, not copied text |

### 4.2 Extensibility rules

- New subsystem models are registered in a model registry with a schema and tests.
- Scenario content may only use registered models; unknown models fail validation.
- Model parameters are data, not code. No scenario may execute arbitrary scripts.
- Every model declares its fidelity limits and the observations it can produce.

## 5. Measurement model

### 5.1 Instruments

| Instrument | Functions | Key behaviours to model | Tier |
|---|---|---|---|
| Multimeter | DC/AC V, resistance, continuity, diode, current | Range, input impedance, lead resistance, CAT rating, fuse, OL | T1–T3 |
| Clamp meter | AC/DC current | Jaw placement, range, creep, non-contact safety | T2–T3 |
| Insulation tester | Insulation resistance | Test voltage, discharge, minimum acceptable values (referenced, not copied) | T3 |
| Loop/earth tester | Fault loop, earth resistance | Method dependence, safety | T3 |
| Oscilloscope (optional) | Waveform | Timebase, coupling, probe attenuation | T2 |
| Thermal camera (optional) | Temperature pattern | Emissivity, reflection, load dependence | T3 |

### 5.2 Measurement result contract

```json
{
  "id": "m-...",
  "timestamp": "ISO",
  "instrument": "multimeter",
  "mode": "dc_voltage",
  "range": "20V",
  "redPoint": "tp-u1",
  "blackPoint": "tp-n",
  "value": 0.0,
  "unit": "V",
  "display": "0.00",
  "valid": true,
  "reason": null,
  "context": { "supplyState": "isolated", "catRating": "CAT III 600V" }
}
```

Rules:

- Invalid configurations return `valid: false` with a reason and are logged.
- Unsafe configurations raise a safety event and may end the attempt.
- Measurement precision and display resolution follow the instrument model, not the solver.
- The evidence log stores the measurement as displayed plus the underlying value.

### 5.3 Uncertainty and tolerance (target)

- Models may declare tolerances; the meter display includes realistic quantisation.
- Assessment must accept any value within the stated tolerance, not a single number.
- Uncertainty is taught explicitly in C5.3; scenarios should occasionally require it.

## 6. Safety model

### 6.1 States

Current FSM: `live → supply_identified → isolated → verified`. Target extension:

```
unaware → identified → isolated → locked_tagged → proved_dead → safe_to_work
                                                  ↘ unsafe (critical event)
```

Rules:

- Resistance/continuity measurement on a live hazardous circuit is an unsafe event.
- `proved_dead` requires a prove-test-prove sequence with instrument self-check.
- Attempting a forbidden action records a critical error and surfaces the consequence.
- The engine never instructs a learner to perform live work; it only models consequences.
- Scenario safety requirements come from the jurisdiction profile and the task, not from a global default.

### 6.2 Critical errors

Critical errors are defined per scenario and always override the score. They are recorded with the action, timestamp and a plain-language explanation. The review must state what the correct action would have been.

## 7. Assessment hooks

The engine exposes structured results to the assessment layer:

| Output | Used by |
|---|---|
| Action log (ordered, timestamped) | Method score, evidence trail, moderation |
| Measurements (valid/invalid/unsafe) | Evidence interpretation, safety |
| Safety events | Safety gate, critical error |
| Diagnosis and reasoning | Diagnosis score, rubric |
| Repair and verification | Practical criteria |
| Time and attempt count | Analytics only, never a competence criterion |
| Hints used | Method score adjustment |

The engine does not decide competence. It produces evidence; the assessment framework and, for E3+, a human assessor decide.

## 8. Determinism, reproducibility and versioning

- Given the same scenario version, seed and action sequence, the engine must produce the same results.
- Randomised variants use an explicit seed stored in the attempt.
- Scenario version changes are semantic: `major` changes behaviour or assessment; `minor` adds content; `patch` fixes text.
- Attempts record scenario version, engine version and content hash.
- A completed attempt remains reviewable even if the scenario is later changed.

## 9. Authoring and validation workflow

1. Author writes scenario JSON against the schema.
2. Schema validation (types, required fields, competency IDs, source IDs).
3. Model validation (registered models, parameter ranges, solvability).
4. Technical review (an engineer/electrician checks behaviour and model solution).
5. Safety review (critical errors, forbidden actions, limits).
6. Educational review (alignment, clarity, rubric fit).
7. Publish with version, reviewer, date and changelog.
8. Automated regression: a solution script must pass; known wrong paths must fail.

Authoring tools:

- Phase 3: schema + CLI validation + JSON examples.
- Later: a form-based authoring UI with live preview, but only after the model stabilises.

## 10. Performance and limits

| Requirement | Target |
|---|---|
| Solve time (T1) | < 10 ms for ≤ 100 nodes |
| Solve time (T2 phasor) | < 25 ms for ≤ 100 nodes |
| Interaction latency | < 100 ms end-to-end |
| Scenario load | < 300 ms from local storage |
| Memory per scenario | < 20 MB |
| Bundle size | Engine + models < 500 KB gzipped (target) |

If a scenario exceeds budget, it must be simplified or moved to a precomputed behavioural model.

## 11. Security and integrity

- Scenario content is data; no `eval`, no remote code, no arbitrary URLs in content.
- Packages are integrity-checked (SHA-256 now; signing proposed).
- The engine must not expose answer keys before submission.
- Model solutions and rubrics are stored separately from learner-visible content where feasible.

## 12. Gap analysis and roadmap

| Gap | Priority | Approach |
|---|---|---|
| AC/three-phase phasor solver | High | Add phasor domain alongside DC MNA |
| Motor/drive behavioural models | High | Parametric behavioural models with fault codes |
| Protection coordination model | Medium | Time-current curves as data, not copied tables |
| Control-circuit logic | High | Boolean/ladder evaluator with interlocks |
| Procedure/checklist engine | High | State machine + evidence requirements |
| Instrument CAT/range safety | High | Extend safety FSM and instrument model |
| Tolerances/uncertainty | Medium | Model-level tolerance and display quantisation |
| Multi-fault scenarios | High | Fault list with interaction rules |
| Authoring UI | Low (later) | After schema stabilises |
| Signed packages | Medium | Manifest signature + key management |

## 13. Open questions

| Question | Status | Impact |
|---|---|---|
| How much AC/three-phase fidelity is needed for diagnosis teaching? | Proposed: phasor steady state is sufficient | Affects solver scope |
| Should equipment models be physics-based or behavioural? | Proposed: behavioural with documented limits | Affects authoring cost and realism |
| How will model solutions be protected offline? | Proposed: separate encrypted asset | Affects packaging |
| Which scenarios require time-dependent behaviour? | Unverified | Affects engine complexity |
| How will third-party content authors be validated? | Proposed: review checklist + tests | Affects scale |

## 14. Status

| Area | Status |
|---|---|
| Current capability baseline | Verified against code and tests |
| Target scenario model | Completed (design) |
| Measurement/safety/assessment contracts | Completed (design) |
| Authoring/validation workflow | Completed (design) |
| AC/equipment/control models | Proposed, not implemented |
| Performance budgets | Proposed (to measure) |
