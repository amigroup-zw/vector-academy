# 2. Technical Correction Report

**Scope:** `electrical-fundamentals-l1` (Circuit Fundamentals) and the linked scenario `lamp-12v-open-fuse`. Every equation, assumption, numerical result and technical explanation audited. Errors are documented, not silently corrected. Confirmed errors are distinguished from statements that are merely incomplete or dependent on missing circuit information.

---

## A. Confirmed errors (must be corrected)

### A1. Invalid fault-location rule (worked example, Step 5)

**Current text:** "measure the voltage across the switch. If the switch shows 12 V, the open is downstream of the switch; if it shows 0 V, the open is at or before the switch."

**Why it is wrong.** In the stated circuit (battery → fuse → switch → lamp → ground, switch closed) an ideal closed switch has ~0 V across it in *every* fault case where current is zero, because its two terminals are connected by a (near-)zero-resistance path. The voltage across a closed switch cannot be 12 V. The rule as written cannot be executed and, if attempted, will always read ~0 V, falsely implying the open is "at or before the switch".

**Correct approach.** Measure each node voltage relative to ground (TP0):
- Open fuse (upstream of switch): TP1 ≈ 12 V, TP2 ≈ 0 V, TP3 ≈ 0 V. Voltage across fuse ≈ 12 V.
- Open switch: TP1 ≈ 12 V, TP2 ≈ 12 V, TP3 ≈ 0 V (lamp pulls TP3 to ground through its resistance, no current). Voltage across switch ≈ 12 V.
- Open lamp (downstream): TP1 ≈ 12 V, TP2 ≈ 12 V, TP3 ≈ 12 V. Voltage across lamp ≈ 12 V.

The element whose terminal voltage equals the supply voltage while no current flows is the open element. This is the signature the simulator (TP0–TP3) already exposes.

**Consequence for learners.** Applying the stated rule to a real circuit yields a false diagnosis and trains a non-reproducible habit. This is the single most serious defect in the lesson.

**Fix.** Replace Step 5 with the node-voltage-to-ground method and a comparison table. Update the scenario's `validDiagnosticPaths` accordingly (already consistent).

### A2. Guided calculation uses inconsistent load data

**Current data:** supply 12 V; component "rated 0.25 W" and "requires 15 mA"; load voltage 3.6 V.

**Check:** load power at the stated operating point = 3.6 V × 0.015 A = 0.054 W, not 0.25 W. A component dissipating 0.25 W at 15 mA would need 16.7 V, impossible on a 12 V supply. The rating and the operating point cannot both be true.

**Consequence.** The learner cannot tell which number is the design target. The derating step (`0.126 / 0.5 = 0.252 W`) is internally consistent with the resistor, but the premise "component rated 0.25 W" is unsupported.

**Fix.** Choose one coherent set, e.g. keep 12 V / 15 mA / 3.6 V load and state the component operating power is 0.054 W with a 0.1 W rating, or keep a 0.25 W rating and recompute the load voltage/current. Do not leave both.

### A3. Notational conflict: energy and EMF share symbol E

**Current text:** Terminology lists `Energy: E (Wh)` and `EMF: E (V)`. Body uses `V = E/Q` (energy) and later `E` for EMF.

**Why it is wrong.** Same symbol, two dimensions. A learner writing equations cannot tell which E is meant.

**Fix.** Use `W` or `E_energy` for energy and `ℰ` (or `E_s`, "source EMF") for EMF, and state the convention explicitly.

### A4. Expected repaired voltage slightly inaccurate

**Current text:** "the lamp should read approximately 11.94 V with a current of about 1.75 A".

**Check:** R_lamp = 12²/21 = 6.857 Ω. Total resistance = 6.857 + 0.05 = 6.907 Ω. Current = 12/6.907 = 1.737 A. Lamp (terminal) voltage = 12 − 1.737×0.05 = 11.913 V.

**Fix.** State 11.91 V and 1.74 A, and show the calculation. (Minor, but precision is the standard being set.)

### A5. "Short circuit collapses the supply voltage" ignores internal resistance

**Current text (q3 explanation and b06):** "A short circuit would collapse the supply voltage and generate heat at the fault."

**Check.** With the lesson's own model (r = 0.05 Ω, fuse 0.1 Ω) a short across the lamp gives total resistance ≈ 0.15 Ω, current ≈ 80 A, terminal voltage ≈ 12 − 80×0.05 = 8 V. The terminal voltage falls substantially but does *not* collapse to zero; the fuse (or internal resistance) limits it. A true terminal short (across the battery) would approach 0 V, but that is not the lamp short the example discusses.

**Fix.** Qualify: "a short across the load causes a very large current and a large fall in terminal voltage; the exact value depends on the source internal resistance and any protection in series. With the 0.05 Ω internal resistance used here the terminal voltage falls to roughly 8 V for a lamp short."

