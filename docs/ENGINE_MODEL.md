# Vector Engine Model

**Status:** Phase 2 deliverable. Describes exactly what the Vector DC simulator
models and what it does not, so the product never implies it teaches things it
cannot simulate.

## 1. What Vector models

Vector is a **DC resistive circuit simulator** using Modified Nodal Analysis
(MNA) over a linear resistor network with independent voltage sources.

### Components
- **Battery**: ideal voltage source `V` in series with internal resistance
  `R_int` (default 0.05 Ω). Polarity can be reversed (`reversed: true`).
  Can be removed/opened.
- **Resistor**: linear resistor `R` (Ω). `R <= 0` is treated as an ideal short.
- **Fuse**: resistor `R` (default 0.1 Ω) when intact; open circuit when `blown`.
- **Switch**: ideal short when `closed === true`, open otherwise.
- **Lamp**: resistive load `R = V_nominal² / P_nominal` (default 12 V / 21 W);
  optional `resistance` override and `degraded` factor.
- **Wire**: ideal short (zero resistance, unions nodes).
- **Test points**: measurement access nodes (no electrical effect).

### Faults (applied to components)
- `open` — component becomes open circuit.
- `short` — component becomes ideal short.
- `degraded` — resistance multiplied by factor or set to a value.
- `reversed_polarity` — battery polarity flipped.
- `extra_resistance` — resistance increased by an amount.

### Measurements
- **DC voltage**: voltmeter modeled as 10 MΩ load between probe nodes;
  solve with sources enabled.
- **Resistance**: 1 V test source between probe nodes, sources disabled;
  `R = 1 / |I_test|`. Open circuit → overload (OL). Shorted (zero-resistance)
  path between probes → `0 Ω` (see `areProbesShorted`).
- **Continuity**: resistance measurement compared against a threshold
  (default 50 Ω); beep if `R <= threshold`.

### Safety
- Safety state machine: `energised` → `isolated` → `isolation_verified`.
- Resistance/continuity measurements require isolated + verified state
  (enforced by UI; controller reports `canMeasure*`).

### Solving behavior
- Ground-reachable components are solved via MNA. Components isolated from
  ground (floating) are treated as 0 V rather than making the whole matrix
  singular.
- Singular matrices (e.g., ideal voltage source shorted by zero-resistance
  path) return `{ ok: false, singular: true }` with no NaN.
- All returned voltages/currents are checked for finiteness; non-finite
  results are rejected.

## 2. What Vector does NOT model

Vector must never imply it teaches or simulates the following:

- **AC circuits** — no sinusoidal/phasor analysis, no impedance, no frequency response.
- **Inductive or capacitive transients** — no L/C elements, no time-domain transient analysis, no switching transients beyond instantaneous DC steady state.
- **Three-phase systems** — single-phase DC only.
- **Non-linear devices** — no diodes, transistors, thyristors, or semiconductor models.
- **Thermal effects** — no heating, temperature-dependent resistance, or derating.
- **Electromagnetic / magnetic** — no transformer, inductor, or field modeling.
- **Digital logic** — no logic gates or digital I/O.
- **Power electronics** — no converters, inverters, or PWM.
- **Mechanical / physical** — no motor torque, vibration, or wear.
- **Stochastic / probabilistic faults** — faults are deterministic definitions.
- **Real instrument behavior** — multimeter is idealized (10 MΩ input impedance in voltage mode only; no burden voltage, no AC coupling, no true-RMS).

## 3. Scope statement for product copy

Any learner-facing text, assessment, or certificate wording must describe
Vector as a **DC resistive fault-finding simulator**. It must not claim to
teach AC analysis, transient behavior, three-phase systems, or non-linear
electronics. Competency statements should be scoped to "DC circuits and safe
fault-finding on resistive networks."

## 4. Photovoltaic model (separate module: `engine/pv.ts`)
Vector also ships a **photovoltaic single-diode model**, which is a *different*
model from the DC resistive solver and is documented separately:

- Equation: `I = Iph - I0*(exp((V + I*Rs)/(n*Ns*Vt)) - 1) - (V + I*Rs)/Rsh`.
- `I0` and `Rs` are calibrated from the datasheet so the model reproduces Voc,
  Isc and Vmp at STC; `Rsh` is an explicit assumption.
- Temperature: `Iph(T)`, `Voc(T)` follow datasheet coefficients; `I0(T)` is
  derived so datasheet behaviour is preserved.
- Strings: series/parallel combination, per-module partial shading, optional
  bypass-diode behaviour.
- What it does NOT model: MPPT control loops, inverter AC-side behaviour and
  efficiency, battery dynamics, hot-spot and intra-string current sharing.
- All Vector PV module data is **illustrative**, not manufacturer data.

See `engine/pv.ts` and `docs/VIRTUAL_LAB_ARCHITECTURE.md` for equations,
assumptions, operating limits and validation tests.

## 5. Related
- `docs/ENGINE_FINDINGS.md` — known engine limitations/bugs.
- `docs/VIRTUAL_LAB_ARCHITECTURE.md` — simulation scope and transparency rules.
- `engine/solver.ts`, `engine/multimeter.ts`, `engine/safety.ts`,
  `engine/circuit.ts`, `engine/assessment.ts`, `engine/pv.ts`.