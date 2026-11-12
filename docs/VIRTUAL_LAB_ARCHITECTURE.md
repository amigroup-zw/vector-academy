# Vector — Virtual Laboratory Architecture

**Status:** Phase 4 deliverable.

## 1. Principle

Every simulation must have a **documented model, equations, assumptions, operating limits and validation tests**. Distinguish genuine model-based simulation from visual demonstration. Do not fabricate accuracy. Where a simulation is not technically justified or cannot be implemented reliably, provide a **transparent guided demonstration** instead.

## 2. Existing engine (Vector DC solver)

- Modified Nodal Analysis (MNA) for DC resistive networks.
- Components: battery, resistor, fuse, switch, lamp, wire, test point.
- Faults: open, short, degraded, reversed polarity, extra resistance.
- Measurements: DC voltage (10 MΩ load), resistance (1 V test source), continuity.
- Safety state machine.
- Assessment scoring.

**Scope limitation:** DC resistive only. No AC, transients, three-phase, non-linear devices. See `docs/ENGINE_MODEL.md`.

## 3. PV-relevant simulation capabilities

### Feasible with current engine (resistive model)
- PV string as voltage source(s) in series/parallel with load.
- Cable voltage drop.
- Protection (fuse/breaker) behaviour.
- Fault diagnosis on DC networks.

### Requires new models (not yet implemented)
- PV cell/module I-V curve (single-diode model: I = Iph - I0[exp((V+IRs)/nVt)-1] - (V+IRs)/Rsh).
- Irradiance and temperature effects on Iph, Voc, Isc.
- MPPT (maximum power point tracking) algorithm behaviour.
- Inverter input voltage window and efficiency.
- Battery charge/discharge (SOC, Peukert, internal resistance).
- Shading and mismatch (bypass diodes).

These require non-linear solvers and are **not** in the current engine. They must be implemented as documented models with validation tests, or provided as transparent guided demonstrations with clearly stated assumptions.

## 4. Simulation transparency requirements

For each simulation:
- **Model:** equations and component models.
- **Assumptions:** what is simplified/ignored.
- **Operating limits:** valid input ranges.
- **Validation:** hand-calculated or reference comparison tests.
- **Labelling:** "Simplified educational model" clearly stated in UI.

## 5. Degenerate handling

All simulations must fail gracefully (no NaN, no crash) for invalid inputs, consistent with the DC solver's approach (return `{ok: false}` or a clear error).

## 6. Virtual lab UI

- Parameter sliders/inputs with units.
- Real-time curve updates (I-V, P-V) where model supports.
- Measurement readouts.
- Evidence recording (measurements saved to attempt).
- Reset to defaults.
- "Model assumptions" panel always visible.