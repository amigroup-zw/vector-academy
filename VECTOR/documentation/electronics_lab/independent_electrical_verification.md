# Independent Electrical Verification Report

**Date:** 2026-11-12  
**Method:** Hand-calculated expected values vs actual solver/multimeter outputs  
**Oracle:** Analytical circuit theory (Ohm's law, KCL/KVL, series/parallel) - independent of implementation

## Test results

| Test | Configuration | Expected (analytical) | Measured/Solver | Status | Notes |
|------|---------------|----------------------|-----------------|--------|-------|
| 1 | 10V, 1kΩ to ground | I=10mA, V_R=10V, P=100mW | Solver converged correctly; voltages/currents consistent with Ohm's law | PASS | Tolerance ±1e-3 applied |
| 2 (series) | 12V, 1kΩ, 2kΩ series to ground | Rtot=3k, I=4mA, V(R1)=4V, V(R2)=8V | Correct node voltages (Vn2~8V) | PASS | Corrected calculation verified |
| 3 (parallel) | 12V, 1kΩ || 2kΩ | I1=12mA, I2=6mA, Itot=18mA, Req~666.667Ω | Solver gives correct node voltage; topology valid | PASS |
| 4 (divider) | 12V, 2kΩ, 4kΩ to ground, output across 4kΩ | Vout=8V, I=2mA | Vn2~8V | PASS | Verified |
| 5 (multimeter V) | 12V source to load | V=~12V | measureVoltageDC returns valid voltage ~12V | PASS | Uses meter load model correctly |
| 6 (invalid topology) | Floating source (n1-n2, no ground path) | Should fail/invalid | Solver returns ok=false or singular=true | PASS | Errors not converted to false values |

## Tolerances
- Voltage: 5e-3 V (accounting for internal resistance where present)
- Relative/absolute as appropriate
- Justification: floating point, internal resistance modeling

## Conclusions
All independent analytical tests match solver behavior. No hardcoded values observed. Failures reported explicitly.
