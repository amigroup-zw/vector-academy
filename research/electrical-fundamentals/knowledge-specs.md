# Electrical Fundamentals — Technical Knowledge Specifications

For each major topic: definitions, physical principle, conceptual explanation, mathematics,
derivation, assumptions, engineering implications, applications, misconceptions, failure
modes, safety, references. These are the authoring source of truth; lessons are written
from these specifications.

---

## K-1 Charge and current

**Definitions.** Charge Q is a fundamental property of matter, measured in coulomb (C).
Elementary charge e ≈ 1.602×10⁻¹⁹ C. Current I is the rate of charge flow through a
cross-section: I = dQ/dt, measured in ampere (A = C/s). Steady current: I = Q/t.

**Physical principle.** Charge is conserved. In a conductor, free electrons drift under an
electric field; the net ordered motion is the current. Conventional current is defined as
the flow of positive charge and points opposite to the physical electron drift — a
convention, not a claim about which particle moves.

**Mathematics.** I = Q/t; Q = I·t. Unit check: C/s = A.

**Assumptions.** Steady (DC) current for Q = I·t; a uniform cross-section; no leakage.

**Implications.** A closed conducting loop is required for sustained current: a break
(open circuit) stops the flow everywhere in that path.

**Misconceptions.** (a) "Current is consumed by the load." It is the same at all points of
a single series path. (b) "Electrons travel at near light speed." Individual electrons
drift slowly; the electrical effect propagates quickly.

**Failure modes.** Open circuit (no current); short circuit (unintended low-resistance path,
excess current).

**Safety.** Effects of current on the body depend on magnitude, path and duration
(orientation to IEC 60479-1; no thresholds quoted).

**References.** Boylestad ch. 2; Floyd ch. 2; DOC-1D8197A36CC3.

## K-2 Voltage and potential difference

**Definitions.** Voltage V is the potential difference between two points: the energy
transferred per unit charge, V = W/Q, measured in volt (V = J/C). EMF is the energy per
unit charge supplied by a source.

**Physical principle.** Voltage is a *difference* between two points, not a substance that
flows. A voltmeter measures across two points; a point "at 12 V" is shorthand for "12 V
above the reference".

**Mathematics.** V = W/Q; W = Q·V. Combining with I = Q/t gives P = V·I.

**Implications.** A source can show its EMF across an open circuit while delivering no
current and no power to a load — the signature used in fault-finding.

**Misconceptions.** "Voltage flows around the circuit." Current flows; voltage is a
potential difference.

**References.** Boylestad ch. 2; Floyd ch. 2; DOC-1D8197A36CC3.

## K-3 Resistance and resistivity

**Definitions.** Resistance R opposes current, measured in ohm (Ω = V/A). Resistivity ρ is
a material property; conductivity σ = 1/ρ.

**Mathematics.** R = ρ·L/A for a uniform conductor. Temperature approximation
R(T) = R₀(1 + α·ΔT), α the temperature coefficient.

**Derivation.** Resistance scales with length (more collisions in a longer path) and
inversely with area (a wider path carries more carriers in parallel). Metals have α > 0
(lattice vibration increases with temperature); some semiconductors have α < 0.

**Illustrative data.** Copper (IACS): ρ ≈ 1.724×10⁻⁸ Ω·m at 20 °C; α ≈ 0.00393 /°C.

**Applications.** Resistor types (fixed, variable), colour code, standard E-series values,
power rating and derating.

**Misconceptions.** "A resistor's value changes with the voltage across it." For an ohmic
resistor R is constant; the *current* changes with voltage.

**References.** Boylestad ch. 3; Floyd ch. 2–3; DOC-1D8197A36CC3; DOC-79D7B74C0C55.

## K-4 Ohm's law and conductance

**Mathematics.** V = I·R; G = 1/R (siemens, S).

