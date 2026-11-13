# Virtual Instrument Verification Report

## Voltage measurement (DC)
- Correct node-to-node measurement: Verified
- Polarity: measureVoltageDC returns vr-vb correctly; sign depends on probe order - correct
- Reference-ground: Works
- Meter load modeled (10MΩ) in multimeter
- Invalid same-node: Returns invalid with reason
- Units/precision: Reported as V

## Resistance measurement
- Implemented in engine/multimeter.ts
- Uses test source with sources disabled
- Handles shorted paths (areProbesShorted)
- Reports OL for open circuits
- Requires isolated circuit (safety considerations in labLamp)
- In general lab, UI allows measuring resistance; implementation exists

## Continuity
- Implemented with threshold (default 50Ω)
- Returns beep logic based on threshold

## Current measurement
- Solver provides branch/source currents
- Lab UI shows node voltages; direct branch current probing via UI could be improved, but solver computes them
- No fabricated current values observed

## Conclusions
Instruments use real solver calculations with appropriate models. No hardcoded meter readings.
