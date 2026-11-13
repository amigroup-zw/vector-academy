# Source Experiment Selection

## Selected source
- **Document:** Electronics Laboratory.pdf
- **Path:** VECTOR/source_library/originals/electronics-20261112T174508Z-1-001/electronics/labs/entry tests answers/Electronics Laboratory.pdf
- **Subject:** electronics
- **Document ID:** DOC-169FE0480D71 (from inventory)
- **Pages reviewed:** First 11 pages extracted

## Selected experiment
**Experiment: Ohm's Law Investigation**

### Rationale
- Directly supported by existing verified DC MNA solver (resistors, voltage sources)
- Aligns with content mentioning "Ohm’s law" (page content shows it listed)
- Fundamental experiment with clear objectives, calculations, measurements
- Can be fully implemented with current capabilities (V, I, R measurements/calculations)
- Traceable to source material

### Objectives (to be preserved from source context)
- Verify Ohm's law relationship V = IR
- Measure voltage and current in a resistive circuit
- Compare measured/calculated values
- Analyze sources of discrepancy

### Required topology
- DC voltage source
- Series resistor(s)
- Reference ground

### Components
- Resistor(s) of known values
- DC power supply (modeled as voltage source)

### Instruments
- Voltmeter (node-to-node voltage) - available
- Ammeter/current measurement - available via solver branch currents

### Calculations
- I = V/R
- V = IR
- P = VI = I²R

### Verification
Current laboratory engine supports all required elements. No AC/transient/semiconductor models required.
