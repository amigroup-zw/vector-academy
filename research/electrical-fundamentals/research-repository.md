# Electrical Fundamentals — Research Repository

Bibliography, source metadata, topic-to-source traceability, extracted principles,
equations, engineering assumptions, conflicting claims and outstanding questions.

---

## 1. Bibliography and source metadata

### A. VECTOR source library (held locally; SHA-256 verified)

| ID | Document | Subject | Pages | Role in course | Verification |
|---|---|---|---|---|---|
| DOC-1D8197A36CC3 | `Electronics_L1.pdf` | electronics | 33 | Circuit fundamentals: prefixes, notation, Coulomb's law, atomic structure, voltage, current, resistance, resistivity, temperature coefficient, resistor types, colour code, conductance, Ohm's law, power, energy. Based on Boylestad. | full-text-verified (machine extraction; equation images not extractable) |
| DOC-1F313557581E | `Electronics_L2.pdf` | electronics | 44 | Network theorems: series/parallel, Y–Δ, source conversion, KVL/KCL, VDR/CDR, branch-current, mesh, nodal, network theorems (Thévenin/Norton/superposition). Based on Boylestad. | full-text-verified (machine extraction; equation images not extractable) |
| DOC-169FE0480D71 | `Electronics Laboratory.pdf` | electronics | 22 | Laboratory guide (entry-test answers); informs the Ohm's-law verification laboratory. | title-verified |
| DOC-79D7B74C0C55 | `2 Passive electronic components-2.pdf` | Electronic Components and Sensors | 37 | Passive components (resistors etc.); supports the components lesson. | full-text-verified |
| DOC-12F5D4A7B9E6 | `05 - Non-linear elements .pdf` | electronics | 4 | Non-linear (non-ohmic) element laboratory; supports the ohmic-vs-non-ohmic treatment. | full-text-verified |
| DOC-VP001-CURRICULUM | `research/VECTOR_CURRICULUM_BLUEPRINT.md` | VECTOR Phase 1 | — | Curriculum architecture (levels, strands, tiers, boundaries). | full-text-verified |
| DOC-VP001-COMPETENCY | `research/VECTOR_COMPETENCY_FRAMEWORK.md` | VECTOR Phase 1 | — | Canonical competency ids and evidence levels. | full-text-verified |
| DOC-VP001-ASSESSMENT | `research/VECTOR_ASSESSMENT_FRAMEWORK.md` | VECTOR Phase 1 | — | Assessment methods and safety gate. | full-text-verified |
| DOC-VP001-SAFETY | `research/VECTOR_JURISDICTIONAL_SAFETY_MATRIX.md` | VECTOR Phase 1 | — | Jurisdictional safety principles. | full-text-verified |

### B. Established textbooks (title/edition/year verified by web search, 2026-11-13)

| Citation | Edition | Year | ISBN | Verification |
|---|---|---|---|---|
| Boylestad, R. L.; Olivari, B. A. *Introductory Circuit Analysis*. Pearson. | 14th | © 2023 | 978-0-13-759411-5 | title-verified (edition, year, ISBN, chapter list confirmed) |
| Floyd, T. L.; Buchla, D. M. *Principles of Electric Circuits: Conventional Current Version*. Pearson. | 10th | © 2021 | 978-0-13-487948-2 | title-verified (edition, year, ISBN, chapter list confirmed) |
| Hughes, E.; Hiley, J.; Brown, K.; Smith, I. M. *Hughes Electrical and Electronic Technology*. Pearson. | 12th | 2016 | 978-1-292-09304-8 | title-verified (edition, year, ISBN confirmed) |

These are cited for orientation and standard treatment. The course does **not** copy
textbook prose; it develops original explanations and examples, and cites the books where
a standard treatment supports a principle.

### C. Standards and technical references (scope only — no clause reproduction)

| Standard | Title / scope | Use in course |
|---|---|---|
| IEC 61010-1 | Safety requirements for electrical equipment for measurement, control and laboratory use | Informs "use a correctly rated meter" and instrument-safety statements (principle level). |
| IEC 60038 | IEC standard voltages | Informs the statement that low-voltage DC teaching uses extra-low voltage (e.g. 12 V) as an illustrative, not a regulated, value. |
| IEC 60364 (series) | Low-voltage electrical installations | Orientation for the jurisdiction note on safe working; no clause text reproduced. |
| IEC 60479-1 | Effects of current on the human body | Orientation for the safety principle that effects depend on current magnitude and path; no thresholds quoted as law. |
| NIST / IEC 60028 (IACS) | Annealed copper standard (resistivity 1.7241×10⁻⁸ Ω·m at 20 °C) | Supports the worked resistivity example (copper). |

### D. Manufacturer / instrumentation documentation

No manufacturer datasheet is quoted as a specification in this course. Any component
value used in an example is **illustrative data**, flagged as such, and the learner is
directed to the manufacturer datasheet for real design.

---

## 2. Topic-to-source traceability

| Topic | Primary source(s) | Supporting source(s) |
|---|---|---|
| Charge, current, voltage, resistance, Ohm's law, power, energy | DOC-1D8197A36CC3 (Electronics L1); Boylestad ch. 2–4 | Floyd ch. 1–4; Hughes ch. 1–3 |
| Resistivity, temperature coefficient, colour code | DOC-1D8197A36CC3; DOC-79D7B74C0C55 | Boylestad ch. 3; HyperPhysics resistivity table |
| Series/parallel, VDR/CDR, KVL/KCL, mesh, nodal, theorems | DOC-1F313557581E (Electronics L2) | Boylestad ch. 5–9; Floyd ch. 5–9; Hughes ch. 3–4 |
| Measurement, loading, continuity | DOC-169FE0480D71; DOC-12F5D4A7B9E6 | Floyd ch. 2 (instruments); Hughes ch. 42 |
| Safety, isolation | DOC-VP001-SAFETY; DOC-VP001-CURRICULUM | IEC 61010-1 / 60364 / 60479-1 orientation |

