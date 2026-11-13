# Electrical Fundamentals — Academic Scope and Curriculum

**Course:** Electrical Fundamentals (EF-101)
**Platform:** Vector (offline-first PWA, no server)
**Curriculum position:** Level 1 (Foundation), Strand S1 — Electrical science & mathematics
**Delivery tier:** Tier 1 — Vector Engine scenario (MNA solver, multimeter, safety state machine, fault injection)
**Status:** Design baseline for authoring. Awaiting subject-matter, safety and legal review.

---

## 1. Course purpose

Electrical Fundamentals is the entry course for the Vector programme. It establishes the
**physical meaning, the mathematics and the measurement practice** of direct-current
electrical circuits to a standard that lets a motivated beginner think and calculate like
a first-year engineering student, while developing the practical judgement to recognise
open, short and high-resistance conditions and to work safely.

It is **not** a qualification in electrical work. It evidences knowledge (E1) and simulated
performance (E2). Physical competence (E3+) requires supervised practice and is recorded
separately by an assessor — this course never claims otherwise.

## 2. Target learner

- A motivated adult learner with little or no prior electrical training.
- Someone progressing toward technical or engineering competence (technician, apprentice,
  engineering student, career changer).

## 3. Entry requirements and assumed knowledge

- Arithmetic, basic algebra (transposition of a formula such as `V = I·R`), and the use of
  scientific (powers-of-ten) notation.
- SI units and prefixes (k, M, m, µ, n) and the ability to convert between them.
- No prior electrical experience required.

The first module explicitly refreshes scientific notation and SI prefixes before they are
needed, so a learner whose mathematics is rusty can recover it in place.

## 4. Course-level learning outcomes

On completion the learner can:

1. Explain charge, current, voltage, resistance, conductance, power and energy physically,
   state their SI units, and apply Ohm's law and the power equations to resistive DC circuits.
2. Analyse series, parallel and series–parallel DC networks — equivalent resistance,
   voltage/current division, and the effect of real (non-ideal) source internal resistance.
3. State Kirchhoff's current and voltage laws and connect them to charge and energy
   conservation, and apply nodal and mesh analysis to multi-loop DC circuits.
4. Apply superposition, Thévenin's and Norton's theorems and source transformation to
   reduce a network for analysis.
5. Select and use a multimeter correctly for DC voltage, current, resistance and continuity,
   and explain meter loading and the difference between an ideal and a real instrument.
6. Explain the safe-isolation sequence (identify → isolate → verify) and state when
   resistance/continuity testing is valid, with an explicit jurisdiction note.
7. Recognise the measurement signatures of open, short and high-resistance faults, and
   diagnose a simple DC fault from evidence.
8. State assumptions, check units and plausibility, and justify engineering conclusions
   from calculations and measurements.

## 5. Subject boundaries

**In scope (this course):**

- DC circuit theory: charge, current, voltage, resistance/resistivity, conductance,
  Ohm's law, power/energy.
- Resistive network analysis: series, parallel, series–parallel, KVL/KCL, nodal, mesh,
  superposition, Thévenin, Norton, source transformation, maximum power transfer.
- Measurement practice: the multimeter (voltage/current/resistance/continuity), meter
  loading, safe isolation, fault signatures.

**Out of scope (deferred to later courses, listed for boundary clarity):**

- AC and sinusoids, reactance, impedance, phasors, resonance, power factor → later S1 course.
- Capacitors and inductors beyond the charging-transient/deferred note → Components course.
- Semiconductors, diodes, transistors, op-amps → `electronic-components`.
- Batteries, energy storage, DC power systems → `dc-power-systems`.
- Three-phase and polyphase systems → advanced S1.
- Electromagnetism and machines → Level 2.

The course does not introduce these prematurely, but it lays the foundations each depends on.

## 6. Detailed topic and subtopic coverage

### Module 1 — Electrical Quantities, Ohm's Law and Power
1.1 Charge and current — Coulomb, elementary charge, current as charge flow rate, conventional vs electron flow, the closed circuit.
1.2 Voltage and potential difference — energy per unit charge, EMF, potential, the volt.
1.3 Resistance and resistivity — R = ρL/A, temperature coefficient, conductor/insulator/semiconductor, resistor types, colour code, standard values.
1.4 Ohm's law and conductance — V = I·R, G = 1/R, ohmic vs non-ohmic, the V–I plot.
1.5 Power and energy — P = V·I = I²R = V²/R, E = P·t, heating, efficiency, component rating and derating.

### Module 2 — Series and Parallel Circuits
2.1 Series circuits — same current, R_total = ΣR, KVL statement, voltage divider rule.
2.2 Parallel circuits — same voltage, 1/R_total = Σ(1/R), KCL statement, current divider rule.
2.3 Series–parallel networks — stepwise reduction, equivalent resistance, applied dividers.
2.4 Real sources and loading — EMF vs terminal voltage, internal resistance, voltmeter loading, maximum power transfer.

