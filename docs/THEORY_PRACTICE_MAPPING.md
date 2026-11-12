# Vector — Theory-to-Practice Competency Mapping

**Status:** Phase 4 deliverable.

## 1. Mapping matrix format

For every major technical concept:

| Field | Description |
|---|---|
| Theoretical knowledge | What the learner must know |
| Physical/mathematical principle | The underlying law or relationship |
| Practical skill supported | What the learner can do |
| Equipment/system | Where it applies |
| Calculation/interpretation | The maths or reading involved |
| Reinforcing activity | What the learner does |
| Assessment | How understanding is demonstrated |

## 2. Example mapping — Solar modules in series

| Field | Content |
|---|---|
| Theoretical knowledge | Voltage, current, series circuit laws, module I-V characteristics, temperature effects |
| Principle | V_string = V_module × N; I_string = I_module; Voc increases with N; Voc increases as temperature decreases |
| Practical skill | Configure a PV string; interpret module datasheet; measure/inspect string characteristics |
| Equipment | PV modules, string, inverter DC input |
| Calculation | String voltage (min/max), current, temperature-adjusted Voc, inverter voltage window check |
| Activity | Build series configuration in lab; calculate string Voc at min/max temperature; compare to inverter limits |
| Assessment | Given a realistic installation spec, select and justify an appropriate string configuration |

## 3. Mapping by module (Solar PV programme)

### Module 2 — Electrical fundamentals
- Ohm's law → calculate resistance/current/voltage → simple DC circuit → solve problems → written + calculation assessment.
- Power/energy → size loads and sources → energy balance → calculations → design exercise.

### Module 4 — Solar cells, modules and arrays
- Cell I-V curve → interpret datasheet → select module → read Voc/Isc/Vmp/Imp → datasheet exercise.
- Temperature coefficients → adjust Voc for temperature → string design → calculation → design assessment.

### Module 6 — DC circuit behaviour
- Series/parallel → configure strings → PV array → calculate string characteristics → lab + calculation.
- Mismatch/shading → diagnose production loss → system inspection → evidence collection → troubleshooting assessment.

### Module 8 — Batteries and energy storage
- SOC/DOD → size battery bank → off-grid system → calculations → design exercise.
- Charge/discharge → configure BMS → safety → inspection → assessment.

### Module 11 — PV system design
- String sizing → select inverter → system design → calculation + justification → design review.
- Cable sizing → select conductor → installation → calculation → inspection.

### Module 12 — Electrical protection and safety
- Overcurrent protection → select fuse/breaker → protection design → calculation → assessment.
- Safe isolation → perform isolation → safety → supervised practical → competency verification.

### Module 16 — Fault diagnosis
- Evidence collection → diagnose fault → system → measurement + reasoning → practical assessment.

## 4. Implementation in Vector

The mapping is implemented as:
- Each lesson states outcomes (KNOW) and links to practical activities (DO).
- Knowledge checks test conceptual understanding.
- Lab scenarios require measurement, diagnosis, and evidence.
- Assessments (scoreAttempt) combine diagnosis, method, safety.
- Competency records distinguish knowledge, practical demonstration, and verified competence.

## 5. Coverage rule

No module is "theory only" or "practice only". Every module includes at least one practical activity and one assessment. Where a practical activity cannot be simulated reliably, a transparent guided demonstration or instructor-supervised verification is used.