---

## 3. Extracted technical principles and equations (verified in `verification-records.md`)

| # | Principle / equation | Category |
|---|---|---|
| 1 | I = Q/t (current = charge flow rate) | ESTABLISHED PRINCIPLE |
| 2 | V = W/Q (potential difference = energy per unit charge) | ESTABLISHED PRINCIPLE |
| 3 | R = ρ·L/A (resistance of a uniform conductor) | ESTABLISHED PRINCIPLE |
| 4 | R(T) = R₀·(1 + α·ΔT) (linear temperature approximation) | ESTABLISHED PRINCIPLE (approximation) |
| 5 | V = I·R (Ohm's law, ohmic element, stated conditions) | ESTABLISHED PRINCIPLE (model) |
| 6 | G = 1/R (conductance) | ESTABLISHED PRINCIPLE |
| 7 | P = V·I = I²·R = V²/R | ESTABLISHED PRINCIPLE |
| 8 | E = P·t (constant power) | ESTABLISHED PRINCIPLE |
| 9 | R_series = ΣRᵢ; VDR Vₓ = V·Rₓ/R_total | ESTABLISHED PRINCIPLE |
| 10 | 1/R_parallel = Σ(1/Rᵢ); CDR Iₓ = I·R_total/Rₓ | ESTABLISHED PRINCIPLE |
| 11 | KCL: ΣI at a node = 0 (charge conservation) | ESTABLISHED PRINCIPLE |
| 12 | KVL: ΣV around a loop = 0 (energy conservation) | ESTABLISHED PRINCIPLE |
| 13 | V_T = E − I·r (terminal voltage, internal resistance) | ESTABLISHED PRINCIPLE (model) |
| 14 | Max power transfer: P_L max at R_L = R_TH | ESTABLISHED PRINCIPLE |
| 15 | Thévenin: V_TH (open-circuit), R_TH (sources de-activated) | ESTABLISHED PRINCIPLE |
| 16 | Norton: I_N = V_TH/R_TH, R_N = R_TH | ESTABLISHED PRINCIPLE |
| 17 | Superposition for linear networks | ESTABLISHED PRINCIPLE |

---

## 4. Engineering assumptions (recorded, not hidden)

- All circuits are **DC resistive** and treated in the **linear/ohmic** region unless a
  lesson explicitly introduces a non-ohmic example (lamp filament, diode).
- Sources are **ideal** (zero internal resistance) unless the lesson states internal
  resistance; the loading lesson (ef-l9) makes real-source behaviour explicit.
- Wires and meters are **ideal** unless meter loading is the subject.
- Resistivity examples assume **uniform conductors** at a stated temperature (20 °C);
  contact resistance is neglected and stated as such.
- Component values are **illustrative** (chosen for clean arithmetic) and are never
  presented as measured or as manufacturer specifications.
- The Vector MNA solver models **linear resistors and ideal voltage sources**; it cannot
  represent non-linear devices, AC, or transients. Every solver result is labelled SIMULATED.

## 5. Conflicting claims and their resolution

1. **Copper resistivity** — sources give 1.68×10⁻⁸ Ω·m (pure annealed) vs 1.7241×10⁻⁸ Ω·m
   (IACS commercial standard). Resolution: the course states the IACS value for "commercial
   copper" examples and notes the pure-metal value, so the learner sees the distinction
   rather than a single number. Both are correct for their respective materials.
2. **Conventional vs electron current** — the course uses **conventional current** (positive
   charge flow) for analysis and states explicitly that physical electrons move the other
   way. This matches the textbooks used (Floyd "Conventional Current Version") and avoids
   sign confusion in KCL/KVL.
3. **"Ohm's law is universal"** — the course teaches V = I·R as a **model** valid for ohmic
   elements under stated conditions, not a law of all matter; the lamp filament and the
   diode are used to show the boundary. This resolves the common misconception directly.
4. **Source de-activation in Thévenin** — voltage source → short, current source → open.
   The course states the rule and its reason (zero the source's independent effect while
   keeping its internal resistance) rather than presenting it as an unexplained recipe.

## 6. Standards and their actual scope (honesty record)

- The course quotes **no clause text, tables or limits** from any standard.
- IEC references are used for **orientation** (e.g. "a correctly rated meter, as required
  by instrument-safety standards such as IEC 61010-1") and are not a substitute for the
  standard itself.
- Safe-isolation content teaches **principles** and states plainly that the applicable
  duties, permits and lockout requirements are those of the learner's own jurisdiction and
  employer — see the course jurisdiction note.

## 7. Source limitations and unresolved questions

- The lecture slides (Electronics L1/L2) carry their equations mostly as images; machine
  extraction recovered the text but not the equation images. Every equation in the course
  was therefore re-derived independently (see `verification-records.md`) and cross-checked
  against the textbooks, rather than copied from the slides.
- The source library contains **no dedicated circuit-theory textbook**; the Boylestad-based
  slides are the principal in-library source, supported by the verified textbook citations.
- No lesson has been through a subject-matter review. `requiresReview` is set and every
  document carries `status: unreviewed`.
- Unresolved: which jurisdiction is the first-class safety profile (proposed UK + ZA); the
  exact physical-lab partner for E3 evidence; formal qualification mapping. These are
  programme-level questions, not course-authoring blockers.
