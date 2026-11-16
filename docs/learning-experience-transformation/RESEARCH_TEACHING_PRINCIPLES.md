# Research-informed Teaching Principles — mapped to Vector journeys (ef-l1)

This note summarizes evidence-informed instructional principles relevant to engineering/electrical learning and maps them to concrete design choices in the reference journey `electrical-fundamentals-ef-l1` (*Charge, Current and the Closed Circuit*). It is intended as a practical design guide, not a systematic literature review.

## Principles and application

| Principle (evidence-informed) | Why it matters | How ef-l1 applies it | Further opportunities |
|---|---|---|---|
| **Problem/context first (anchored instruction, productive struggle)** | Learners engage and organize knowledge around meaningful problems; transfer improves when concepts are tied to use. | Opens with a real symptom: a 12 V lamp does not light when the switch is closed (`exp-hook`, `ef1-b01`, prediction `ef1-b02`). | Add short “why this matters in practice” cues in later steps to sustain relevance. |
| **Prediction before reveal / elicit prior ideas** | Surfacing prior conceptions enables correction and makes feedback more informative (formative assessment). | Learners predict causes/measurements before formal instruction and practical observation (`ef1-b02`, practical predictions/evidence). | Make prediction prompts more explicit “commit before checking” UI moments where possible. |
| **Conceptual understanding before/with procedures** | Reduces rote calculation errors and supports transfer (qualitative reasoning + quantitative models). | Builds physical meaning of charge/current, conservation, and closed-loop requirement before emphasizing `I = Q/t` computation (`exp-concept` before `exp-derive`). | Include quick concept checks immediately after key explanations. |
| **Worked examples with fading/guidance** | Manages cognitive load for novices while building problem-solving schemas. | Provides worked example (`ef1-b06`), guided calculation with interactive recomputation (`ef1-b15`), and structured steps/tables before independent transfer. | Consider explicit fading (partial steps removed) across a sequence of lessons. |
| **Active learning and participation** | Doing, explaining, and deciding improves retention and understanding versus passive reading. | Learner tasks at every stage: predict, explain, calculate, investigate, record evidence, answer checks, respond to transfer scenario. | Increase manipulable exploration (e.g. simple current/charge visualizations) where pedagogically useful. |
| **Formative feedback and misconception targeting** | Timely, specific feedback corrects errors and strengthens mental models. | Question set includes hints, explanations, misconception-specific feedback, and second-tier reasoning prompts; dedicated misconceptions block (`ef1-b07`). | Track common wrong answers to refine feedback over time (analytics-informed iteration). |
| **Multiple representations and unit sense-making** | Linking verbal, symbolic, diagrammatic, and numerical forms deepens understanding and supports error checking. | Uses narrative explanations, terminology/units, circuit diagram, equation with assumptions/units, worked numeric example, table, and plausibility checks. | Ensure diagrams/equations render clearly on mobile; add dynamic representation links where feasible. |
| **Inquiry/practical reasoning and evidence** | Engineering competence requires planning measurements, interpreting data, and justifying conclusions under constraints/safety. | Practical investigation plan with predictions, safety, evidence, repeatability, and acceptance criteria (`ef1-b17`, `ef1-b18`); measurement reasoning in hook/transfer. | Strengthen in-app capture of observations/evidence and comparison to predictions. |
| **Assessment for learning and demonstrated competence** | Mastery should be evidenced by performance on aligned tasks, not time-on-page. | Objectives mapped to activities and `competencyEvidence`; mix of knowledge checks, applied reasoning, and transfer scenario. | Expand performance-based/simulated evidence and make competence claims transparently evidence-linked. |
| **Transfer to novel situations** | Applying principles in a new context is a key marker of understanding. | Case-study transfer (dim filament lamp warming) requires explanation and measurement plan using the same core model (`ef1-b10`, `exp-transfer`). | Calibrate difficulty and scaffolding based on learner performance data. |

## Design implications for Vector
- Treat each lesson as a **purposeful journey** (problem → model → practice → evidence), not a linear document dump.
- Make **learner actions and feedback** first-class at every stage; renderers should foreground tasks, decisions, and evidence.
- Keep **technical rigor visible**: definitions, assumptions, units, plausibility, and limitations belong in the learning flow.
- Use **platform primitives** (experiences/blocks/simulations/assessments/competency evidence) consistently so pedagogy and UI reinforce each other.
- Validate improvements with **both** content/engineering checks and real learner-facing QA (including mobile).

## Notes on claims
- Principles above reflect well-established findings in learning sciences and engineering education (e.g. active learning benefits, worked-example effects for novices, formative assessment/feedback, misconception elicitation). Specific effect sizes depend on context and implementation quality; Vector should iteratively test and refine designs with its own learners and evidence.
