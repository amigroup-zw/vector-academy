# Prerequisite Graph

## Established by source material
These are explicitly covered/prerequisite in the selected sources:
- **Basic electrical quantities:** Voltage, current, resistance (L1)
- **Ohm's law:** $V=IR$ (L1/Lab)
- **Series and parallel connections:** (L1/L2)
- **Kirchhoff's laws:** KCL/KVL (L2/Lab)
- **Mathematical basics:** Algebra, solving equations (implied)

## Inferred from technical relationships (require review)
- **Algebraic manipulation:** Comfortable rearranging equations - inferred necessary
- **Basic trigonometry:** May be needed for AC/transients - inferred, not heavily emphasized in L1/L2
- **Circuit topology understanding:** Node/branch/loop concepts - partially covered, inferred mastery
- **Semiconductor basics:** For diode section - mentioned in lab but depth unclear from selected materials

## Awaiting academic review
- **Transient response mathematics (differential equations):** RLC transients mentioned in lab guide but mathematical depth not fully visible in extracted L1/L2; needs review
- **Fourier series theory:** Mentioned in lab guide; needs review for prerequisite level
- **Two-port parameters:** Mentioned but not covered in detail in selected materials

## Graph structure (conceptual)
```
Basic quantities (V,I,R) [ESTABLISHED]
  → Ohm's law [ESTABLISHED]
    → Series/Parallel [ESTABLISHED]
      → KVL/KCL [ESTABLISHED]
        → VDR/CDR [ESTABLISHED]
          → Superposition [ESTABLISHED]
            → Thevenin/Norton [ESTABLISHED]
              → Mesh/Node analysis [ESTABLISHED]
                → Transients (RC/RLC) [INFERRED_PREREQS]
                → Diodes/non-linear [INFERRED_PREREQS - semiconductor basics]
```

All inferred prerequisites are labeled as such; none presented as established facts.
