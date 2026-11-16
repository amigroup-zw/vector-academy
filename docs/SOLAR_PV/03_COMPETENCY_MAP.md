# Solar PV Engineering Programme — Competency Map

**Course:** PV-201 Solar PV Engineering and Installation
**Framework:** VECTOR competency framework (`research/VECTOR_COMPETENCY_FRAMEWORK.md`)

## Competencies addressed

The course declares the following competency ids in `content/courses/solar-pv-engineering.json` (`vector.competencyIds`):

`C1.1, C1.2, C1.4, C2.3, C2.8, C3.1, C3.2, C3.4, C3.5, C4.1, C4.2, C4.3, C5.1, C5.2, C5.3, C6.1, C6.2, C6.5, C6.8, C8.2, C8.3`

The programme also uses the following canonical ids in lesson-level `competencyEvidence` blocks, all of which were added to `src/data/program.ts` where they were missing:

`C1.3, C1.5, C2.1, C2.4, C2.6, C2.7, C4.5, C6.7, C8.1, C8.4, C8.6`

## Competency-to-lesson mapping

| Competency | Lessons providing evidence |
|---|---|
| C1.1 Explain voltage, current, resistance, power and energy | pv-dc-array-circuits |
| C1.2 Analyse series, parallel and series-parallel DC circuits | pv-dc-array-circuits |
| C1.3 AC fundamentals | pv-ac-fundamentals |
| C1.4 Electrical mathematics | pv-solar-geometry, pv-load-analysis, pv-array-sizing, pv-battery-sizing |
| C1.5 Interpret schematics and symbols | pv-electrical-drawings |
| C2.1 Cables, insulation, current-carrying capacity, derating | pv-cable-protection-design, pv-dc-installation |
| C2.3 Fuses, MCBs, RCDs and protection principles | pv-protection-components, pv-cable-protection-design |
| C2.4 Transformers and power supplies | pv-system-architectures |
| C2.8 Enclosures and connectors by IP rating | pv-components-selection, pv-protection-components, pv-dc-installation |
| C3.1–C3.5 Safety and isolation (intro) | pv-mechanical-installation, pv-dc-installation, pv-testing-commissioning |
| C4.1 Cable sizing with derating and voltage drop | pv-components-selection, pv-cable-protection-design, pv-battery-sizing |
| C4.2 Earthing and bonding | pv-ac-fundamentals, pv-dc-installation |
| C4.3 Distribution boards and assemblies | pv-protection-components, pv-electrical-drawings |
| C4.5 Inspection and verification | pv-site-assessment, pv-testing-commissioning, pv-mechanical-installation |
| C5.2 Measure voltage, current, resistance, insulation resistance | pv-testing-commissioning |
| C5.3 Interpret measurement results | pv-dc-array-circuits, pv-ac-fundamentals, pv-testing-commissioning, pv-maintenance |
| C6.1 Systematic fault-finding method | pv-system-faults, pv-capstone-assessment |
| C6.2 Diagnose open, short and earth faults | pv-system-faults |
| C6.5 Intermittent and multiple faults | pv-system-faults |
| C6.7 Document the fault | pv-system-faults |
| C6.8 Safe isolation during diagnosis | pv-dc-installation, pv-system-faults |
| C8.1 Plan work safely | pv-site-assessment, pv-mechanical-installation, pv-capstone-assessment |
| C8.2 Communicate technical findings | pv-system-architectures, pv-site-assessment, pv-electrical-drawings, pv-capstone-assessment |
| C8.3 Maintain records and reports | pv-solar-geometry, pv-components-selection, pv-site-assessment, pv-load-analysis, pv-array-sizing, pv-battery-sizing, pv-cable-protection-design, pv-electrical-drawings, pv-dc-installation, pv-maintenance, pv-capstone-assessment |
| C8.4 Work ethically within scope | pv-capstone-assessment |
| C8.6 Reliability and continuous improvement | pv-maintenance |

## Non-existent ids removed

`C2.9` and `C6.9` were referenced by the pilot course JSON but do not exist in the VECTOR competency framework. They were removed from `content/courses/solar-pv-engineering.json` and from `content/lessons/pv-module-characteristics.json` (where `C2.9` was replaced with `C2.8`).

## Physical verification

Competencies marked `requiresVerifiedPerformance: true` (C4.2, C4.5, C6.8, C8.1, C8.4) are evidenced in the platform as `simulated` or `knowledge` only. They require supervised physical performance and a signed competency record before they can be claimed. This is stated in the course `limitationNotice` and `assessmentMethodology`.
