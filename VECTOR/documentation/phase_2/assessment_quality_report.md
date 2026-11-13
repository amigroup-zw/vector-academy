# Assessment Quality Report

## Assessment types used
- **Recall:** Terminology and definitions (KCL, Thevenin, etc.)
- **Conceptual understanding:** When theorems apply, linearity constraints
- **Mathematical application:** VDR/CDR, Thevenin/Norton calculations with numeric validation
- **Interpretation:** Comparing theory vs experiment
- **Problem-solving:** Multi-step circuit analysis
- **Engineering reasoning:** Justification required
- **Transfer:** Unfamiliar configuration requiring principle application (l8, Part 3)

## Features
- **Numeric validation:** Guided calculations have `numericAnswer`, `toleranceValue`, `answerUnit`
- **Feedback:** Explanations provided for answers (explain reasoning)
- **Source distinction:** Original lab questions referenced separately; new questions marked as Vector-authored
- **Calculated answers validated:** VDR/CDR/Norton checked independently (see equation report)
- **Marking logic:** Uses tolerance-based checking for numeric answers

## Transfer problem (l8)
**Type:** UNFAMILIAR application problem  
**Configuration:** Node voltage with three elements to different potentials  
**Requires:** KCL/node voltage method transfer, not direct recall  
**Evaluates:** Method selection, equation setup, solution, units, reasoning  

## Limitations
- Full automated grading of free-text reasoning not implemented in all cases
- Some assessments are self-check style
- Human review recommended for transfer problem solutions
