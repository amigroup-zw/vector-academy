# 3. Research into Exceptional Technical Teaching

Synthesis of established engineering-education and instructional-design literature. No copyrighted material is reproduced; sources are cited at title/author level and should be verified in full before any claim is upgraded to "verified".

## 3.1 University engineering course structures

Strong first-year electrical courses (e.g. MIT 6.002, Imperial EIE, TU Delft EE1, ETHZ circuits) share a structure that the current Vector lesson does not:

- **Concept before notation.** Charge and energy are developed before `V = IR`.
- **Laws as conservation.** KCL/KVL are introduced as charge/energy conservation, then Ohm's law is added as a material relation.
- **Explicit idealisations.** "Ideal wire", "ideal source", "lumped element" are named as models with stated validity ranges, not left implicit.
- **Parallel tracks.** Theory, laboratory and problem classes run in parallel and reference each other by name.
- **Assessment aligned to Bloom levels.** Recall items are a minority; analysis/design items dominate the grade.

Vector implication: declare the idealisations as an `integrity.educationalModels` list (already supported by schema) and make the lab and the theory lesson reference the same scenario by id.

## 3.2 First-principles teaching

First-principles instruction (Mayer; Sweller) reduces extraneous load by deriving each result from a small set of primitives. For circuits the primitives are: charge, electrostatic potential, conservation of charge, conservation of energy, and the constitutive relation of the material. Everything else (Ohm's law, power formulas, open/short signatures) is derived. Vector should add a `derivation` kind of equation block sequence and make "where does this come from?" a standard affordance.

## 3.3 Problem-based and inquiry-based learning

- **Problem-based learning (PBL)** (Barrows; Savery) presents an ill-structured problem first, then supplies just-in-time instruction. Effective for transfer but high cognitive load for novices.
- **Inquiry-based learning** (Pedaste et al.) structures investigation as orientation → conceptualisation → investigation → conclusion → discussion.
- **Productive failure** (Kapur) shows that attempting a problem before instruction can improve conceptual understanding when followed by careful consolidation.

Vector implication: the lab-first "symptom → measure → hypothesise → test" flow already in `labLamp.ts` is an inquiry cycle. Formalise it as the practical pattern for fault-finding topics, but keep direct instruction first for novices (worked example before open investigation).

## 3.4 Worked-example research

- **Worked examples** reduce cognitive load for novices (Sweller & Cooper).
- **Fading** (Renkl; Atkinson et al.): example → example with blanks → problem with hints → independent problem.
- **Self-explanation** (Chi et al.): prompting the learner to explain each step improves transfer.

Vector implication: implement a `workedExample` block with optional `faded` variants and a `selfExplanationPrompt`. The schema already has `workedExample`; extend it with `stages` (full → faded → independent) rather than one fixed example.

## 3.5 Cognitive load and instructional sequencing

- **Intrinsic load** is fixed by the material; **extraneous load** is under the designer's control; **germane load** is the learning itself (Sweller).
- **Segmenting** (Mayer): break lessons into learner-paced segments.
- **Pre-training** (Mayer): teach component names/functions before the procedure.
- **Modality** and **redundancy** principles: do not read aloud what is on screen; do not add decorative text.

Vector implication: one concept per screen; pre-training block before the worked example; no redundant headings; expandable derivations so the main path stays short.

## 3.6 Laboratory-based teaching

- **Kolb's experiential cycle**: concrete experience → reflective observation → abstract conceptualisation → active experimentation.
- **Lab as inquiry**, not recipe (Hofstein & Lunetta): predict → observe → explain.
- **Safety as a competency**, not a disclaimer: safe isolation is a procedure that must be practised and assessed.

Vector implication: the practical block should require a prediction before measurement ("predict the voltage at TP2, then measure") and a post-lab explanation. The simulator already supports this; the lesson must demand it.

## 3.7 Formative assessment

- **Hattie & Timperley (2007):** feedback is most effective when it answers "where am I going / how am I going / what next".
- **Distractor analysis:** each wrong option should map to a named misconception (already in schema via `misconceptions`).
- **Confidence-based marking** and **two-tier items** (Treagust) separate knowing from reasoning.

Vector implication: keep `hints` (progressive) and `misconceptions` (per distractor); add a `confidence` field to question responses and a second tier asking *why*.

## 3.8 Misconception diagnosis

Common circuit misconceptions (Shipstone; Dupin & Johsua; McDermott):
- Current is "used up" by components.
- Voltage is a property of a component, not a difference.
- A battery "contains" current.
- Open and short circuits are confused with "no voltage" vs "no current".
- Series/parallel rules are applied by rote to non-series/parallel networks.

Vector implication: the `misconceptions` block is the right vehicle; each misconception should be tied to a specific distractor index, and the practical should be designed to make the misconception produce a visibly wrong prediction.

## 3.9 Engineering design education

- **Backward design** (Wiggins & McTighe): outcomes → evidence → learning activities.
- **CDIO** (Conceive–Design–Implement–Operate): engineering education should include the full lifecycle.
- **Trade-off and constraint** are the substance of engineering, not afterthoughts.

Vector implication: design tasks must state constraints, require a justified selection, and ask "what would make this selection wrong?". The resistor-sizing guided calculation should be reframed as a design decision with a tolerance and ambient-temperature constraint.

## 3.10 Simulation-assisted learning

- Simulations are effective when they **support** (not replace) mental models and when learners are guided to make predictions (Finkelstein et al.; Podolefsky et al.).
- **Just-in-time** information and **paired contrasting cases** improve transfer.
- Simulations must be **validated** against the same model the lesson teaches.

Vector implication: the lamp simulator already solves the circuit; the lesson must require prediction before revealing the solver's value, and the simulator's model (lamp as fixed resistor) must be stated as an assumption in the lesson.

## 3.11 Competency-based practical assessment

- **Miller's pyramid:** knows → knows how → shows how → does.
- **Dreyfus** stages of skill acquisition.
- **Evidence records** must be tamper-evident and versioned.

Vector implication: the existing `competencyEvidence` block with `evidenceType: simulated` maps to "shows how". Add a `verified` level for instructor-observed or signed evidence, and version the scenario (`scenarioVersion`) — already present.

## 3.12 Distinctive opportunity for Vector

Combining (a) a validated DC solver, (b) a safe-isolation state machine, (c) competency evidence, (d) provenance/integrity records, and (e) a mobile-first UI is genuinely unusual. The differentiator is not the content template; it is **measurement-driven diagnosis with auditable evidence**. No conventional MOOC does this. Vector should lead with that.

## References (title-verified; to be upgraded with page/section on verification)

- Sweller, J. (1988). Cognitive load during problem solving. *Cognitive Science*, 12(2).
- Mayer, R. E. (2009). *Multimedia Learning* (2nd ed.). Cambridge University Press.
- Renkl, A., & Atkinson, R. K. (2003). Structuring the transition from example study to problem solving. *Educational Psychologist*.
- Chi, M. T. H., et al. (1989). Self-explanations. *Cognitive Science*.
- Kapur, M. (2008). Productive failure. *Cognition and Instruction*.
- Hattie, J., & Timperley, H. (2007). The power of feedback. *Review of Educational Research*.
- Freeman, S., et al. (2014). Active learning increases student performance. *PNAS*.
- Prince, M. (2004). Does active learning work? *Journal of Engineering Education*.
- Hofstein, A., & Lunetta, V. (2004). The laboratory in science education. *Science Education*.
- Wiggins, G., & McTighe, J. (2005). *Understanding by Design*.
- Kolb, D. A. (1984). *Experiential Learning*.
- Nilsson, J. W., & Riedel, S. A. *Electric Circuits* (standard text).
- Hayt, W. H., Kemmerly, J. E., & Durbin, S. M. *Engineering Circuit Analysis*.
- Floyd, T. L. *Principles of Electric Circuits*.
- Hughes, E. *Electrical and Electronic Technology*.
- Treagust, D. F. (1988). Development and use of diagnostic tests. *International Journal of Science Education*.
- Shipstone, D. M. (1984). A study of children's understanding of electricity. *European Journal of Science Education*.
- IEC 60479-1 (effects of current on human beings).
- IEC 60115 (fixed resistors).
- OpenStax, *College Physics* / *University Physics* (OER).
- MIT OpenCourseWare, 6.002 Circuits and Electronics.
- PhET Interactive Simulations, University of Colorado Boulder.
- Falstad circuit simulator (web).

All references above are cited at title/author level and are flagged `title-verified` until a reviewer confirms editions/pages.
