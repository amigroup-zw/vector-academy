# 1. Critical Evaluation of the Existing Lesson

**Lesson examined:** `Circuit Fundamentals: Sources, Loads and Closed Paths` (`electrical-fundamentals-l1`, 45 min, 16 blocks)
**Status:** Unreviewed. Used here as the representative "current standard".

This evaluation does not assume a section is good because it exists. Each weakness is stated as: what is happening, why it is educationally inadequate, what a strong university course would do differently, and how Vector should implement the improvement.

---

## 1.1 Conceptual depth

**What is happening.** Voltage, current and resistance are each given one paragraph and a dimensional definition. Voltage is "energy per charge", current "charge per second", resistance "opposition to current". Ohm's law is then presented as `V = I × R` with the label "definition".

**Why it is inadequate.** A learner can repeat the definitions without possessing a mental model. Nothing connects charge to force, energy to work, or resistance to material geometry. There is no separation between the *concept* (potential difference exists because of separated charge) and the *formula* (Ohm's law is a constitutive relation for a class of materials). The lesson also conflates "voltage drives, current flows, resistance opposes" (a heuristic) with causation.

**What a strong course does.** First-year engineering courses (e.g. Hayt/Kemmerly/Durbin; Nilsson/Riedel) develop voltage from electrostatic potential energy, current from charge continuity, and resistance from the Drude/material model before stating Ohm's law. They distinguish *ideal sources* from *real sources* explicitly and state that Ohm's law is empirical and material-dependent.

**Vector implementation.** Split the single 45-minute lesson into a short conceptual lesson that builds charge → energy → potential difference → current → resistance, with one idea per screen and one diagram per concept. Reserve formulas for a later lesson where their origin is derived.

## 1.2 Explanation of physical principles

**What is happening.** The principle that "current flows only around a complete loop" is asserted. The open/short signatures are asserted. No mechanism (continuity equation, conservation of energy, conservation of charge) is named.

**Why it is inadequate.** Assertions without mechanism cannot be transferred to new situations. A learner who has only memorised "open = no current, full voltage across break" cannot reason about a partially degraded connection or a high-resistance fault.

**What a strong course does.** States Kirchhoff's current and voltage laws as conservation statements, derives the open/short signatures from them, and shows the limiting cases.

**Vector implementation.** Introduce KCL/KVL as conservation laws in a dedicated short section, then derive open and short signatures as consequences, not definitions.

## 1.3 Mathematical development and derivations

**What is happening.** `V = I R` and `P = V I` appear as blocks of type `equation` with `kind: definition`/`relationship`. No derivation, no origin, no dimensional analysis beyond a sentence.

**Why it is inadequate.** A formula that "just appears" trains pattern-matching, not reasoning. The three power forms `P = V I = I²R = V²/R` are given as equivalences without showing the substitution.

**What a strong course does.** Derives `P = V I` from mechanical power `dW/dt = (dW/dQ)(dQ/dt)`; derives the other forms by substituting Ohm's law; states validity conditions.

**Vector implementation.** Add a `derivation` step sequence (expandable) showing substitution and cancellation, with unit checks at each line.

## 1.4 Logical progression of ideas

**What is happening.** One lesson covers: context, terminology, physical meaning, two equations, closed paths, a fault-finding worked example, a guided calculation, a table, a practical, misconceptions, five questions, an open response, references, summary, competency evidence. That is at least four distinct learning objectives compressed into one document.

**Why it is inadequate.** Cognitive load is very high; the learner cannot tell which idea is central. The "next steps" pointer even admits the temperature dependence of resistance is "developed" later, i.e. this lesson front-loads a topic it does not develop.

**What a strong course does.** Sequences concepts so each lesson has one or two objectives and each builds on the previous.

**Vector implementation.** Split into a sequenced series (see doc 07). Each lesson ≤ 25 minutes, one primary objective, explicit prerequisite links.

## 1.5 Worked-example quality

**What is happening.** The lamp example computes `R = V²/P = 6.857 Ω`, `I = 1.75 A`, `P = 21 W`, then asserts the fault is an open circuit because supply reads 12 V and lamp reads 0 V. Step 5 proposes measuring "the voltage across the switch" to locate the fault, with a rule that does not follow from the circuit topology. Step 6 gives an expected repaired voltage of "approximately 11.94 V".

**Why it is inadequate.** See doc 02 for the technical detail. Pedagogically, the example skips the "state assumptions" and "check plausibility" stages, presents a single path with no comparison, and gives a discrimination rule that a learner cannot reproduce on a different circuit. The expected value is given to two decimals without showing the calculation.

**What a strong course does.** Uses a consistent problem-solving protocol (understand → knowns → unknowns → model → assumptions → principles → equations → calculation with units → dimensional check → plausibility check → interpretation → limitations) and includes at least one alternative or boundary case.

**Vector implementation.** Rebuild the example with the twelve-stage protocol and a comparison table of signatures for open fuse / open lamp / open switch / shorted lamp.

## 1.6 Engineering applications

**What is happening.** Applications are mentioned in prose ("choosing a cable", "judging a safety case") but no real component selection, no datasheet, no tolerance, no cost or availability, no verification step.

**Why it is inadequate.** Engineering judgement is the stated objective (`ef1-obj-5`) but the lesson never exercises it beyond a single multiple-choice derating question.

**What a strong course does.** Gives a design brief with constraints, requires a justified selection, and asks the learner to state what would make the selection wrong.

**Vector implementation.** Add a design task: select a resistor for a 12 V indicator with stated current, ambient temperature and derating; justify against a real datasheet excerpt.

## 1.7 Practical laboratory design

**What is happening.** The "practical activity" is five bullet steps with no measurements specified, no expected values table, no data recording sheet, no success criteria, no safety isolation sequence beyond a paragraph. The actual simulator (`labLamp.ts`) exists and is richer, but the lesson does not reference its node voltages or measurement sequence.

**Why it is inadequate.** A practical without expected values and acceptance criteria cannot be assessed and cannot diagnose learner error.

**What a strong course does.** Provides a lab sheet: objective, apparatus, method, expected observations, data table, analysis questions, safety, and a marking rubric.

**Vector implementation.** Write a full lab specification (doc 10) tied to the real simulator test points TP0–TP3 and the solver, with predicted values computed from the model.

## 1.8 Assessment quality

**What is happening.** Five multiple-choice questions plus one open response. Questions test recall and one-step calculation. Misconception feedback exists and is good. But no item tests interpretation of a measurement, no item requires a multi-step design decision, and the open response has no model answer or rubric beyond criteria.

**Why it is inadequate.** Assessment is aligned to objectives but not to depth. "Choose a resistor rating" (`ef1-obj-5`) is assessed by one MCQ.

**What a strong course does.** Uses a mix of conceptual, procedural, interpretive and design items with a transparent rubric and model answers.

**Vector implementation.** Assessment blueprint with item types, cognitive levels, marking guide and distractor rationale (doc 11).

## 1.9 Source credibility and traceability

**What is happening.** Three references, all `title-verified`, one of which (IEC 60068) is a poor match for resistor derating. No page/section, no verification date, no mapping from claim to source.

**Why it is inadequate.** "Title-verified" is not evidence that the claim was checked. A lecturer cannot audit.

**What a strong course does.** Maps each technical claim to a source with edition/year/page and an access status; flags unverified claims.

**Vector implementation.** Use the `provenance` and `references` blocks with `supports`, `pagesOrSections`, `verified` and `accessed` fields, and a `claimsRequiringVerification` list. Never upgrade a status without evidence.

## 1.10 Teaching methodology

**What is happening.** Fixed template: explanation → terminology → explanation → equation → equation → explanation → worked example → guided calc → table → practical → misconceptions → questions → open response → references → summary → competency. Every lesson in the course follows this shape.

**Why it is inadequate.** The template is content-agnostic. It does not adapt to whether the topic is conceptual, mathematical, experimental or design-oriented. It also forces a "practical" section into lessons where no lab exists.

**What a strong course does.** Selects instructional sequence from the nature of the concept (see doc 04).

**Vector implementation.** Replace the fixed template with a concept-driven architecture with optional, composable blocks and a declared instructional pattern per lesson.

## 1.11 Cognitive load and lesson duration

**What is happening.** 45 minutes estimated, 16 blocks, ~25 k of JSON. On a phone this is a long scroll.

**Why it is inadequate.** Sweller's cognitive load theory: extraneous load from navigation and formatting competes with germane load. A 45-minute monolithic page also defeats spaced practice.

**What a strong course does.** Chunks into 15–25 minute units with one idea per screen and explicit "pause and try" points.

**Vector implementation.** Split and add expandable derivations, collapsible sections, and a progress indicator. Keep each screen to one concept.

## 1.12 Technical accuracy

**What is happening.** See doc 02. Summary of the most serious: the lamp fault-finding discrimination rule is not valid for the stated circuit; the guided calculation uses inconsistent load data; the notational conflict between energy and EMF; the expected repaired voltage is slightly wrong; the "short circuit collapses supply voltage" statement ignores internal resistance.

**Why it is inadequate.** A learner who applies the stated rule to a real circuit will misdiagnose. That is worse than no lesson.

**Vector implementation.** Technical correction report (doc 02) with confirmed errors, incomplete statements, and dependent-on-missing-information items, each with consequence and fix.

---

## Summary verdict

The existing lesson is *structurally complete* (it has every block the template asks for) but *academically thin*: formulas appear without origin, the worked example contains an invalid diagnostic rule, the practical has no acceptance criteria, and one document carries four distinct objectives. The platform's engineering (solver, lab, assessment) is ahead of the content. The content must be rebuilt to use that engineering.
