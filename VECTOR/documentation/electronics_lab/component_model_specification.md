# Component Model Specification

## Existing components (engine/types.ts)
- battery: voltage, internalResistance
- fuse: resistance when intact; blown/open state
- switch: closed state
- lamp: nominalVoltage, nominalPower (modeled in solver)
- resistor: resistance
- wire: ideal conductor
- testPoint: measurement points

## Required for general lab
| Component | Parameters | Model | Notes |
|-----------|------------|-------|-------|
| Resistor | resistance (Ω) | Linear R | Implemented |
| DC Voltage Source | voltage (V), internalResistance (Ω) | Thevenin | Implemented as battery |
| Ground | reference | Node 0 | Required |
| Wire | - | Short | Ideal conductor |
| Switch | closed (bool) | Open/closed | Implemented |
| Diode | Vf, Is, n (idealized) or piecewise | Nonlinear - future | Needs iteration |
| Ammeter | ideal (0V drop) or small R | Measurement element | Can model as wire + probe |
| Voltmeter | high impedance | Measurement element | Meter load modeled in solver/multimeter |

## Circuit representation
- Nodes: string IDs, explicit topology
- Components: id, type, label, nodes[2], params, state
- Ground node identified
- Connections implicit via shared nodes

## Validation rules
- All components must have valid terminals
- No floating isolated subnets without ground (warn)
- Parameters must be numbers where required
- Detect singular systems / convergence failures
- Report solver errors explicitly
