# Laboratory Architecture

## Design principles
- Reuse existing engine (circuit.ts, solver.ts)
- Separate concerns: model, simulation, UI, persistence
- Deterministic, testable
- Extensible

## Components
1. **Circuit Model Layer** (engine/) - existing, extend as needed
2. **Simulation Engine** (engine/solver.ts) - existing MNA solver for DC
3. **Lab Engine Core** (new: src/lab/ or engine/lab/) - orchestration
4. **UI Components** (src/views/labElectronics.tsx or similar) - workspace
5. **Persistence** (storage) - save/load experiments
6. **Notebook/Reports** - tracking and reporting

## Workspace structure
- Component library panel
- Circuit canvas (SVG-based)
- Properties inspector
- Instruments panel
- Results panel (node voltages, currents)
- Notebook panel
- Instructions panel

## Component library (initial)
Resistor, DC Voltage Source (Battery), Ground, Wire, Switch, Diode (to add), Ammeter, Voltmeter

## Next steps
Implement general lab view, extend solver if needed for diodes (nonlinear - may need iteration), create experiment 001.