**Physical meaning.** For an ohmic element under stated conditions, the potential
difference across it is proportional to the current through it; R is the constant of
proportionality and the slope of the V–I line. Conductance is the reciprocal ease of flow.

**Derivation.** Defined from R = V/I and rearranged. Power forms follow by substitution
(see K-5).

**Assumptions.** Ohmic (linear) region; constant temperature/material state; DC or RMS.

**Boundary.** Non-ohmic elements (lamp filament — resistance rises with temperature;
diode — non-linear V–I) do not obey a single R. The V–I plot reveals the difference.

**Misconceptions.** "Ohm's law always applies." It is a model with a stated domain.

**References.** Boylestad ch. 4; Floyd ch. 3; DOC-1D8197A36CC3; DOC-12F5D4A7B9E6.

## K-5 Power and energy

**Mathematics.** P = V·I; P = I²R; P = V²/R; E = P·t (constant power), W = J/s.

**Derivation.** Power = energy/time; V = W/Q and I = Q/t give P = V·I. Substituting
V = I·R and I = V/R gives the two resistive forms.

**Implications.** I²R is the heating in a resistive element; a doubling of current
quadruples the heating. A component's power *rating* is a capacity, not a consumption —
dissipation is set by the circuit.

**Derating.** Rated power ≥ dissipated/derating-factor, chosen above the next standard value.

**Applications.** Heating elements, lamp ratings, resistor selection, supply sizing.

**Misconceptions.** "A higher-rated resistor dissipates more power." The circuit sets
dissipation; the rating only sets safe capacity.

**References.** Boylestad ch. 4; Floyd ch. 4; DOC-1D8197A36CC3.

## K-6 Series circuits and the voltage divider

**Mathematics.** R_total = R₁ + R₂ + …; same I through all; VDR Vₓ = V·Rₓ/R_total;
KVL ΣV = 0.

**Physical principle.** A single path forces one current; energy is conserved so the sum of
drops equals the applied voltage; the drop across each resistor is proportional to its share
of the total resistance.

**Implications.** An open anywhere in series stops all current; the open element shows the
full source voltage (if measured appropriately) while the others drop ~0 V — the core
fault-locating method.

**Misconceptions.** "Adding a resistor in series increases the total resistance but the
current stays the same." Adding series resistance *reduces* the current.

**References.** Boylestad ch. 5; Floyd ch. 5; DOC-1F313557581E.

## K-7 Parallel circuits and the current divider

**Mathematics.** 1/R_total = Σ(1/Rᵢ) (two resistors: R_total = R₁R₂/(R₁+R₂)); same V across
branches; CDR Iₓ = I·R_total/Rₓ; KCL ΣI = 0.

**Physical principle.** Branches share a common voltage; charge is conserved so the source
current splits among branches inversely to their resistance; the smallest resistance draws
the largest current.

**Implications.** A short across a parallel branch collapses the voltage and draws large
current (protection operates); a parallel open only removes that branch.

**Misconceptions.** "Parallel always lowers resistance below the smallest branch." True, and
useful for plausibility checking.

**References.** Boylestad ch. 6; Floyd ch. 6; DOC-1F313557581E.

## K-8 Series–parallel reduction

**Method.** Identify pure-series and pure-parallel sub-networks; reduce inward from the
furthest terminals; preserve the two terminals of interest; re-expand to recover individual
quantities.

**Implications.** Equivalent resistance is the single resistance that draws the same current
from the source; it is a terminal property, not a physical component.

**References.** Boylestad ch. 7; Floyd ch. 7.

## K-9 Real sources and loading

**Mathematics.** V_T = E − I·r (terminal voltage); voltmeter loading error from a finite
meter resistance in parallel with the measured point; maximum power transfer when R_L = r
(resistive, fixed source).

**Physical principle.** A real source has internal resistance; current drawn through it
sags the terminal voltage. A real meter draws a little current and alters the circuit.

**Implications.** "12 V" is the EMF, not the loaded terminal voltage. High-impedance
voltmeters (10 MΩ) minimise loading.

