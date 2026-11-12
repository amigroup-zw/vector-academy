# Vector — Solar PV Engineering and Installation Programme Specification

**Status:** Phase 4 deliverable. Reference programme for the theory-to-practice architecture.

## 1. Programme scope

A progressive curriculum from foundation to advanced, covering solar energy science through integrated engineering projects. Reusable across electrical engineering, industrial systems, electronics, instrumentation, automation.

## 2. Module map (17 modules)

1. **Solar energy science** — radiation, spectrum, irradiance vs. insolation, angle of incidence, albedo.
2. **Electrical engineering fundamentals** — DC circuits, Ohm's law, power, energy; AC basics (conceptual).
3. **Semiconductor physics and PV conversion** — band gap, photon absorption, electron-hole pairs, p-n junction, photoelectric effect.
4. **Solar cells, modules and arrays** — cell structure, module construction, bypass diodes, array configurations.
5. **Module electrical characteristics** — I-V curve, Voc, Isc, Vmp, Imp, Pmax, FF, temperature coefficients.
6. **DC circuit behaviour** — series/parallel, string current/voltage, mismatch, shading effects.
7. **Power electronics and inverters** — DC/AC conversion, MPPT, inverter types, input voltage window, efficiency.
8. **Batteries and energy storage** — chemistries, SOC, DOD, charge/discharge, BMS, safety.
9. **Solar resource assessment** — irradiance data, tilt/azimuth, shading analysis, horizon.
10. **Load analysis and energy calculations** — load profiles, daily/monthly energy, autonomy, peak demand.
11. **PV system design** — string sizing, inverter selection, battery sizing, cable sizing, protection.
12. **Electrical protection and safety** — overcurrent, grounding, surge protection, isolation, LOTO.
13. **Installation engineering** — mounting, wiring, connectors, torque, weatherproofing, routing.
14. **Testing and commissioning** — insulation resistance, continuity, polarity, performance verification, documentation.
15. **Maintenance and performance analysis** — cleaning, monitoring, degradation, fault detection.
16. **Fault diagnosis and troubleshooting** — evidence-based diagnosis, measurement, hypothesis testing.
17. **Integrated engineering projects** — design, install, commission, document a complete system.

## 3. Levels

- **Foundation** (Modules 1-6): principles and basic circuits; no prior electrical experience.
- **Intermediate** (Modules 7-12): power electronics, design, protection, safety.
- **Advanced** (Modules 13-17): installation, commissioning, maintenance, diagnosis, projects.

## 4. Prerequisites

- Basic mathematics (algebra, percentages, units).
- No prior electrical experience for foundation.
- Intermediate requires foundation completion.

## 5. Theory-to-practice mapping

Every module maps theoretical outcomes to practical competencies (see `THEORY_PRACTICE_MAPPING.md`). Example for Module 6 (DC circuit behaviour):
- Theory: series/parallel laws, I-V curves, temperature effects.
- Maths: string voltage, current, temperature-adjusted Voc.
- Practical: configure a PV string, interpret datasheet, measure string characteristics.
- Application: evaluate compatibility with inverter input limits.
- Assessment: given a realistic spec, select and justify string configuration.

## 6. Simulation transparency

PV-specific simulations (I-V curves, irradiance effects, shading) require non-linear device models beyond the current DC resistive engine. These will be implemented as **documented model-based simulations** with stated equations, assumptions, limits and validation tests, or as **transparent guided demonstrations** where a reliable model cannot be implemented. No fabricated accuracy. See `VIRTUAL_LAB_ARCHITECTURE.md`.

## 7. Content integrity

All technical claims verified against credible sources (textbooks, university resources, manufacturer docs, standards). References recorded with edition/date/licence. No invented citations, standard clauses, or measured data. Original Vector explanations; legally permissible resources only. See `research/VECTOR_SOURCE_REGISTER.xlsx`.

## 8. Pilot module

One complete pilot module will be implemented to demonstrate intended quality before expansion. Recommended: **Module 5 — Module Electrical Characteristics** or **Module 6 — DC Circuit Behaviour** (fits existing DC engine for string analysis). See implementation in `content/courses/`.