# 15. Series Circuits — Transformation Record

**Lesson:** `electrical-fundamentals-l3` — *Series Circuits: Current, Voltage Division and Design*
**Scope of this change:** the reference lesson was rebuilt from its 13-section document form into a ten-experience instructional journey, backed by a new reusable solver-driven interactive component. This document records what was changed and why, so the corrections are auditable rather than silent.

---

## 1. The structural change

**Before.** The lesson was a single flat document of 13 sections rendered in one scroll: context, equations, a worked example, a guided calculation, terminology, prose, a practical, misconceptions, a quiz, an open response, references, a summary and competency evidence. It rendered as a document reader because the document carried no `experiences` array, so the journey renderer fell back to one block per screen (or a plain document view).

**After.** The lesson now declares an `experiences` array — ten coherent instructional experiences — and renders through the existing journey renderer as a progression of purpose-scoped screens with framing, a learner task and exit criteria:

1. **Inside a single path** (concept) — an interactive series/parallel exploration, *before* any definition.
2. **Why the current is the same** (concept) — conservation of charge, not the stated rule.
3. **Why the voltage divides** (concept) — energy per unit charge, then the divider relationship.
4. **The mathematics of series** (derivation) — R_total and the divider, derived step by step.
5. **A divider under load** (simulation) — the loaded-divider departure, explored then calculated.
6. **Design the current-limiting resistor** (design-challenge) — the full LED selection.
7. **When the path breaks** (fault-finding) — the open-circuit consequence and its deliberate uses.
8. **Investigate with instruments** (laboratory) — prediction, measurement, and locating a break.
9. **Demonstrate your understanding** (assessment) — knowledge checks plus an independent challenge.
10. **Consolidate and evidence** (competency) — misconceptions, references, summary, competency evidence.

The change is to the *sequence* the learner moves through, not to the underlying content blocks, which remain the single source of truth.

---

## 2. The new reusable capability

A new `circuit` content block was added to `schemas/content.ts`, rendered and wired in `src/ui/circuitBlock.ts`, and registered in the Studio's `BLOCK_FIELD_SPECS`. It is a declarative, solver-backed interactive:

- A DC source feeding a series chain (upper + lower element), an optional load across the lower element, and an optional openable connection.
- Every readout — the two branch currents, the two voltage drops, the tap voltage, the power, and the voltage across an open — is recomputed from the Vector MNA solver for the learner's current values. Nothing is hardcoded.
- The schematic is drawn from the same topology the solver solves, and is labelled **SIMULATED**.

The single topology teaches all of: the single-current series path, voltage division, the loaded-divider departure, and the open-circuit signature. The block is reusable across any DC series lesson, not bespoke to this one.

**Why not extend the existing `simulation` block.** The existing `simulation` block's readouts were hardcoded to a single ohms-law model and could not represent a two-element divider, a load, or an open connection. A distinct `circuit` block keeps the two concepts clean.

---

## 3. Technical corrections (confirmed and recorded)

Each item below is a correction made in the rebuilt lesson. Illustrative values are not presented as measurements, and no reference, standard clause or manufacturer specification is fabricated.

### 3.1 The 50 % resistor derating claim was mis-stated
**Before:** "with a 50 % derating factor in a 40 °C ambient" — presented as if it were a datasheet requirement.
**Corrected:** at 40 °C a standard resistor needs no datasheet derating (rating derates above the rated ambient, commonly 70 °C). The 50 % factor is now stated as a *conservative design practice*, classified as an educational model, and the worked example explains why it is applied (reliability margin and reduced temperature rise), not that it is required.

### 3.2 Arithmetic error in the loaded-divider result
**Before:** the guided calculation claimed "V_out = 12 × 5000 / (15000 + 5000) = 3.75 V".
**Corrected:** that expression evaluates to 3.0 V. The example now distinguishes the ideal 14 kΩ upper resistor (3.16 V) from the nearest 15 kΩ standard value (3.0 V), and the `recompute` expression and the reference answer are made consistent with the ideal case. (The reference answer had previously disagreed with the recomputed value, which would have rejected a correct learner answer.)

