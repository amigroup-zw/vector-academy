# Vector — Project and Assessment Framework

**Status:** Phase 4 deliverable.

## 1. Progressive projects

| Project | Description | Level |
|---|---|---|
| A — Understand a solar module | Interpret a manufacturer datasheet; explain electrical characteristics | Foundation |
| B — Configure a PV array | Develop series/parallel configurations; calculate string characteristics | Foundation/Intermediate |
| C — Design a small off-grid system | Analyse loads, energy, solar resource, battery requirements | Intermediate |
| D — Design a hybrid solar installation | Evaluate panels, inverter, storage, protection, operating constraints | Advanced |
| E — Install and commission | Installation planning, safe procedures, inspection, testing, documentation | Advanced |
| F — Investigate a fault | Diagnose unexpected energy production, inverter alarms, battery issues | Advanced |

## 2. Assessment types

- **Knowledge assessment:** quizzes, written explanations, calculation problems.
- **Simulated performance:** lab scenarios with measurement, diagnosis, evidence.
- **Practical competency:** instructor-supervised or otherwise valid verification of physical skill.

## 3. Competency evidence requirements

A competency is NOT awarded from reading completion or quiz scores alone. Evidence required:
- Theoretical: correct answers + explanations.
- Simulated: measurement records, diagnosis, reasoning, score.
- Practical: instructor verification, photos/video, checklists, or accredited assessment.

## 4. Assessment scoring (existing)

`scoreAttempt` (engine/assessment.ts) combines:
- Diagnosis (weight, e.g., 50): correct component + fault type.
- Method (weight, e.g., 30): voltage measurements, battery/load side, continuity/resistance, notes, repair, verification.
- Safety (weight, e.g., 20): isolation verified, unsafe attempts penalised, resistance without safety capped.

Passing score defined per scenario (e.g., 70/100). Practical competence requires additional verification beyond score.

## 5. Distinguishing knowledge vs. skill

- "Can answer questions about isolation" ≠ "can perform isolation safely."
- Vector records both; competence award requires appropriate evidence type.
- Instructor workspace supports review of attempts, evidence, and competency verification (future: full F09).