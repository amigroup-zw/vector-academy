# Vector — Educational Gap Analysis

**Status:** Phase 4 deliverable (theory-to-practice architecture).
**Scope:** Evidence-based analysis of the gap between procedural training and genuine technical understanding, and how Vector addresses it.

## 1. The gap

Conventional technical training (vocational, installation-focused) tends to produce learners who can:
- Follow step-by-step procedures.
- Connect equipment per instructions.
- Operate tools and instruments.
- Pass written quizzes on terminology.

But who often cannot:
- Explain the physical/mathematical principle behind a procedure.
- Predict behaviour when conditions differ from the example.
- Diagnose a fault not covered by a checklist.
- Justify an engineering decision with evidence.
- Recognise when a configuration is unsafe or unsuitable.
- Transfer knowledge to a new system or context.

This is the **theory-to-practice gap**: knowing *how* without understanding *why*.

## 2. Training paradigms compared

| Paradigm | Strengths | Weaknesses |
|---|---|---|
| Installation-focused vocational | Fast, job-ready, hands-on | Shallow theory, poor transfer, fragile under novel conditions |
| Theoretical engineering (university) | Deep principles, maths, analysis | Weak practical skill, poor equipment familiarity |
| Competency-based technical | Clear outcomes, assessable | Can devolve into tick-box; theory often thin |
| Laboratory-based engineering | Integrates theory + practice | Resource-intensive, hard to scale |
| Industry training/certification | Standardised, employer-aligned | Often procedural, vendor-specific |

Vector targets the **laboratory-based engineering** model delivered digitally: theory first, then model-based exploration, then evidence-based assessment.

## 3. Where procedural training fails

1. **No causal model.** Learners memorise steps, not mechanisms. When a step fails, they cannot reason about why.
2. **No quantitative reasoning.** Calculations are template-driven; learners cannot adapt formulas to new data.
3. **No evidence discipline.** Measurements are recorded, not analysed; conclusions are asserted, not justified.
4. **No transfer.** Skills are tied to specific equipment/procedures; novel systems defeat the learner.
5. **No uncertainty awareness.** Learners are not taught to state assumptions, limits, or confidence.
6. **Assessment mismatch.** Quiz scores and completion are treated as competence; physical skill is not verified.

## 4. What genuine technical understanding requires

- **Physical principles** (energy conversion, electromagnetism, thermodynamics).
- **Mathematical relationships** (Ohm's law, power, energy balance, efficiency).
- **System behaviour** (how components interact, loading, losses, limits).
- **Equipment characteristics** (datasheets, I-V curves, ratings).
- **Standards and methods** (safe isolation, protection coordination, testing).
- **Evidence and reasoning** (measurement, analysis, justification).
- **Uncertainty and limits** (what the model does and does not capture).

## 5. Vector's response

Vector integrates three capabilities:
- **KNOW** — genuine theoretical understanding (principles, maths, terminology, standards).
- **DO** — practical application (calculate, interpret, configure, measure, test, diagnose).
- **PROVE** — demonstrated competence (unfamiliar problems, evidence, justification, documentation).

Theory and practice are not sequential add-ons; each concept is mapped to a practical skill, an activity, and an assessment (see `THEORY_PRACTICE_MAPPING.md`).

## 6. References and source integrity

Vector uses only credible, verifiable sources: engineering textbooks, university open courseware, manufacturer documentation, relevant standards (IEC/BS), and safety authorities. All technical claims are recorded with source, edition, date and licence in the source register. No citations, standard clauses, or measured data are invented. Where a source cannot be verified, the content is marked "unreviewed" and the claim is avoided or qualified.

See `research/VECTOR_SOURCE_REGISTER.xlsx` and `research/VECTOR_SOURCE_GAPS.md`.

## 7. Out of scope for this document

- Specific curriculum content (see `SOLAR_PV_PROGRAMME_SPEC.md`).
- Simulation model details (see `VIRTUAL_LAB_ARCHITECTURE.md` and `docs/ENGINE_MODEL.md`).