**References.** Boylestad ch. 5 (internal resistance); Floyd ch. 5; Hughes ch. 3.

## K-10 Kirchhoff's laws

**KCL.** ΣI = 0 at a node — charge conservation: what enters a node must leave it.
**KVL.** ΣV = 0 around a loop — energy conservation: the algebraic sum of rises and drops
around a closed loop is zero.

**Sign convention.** Choose current directions and loop directions; a voltage rise (from −
to + through a source) is positive, a drop (across a resistor in the current direction) is
negative. Consistency, not the arbitrary choice, is what makes the result correct.

**Implications.** These two laws are the foundation of all network analysis; the divider
rules and the reduction rules are special cases.

**References.** Boylestad ch. 5–8; Floyd ch. 5–9; DOC-1F313557581E.

## K-11 Nodal and mesh analysis

**Nodal.** Choose a reference node (0 V); write KCL at each of the N−1 other nodes; solve
the simultaneous equations for node voltages; derive branch quantities.

**Mesh.** Assign a mesh current to each independent loop; write KVL around each mesh; solve
for mesh currents; derive branch currents by superposition of mesh currents.

**Implications.** These are systematic general methods; a solver (the Vector MNA engine)
does exactly this. Choose nodal when voltage sources/supernodes dominate, mesh when current
sources/planar loops dominate.

**References.** Boylestad ch. 8; Floyd ch. 9; DOC-1F313557581E.

## K-12 Superposition

**Method.** In a linear network, the response to several independent sources is the sum of
the responses to each source acting alone (other sources de-activated: voltage → short,
current → open).

**Implications.** Valid only for linear networks (resistors + independent sources here).
Useful when sources are few and the network is simple.

**References.** Boylestad ch. 9; Floyd ch. 8.

## K-13 Thévenin and Norton

**Thévenin.** Any linear two-terminal network is equivalent to a single voltage source
V_TH (the open-circuit voltage) in series with R_TH (the resistance seen from the terminals
with independent sources de-activated).

**Norton.** The dual: a current source I_N (the short-circuit current) in parallel with
R_N = R_TH. Source transformation: a Thévenin V_TH + R_TH converts to Norton I_N = V_TH/R_TH
+ R_N = R_TH, and vice versa.

**Implications.** Reduce a complex network to two elements to answer "what happens if I
attach this load". Maximum power transfer occurs at R_L = R_TH.

**References.** Boylestad ch. 9; Floyd ch. 8; DOC-1F313557581E.

## K-14 Measurement and instrumentation

**Voltmeter.** Connected in parallel; ideal (infinite input resistance) vs real (finite,
e.g. 10 MΩ); loading reduces the measured voltage slightly.

**Ammeter.** Connected in series; ideal (zero resistance) vs real; inserting an ammeter adds
resistance.

**Ohmmeter/continuity.** The meter injects a known test source and measures the resulting
current to infer resistance; valid only on a de-energised, isolated circuit. Continuity is a
threshold test (low resistance → beep) used to find open/short.

**Misconceptions.** "Resistance can be measured in a live circuit." No — the meter's test
source conflicts with the circuit's own source, and it is unsafe.

**References.** Floyd ch. 2; Hughes ch. 42; DOC-169FE0480D71; DOC-12F5D4A7B9E6.

## K-15 Safe isolation

**Sequence.** Identify the supply → isolate → lock/tag where required → verify absence of
voltage with a prove-test-prove method → then (and only then) resistance/continuity work.

**Principle.** Switching off is not proof of dead. Verification with a correctly rated
instrument is what makes the state safe to claim.

**Jurisdiction.** The exact duties, permits and lockout requirements are local; the course
teaches principles and points the learner to their jurisdiction's requirements.

**References.** DOC-VP001-SAFETY; DOC-VP001-CURRICULUM; IEC 61010-1 / 60364 orientation.