### Module 3 — Kirchhoff's Laws and Analysis Methods
3.1 KCL — conservation of charge, node equations, sign convention.
3.2 KVL — conservation of energy, loop equations, sign convention.
3.3 Nodal analysis — reference node, node-voltage method.
3.4 Mesh analysis — mesh currents, mesh-current method.

### Module 4 — Network Theorems
4.1 Superposition — linearity, independent sources one at a time.
4.2 Thévenin's theorem — V_TH and R_TH, the equivalent source.
4.3 Norton's theorem and source transformation — I_N and R_N, Thévenin↔Norton equivalence.

### Module 5 — Measurement and Safe Working
5.1 Voltage and current measurement — meter connection (parallel/series), ideal vs real, loading, range/resolution.
5.2 Resistance and continuity — ohmmeter principle, de-energised testing, continuity threshold, open/short interpretation.
5.3 Safe isolation — identify/isolate/verify, prove-test-prove, jurisdiction note.

### Module 6 — Practical Competence and the Engineering Challenge
6.1 Laboratory — verify Ohm's law and the divider (simulated, plus optional supervised bench).
6.2 Laboratory — fault-find an open circuit (simulated fault injection).
6.3 Final engineering challenge — independent analysis, design and diagnosis.
6.4 Course assessment — integrated knowledge, calculation and diagnostic reasoning.

## 7. Prerequisite relationships

```
ef-l1 ─┬─▶ ef-l2 ─▶ ef-l3 ─▶ ef-l4 ─▶ ef-l5
       │                                │
       └────────────────────────────────▼
                                  ef-l6 ─▶ ef-l7 ─▶ ef-l8 ─▶ ef-l9
                                                        │
                                                        ▼
                                  ef-l10 ─▶ ef-l11 ─▶ ef-l12 ─▶ ef-l13
                                                        │
                                                        ▼
                                  ef-l14 ─▶ ef-l15 ─▶ ef-l16
                                                        │
                                                        ▼
                                  ef-l17 ─▶ ef-l18 ─▶ ef-l19
                                                        │
                                                        ▼
                                  ef-l20 ─▶ ef-l21 ─▶ ef-l22 ─▶ ef-l23
```

- Module 2 depends on Module 1 (Ohm's law and power are applied throughout).
- Module 3 (Kirchhoff) depends on series/parallel reduction (Module 2).
- Module 4 (theorems) depends on Kirchhoff's laws and nodal/mesh (Module 3).
- Module 5 (measurement) can run in parallel with Modules 2–4 but is sequenced after the
  core theory so the learner measures things they already understand; it is a hard
  prerequisite for the fault-finding laboratory.
- Module 6 requires Modules 1–5.

## 8. Expected mathematical competence

By the end of the course the learner must be able to:

- Transpose single-variable relationships (V = I·R, P = V²/R, R = ρL/A).
- Use scientific notation and SI prefixes correctly in calculations.
- Solve simultaneous linear equations in two unknowns (nodal/mesh) and recognise when
  three are needed.
- Perform dimensional checks (e.g. V²/W = Ω; A·Ω = V).
- Estimate order of magnitude and judge plausibility of a result.

These are taught in place; no separate mathematics course is required.

## 9. Practical and laboratory competence

- Identify components and read a simple schematic.
- Select the correct meter function and range for a task.
- Connect a voltmeter in parallel and an ammeter in series (conceptually; physically on a
  supervised bench).
- Measure DC voltage, resistance and continuity, and interpret the results.
- Perform the safe-isolation sequence before resistance/continuity testing.
- Recognise open, short and high-resistance signatures from measurements.
- Document measurements and justify a diagnostic conclusion.

Every practical outcome is labelled by delivery tier and evidence level. Simulation (Tier 1)
evidences simulated competence only.

## 10. Assessment and progression

- **Diagnostic:** a short prerequisite check in Module 1 (scientific notation, SI prefixes).
- **Formative:** knowledge checks, guided calculations, interactive simulations, open
  responses and scenario tasks inside every lesson.
- **Practical:** two scored laboratories (Ohm's-law verification; open-circuit fault-finding)
  that combine diagnosis, method and safety into a weighted score.
- **Summative:** a final engineering challenge (independent transfer) and a course
  assessment covering conceptual, calculation and diagnostic reasoning.

Progression rules: a learner may not be advanced to Module 3 without the Module 2 outcomes;
the fault-finding laboratory is gated by the safe-isolation lesson (ef-l19). Assessment
validity distinguishes a correct number from correct understanding — a correct answer
reached by an inappropriate method is not treated as competent.

## 11. Competencies addressed (canonical VECTOR ids)

C1.1, C1.2, C1.4, C1.5, C5.1, C5.2, C3.2, C6.1, C6.2, C6.8.

C5.2, C3.2 and C6.2/C6.8 are safety-critical: at Tier 1 the platform can record E1/E2
evidence only; E3+ verified competence requires an approved assessor.
