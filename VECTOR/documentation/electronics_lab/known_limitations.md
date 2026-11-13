# Known Limitations

- **Simulation scope:** DC resistive linear circuits only currently. Diodes/nonlinear, AC, transient not implemented.
- **Canvas:** General drag-and-drop circuit canvas not yet implemented; existing lab uses fixed SVG layout.
- **Instruments:** Basic multimeter functions exist; oscilloscope not implemented (and must not be mocked as DC results).
- **Notebook/Reports:** Not yet implemented as structured features.
- **Physical lab:** Simulation does not replace physical equipment; must be clearly labeled SIMULATED.
- **Component library:** Limited to existing types; need to extend for general use.
- **Convergence:** Solver may fail on invalid topologies - errors must be reported explicitly.
- **Pre-existing issues:** Some storage tests may have environmental issues unrelated to lab work.
