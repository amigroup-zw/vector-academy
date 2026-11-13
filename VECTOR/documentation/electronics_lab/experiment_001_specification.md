# Experiment 001: DC Circuit Investigation

## Objectives
Learners will demonstrate understanding of voltage, current, resistance, Ohm's law, series/parallel circuits, KCL/KVL, and measurement interpretation.

## Prerequisites
Basic algebra, circuit terminology

## Required workspace capabilities
1. Open blank/general circuit workspace
2. Add components from library
3. Move/configure components
4. Connect terminals (via shared nodes)
5. Add DC supply and ground
6. Create series and parallel circuits
7. Run analysis
8. Inspect node voltages
9. Measure branch currents
10. Measure voltage differences
11. Change values and re-analyze
12. Compare results
13. Record observations
14. Save experiment

## Engineering requirements
- Use deterministic MNA solver for resistive DC
- Output: node voltages, branch currents, component voltage drops, power dissipation, solver status, input config, assumptions
- Validate KCL/KVL and power balance
- Do not report success if solver failed/invalid

## Initial circuit (example)
Simple series: 12V source -> R1 (100Ω) -> R2 (200Ω) -> ground. Verify voltage divider.

## Assessment
- Can construct circuit correctly
- Correct voltage/current calculations
- Proper use of instruments
- Explains assumptions
- Records observations
