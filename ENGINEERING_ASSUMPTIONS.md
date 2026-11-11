# Engineering Assumptions

- Lamp modelled as fixed resistor R = V^2 / P (21 W at 12 V => 6.857 Ω). Not nonlinear/temperature-dependent.
- Battery: ideal DC voltage source with small internal resistance (default 0.05 Ω). Simplification documented.
- Fuse intact resistance 0.1 Ω; blown = open branch (explicit, not 1e9 Ω resistor).
- Switch closed = ideal short (node merging); open = removed branch.
- Wires merge nodes (ideal).
- Short-circuit fault merges nodes.
- Multimeter voltage mode input impedance 10 MΩ, modelled as resistor between probes (loading accounted).
- Resistance/continuity measurement requires isolated & verified circuit; solver disables independent sources.
- Safety procedure is simplified educational model, not complete real-world safe isolation.
- Scoring weights provisional.