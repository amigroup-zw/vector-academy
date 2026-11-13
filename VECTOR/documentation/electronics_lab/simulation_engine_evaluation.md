# Simulation Engine Evaluation

## Options considered
1. **ngspice** (open source SPICE) - powerful, AC/transient, industry standard. Integration: node/wasm or external process. Offline possible with ngspice-js/compiled WASM, but complexity in Windows, build/toolchain. Licensing LGPL/compliant.
2. **Custom MNA DC solver (existing)** - already implemented in `engine/solver.ts`, tested, deterministic, fast, offline. Limited to linear DC resistive + simple models; diodes/nonlinear need iteration.
3. **Hybrid** - start with custom solver for DC resistives (proven), add diode Newton-Raphson later or ngspice for nonlinear.

## Decision
**Use existing custom MNA solver as foundation.** Evidence: 
- `engine/solver.ts` implements MNA, handles batteries/resistors/lamps/fuses/switches/wires
- Tested in `tests/circuit.test.ts` (12 passing tests)
- Deterministic, offline, no external deps
- Extensible for diode model with companion iteration

For Mission 001, focus on linear resistive DC circuits. Diode support planned as nonlinear extension (Priority 7).

## Assessment
| Criteria | Custom Solver | ngspice | Notes |
|----------|---------------|---------|-------|
| Accuracy (linear DC) | Good (tested) | Excellent | Sufficient for fundamentals |
| Integration complexity | Low (existing) | High (bindings/WASM/build) | Prefer reuse |
| Offline operation | Yes | Possible with WASM | Both ok |
| Licensing | Project code | LGPL | Compatible |
| Extensibility | Easy to extend | Powerful | Can add later |
| Testing | Existing tests | More complex | Easier now |
| Windows compatibility | Yes | Varies | Custom simpler |
| AC/transient | No (yet) | Yes | Future milestone |