---

## B. Incomplete statements (not errors, but must be strengthened)

### B1. "Ohm's law describes a linear, temperature-dependent relationship"
The phrasing conflates two ideas. Correct: Ohm's law states a linear *V–I* relationship at constant temperature and material state; resistance itself varies with temperature (for metals, approximately +0.4 %/°C for copper). State both separately.

### B2. "Voltage present across a device that is not working indicates an open circuit in that device's path"
Only sometimes true. If the device itself is open (e.g. broken filament), its terminal voltage equals the supply voltage and it does not work. If an upstream element is open, the device's terminal voltage is ~0 and it does not work. The statement must be conditioned on *which* element carries the supply voltage.

### B3. Safety statement about touch current at 12 V
"Even at 12 V the current available from a large battery can exceed the safe touch current" conflates DC touch thresholds (IEC 60479-1 gives ventricular-fibrillation thresholds in the tens of mA for DC, higher than for AC) with fire risk. The fire risk claim is valid; the touch-current claim needs the AC/DC distinction and a source. Also "use … the correct protective conductor" is not meaningful for a 12 V battery circuit. Reword to: fire risk from high available current; touch-hazard thresholds are AC/DC and body-path dependent; follow the course's isolation procedure regardless of voltage.

### B4. IEC 60068 cited for resistor derating
IEC 60068 is environmental testing. Resistor derating is governed by the manufacturer's datasheet and by IEC 60115 (fixed resistors). Replace or add the correct reference and mark the edition as to-be-confirmed.

### B5. "Power is the rate of energy conversion; energy is what the customer pays for"
True but the lesson never converts Wh to kWh or computes cost. Either add a short example or remove the claim from key points.

### B6. q1 distractor "0.57 A is conductance in siemens"
0.57 S (1/1.75? actually 1/1.75 = 0.57) — the distractor rationale is dimensionally garbled. Conductance would be 1/6.857 = 0.146 S. Rewrite the distractor or its misconception note.

---

## C. Statements dependent on missing information (not errors, flag as assumptions)

### C1. "12 V battery, internal resistance 0.05 Ω"
Real internal resistance varies by chemistry, state of charge and age. The value is an illustrative assumption; it is declared in `assumptions` but the worked example's conclusion ("11.94 V") is presented as expected without restating the assumption. Fix: prefix expected values with "with r = 0.05 Ω".

### C2. Lamp modelled as a fixed resistor
A real filament's resistance changes ~10× from cold to hot; inrush current is much higher than running current. The lesson says this in `limitations`, but the diagnostic signature assumes the lamp is either working or open. A degraded (high-resistance) filament is not modelled. Flag as a deliberate simplification and, in the practical, ask learners to predict what a degraded lamp would measure.

### C3. "Measurements taken with an instrument of sufficiently high input impedance"
The simulator's multimeter input impedance is 10 MΩ (stated in `labLamp.ts`: `METER_INPUT_IMPEDANCE_OHMS`). For a 12 V circuit this is effectively ideal, but the lesson should cite the actual 10 MΩ value and note that a 10 kΩ meter would load a high-impedance node. Currently the lesson does not mention the value.

### C4. Standard-value claim "560 Ω is an E24 value"
True, but the lesson does not state the tolerance implied (E24 = ±5 %). State it.

---

## D. Cross-check of the scenario (`lamp-12v-open-fuse.json`)

- Fault type `open` on `fuse1` with switch initially closed. Consistent with the lesson's "lamp shows 0 V" signature? With open fuse and switch closed and lamp intact: TP1 = 12 V, TP2 = 0 V, TP3 = 0 V, lamp voltage 0 V. Yes, consistent. Good.
- `expectedObservations` includes "No voltage on load side of fuse with switch closed" — consistent with corrected method.
- `modelSolution` uses voltage at battery, voltage on load side of fuse — consistent.
- `limitationNotice` correctly states the simulation is simplified. Good.
- `technicalReferences` says "Lamp modelled as fixed resistor R=V^2/P" — consistent with C2.
- Minor: scenario title "Open Fault" / "Open Fuse Fault" mismatch in labLamp heading ("Open Fault") vs scenario title ("Open Fuse Fault"). Cosmetic.

## E. Summary of required edits to the existing lesson (if it were retained)

1. Fix A1 (diagnostic rule) — critical.
2. Fix A2 (guided calc data) — critical.
3. Fix A3 (symbol E) — moderate.
4. Fix A4 (11.91 V) — minor.
5. Fix A5 (short circuit qualification) — moderate.
6. Strengthen B1–B6.
7. Make C1–C4 explicit assumptions in the practical and worked example.
8. Replace IEC 60068 reference.

**Decision:** Rather than patch the existing lesson, the programme will publish a redesigned series (doc 07) and retain this document as the correction record. The existing lesson remains in the repository as a historical artifact until the new series is approved.