### 3.3 The E24 preferred-value association is now explicit and sourced
The lesson now cites **IEC 60063** (Preferred number series for resistors and capacitors) as the source of the E24 series, marked title-verified with a note that the tables have not been checked against the current edition. It does not fabricate clause numbers.

### 3.4 The IEC 61730-1 (PV module safety) reference was removed
**Before:** IEC 61730-1 was cited as a general reference for series connection and voltage division.
**Finding:** IEC 61730-1 concerns PV module design qualification and is only tangential to a foundation series-circuits lesson. It was removed from the reference set. The PV string/bypass-diode point remains in the prose (Concept G) as an engineering consequence, without leaning on an irrelevant standard.

### 3.5 The applied (open-response) item was off-topic
**Before:** the open response asked about a ten-module photovoltaic string — a topic belonging to the Solar PV course.
**Corrected:** the independent challenge is now an on-topic series problem (three indicator LEDs in series through one resistor), combining voltage-drop summation, component selection, fault reasoning and a justified design change. It does not reveal the solution in its wording, and its criteria form the marking guide.

### 3.6 Competency identifiers were local, not canonical
**Before:** `competencyEvidence` used local ids `c1`, `c2`, `c6`.
**Corrected:** they now use the canonical framework identifiers **C1.1** and **C1.2**, consistent with the course's declared `vector.competencyIds`.

### 3.7 LED forward-voltage and absolute-maximum treatment
The worked example states the forward voltage is taken constant at 2.0 V (an educational model), and that the absolute maximum forward current must come from the manufacturer's datasheet. It shows how the selection changes if that limit is 20 mA (moving from 510 Ω to 560 Ω), and classifies the absolute-maximum figure as an engineering requirement rather than an illustrative value.

---

## 4. Authoring architecture

- The Studio's `BLOCK_FIELD_SPECS` now covers the `circuit` block, so it is editable field-by-field like every other block.
- `DOCUMENT_FIELD_SPECS` now exposes `experiences`, so a course designer can author the learning journey (mode, title, purpose, block ordering, framing, learner task, exit criteria) without writing frontend code.
- The Studio's coverage test (`tests/studio.test.ts`) was extended to include the new block type, and it verifies every field of the `circuit` schema is editable.

**Known limitation:** the Studio "Read" tab still previews the blocks flat rather than as the journey. The "Open in learner view" link (in the review panel) shows the true journey. Rendering the journey inside the Studio is a follow-up, not part of this change.

---

## 5. Verification

- `npm test` — 274 tests pass (was 264); new `tests/circuitBlock.test.ts` covers the solver math (unloaded divider, loaded divider, open circuit) and the journey structure.
- `npm run content:validate` — passes; the rebuilt lesson satisfies schema, referential, quality and hygiene gates.
- `npm run build` — production build succeeds.
- The rendered lesson was inspected in a browser: it opens as a ten-experience journey, the first experience is observation-first, and the circuit block was exercised live — the unloaded divider (12 V / 4 kΩ + 8 kΩ → 1 mA, 4 V / 8 V), the loaded divider (14 kΩ + 10 kΩ, 10 kΩ load → 3.16 V), and the open circuit (0 mA, full supply across the open) all matched the hand calculations.

---

## 6. What was not done

- The other lessons in the course remain documents; this lesson is the reference implementation of the new standard, per the directive.
- The lesson still carries `requiresReview: true` and status "unreviewed", because no subject-matter review has been performed. The verification notes record what a reviewer must confirm (LED datasheet limits, IEC 60063 tables).
- A dedicated series-circuit *laboratory scenario* (separate from the in-lesson circuit block) was not added; the practical experience links to the existing electronics laboratory, and the in-lesson circuit block provides the interactive measurement practice.
