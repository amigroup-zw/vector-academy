# VECTOR Source Gaps (Phase 1)

**Date:** 2026-11-12 (updated)  
**Status:** Ongoing assessment (100 verified/partially verified sources catalogued). Minimum target of 100 met. Gaps must be addressed through continued verified discovery and, where necessary, original content creation with expert review.

## 1. Coverage gaps by mandated category

### A. University and open educational resources
- **Progress:** Verified CC BY-NC-SA textbooks for DC and AC circuit analysis (Fiore/LibreTexts), MIT OCW 6.002, MIT OCW 6.685 (electric machines), MIT OCW 6.622 (power electronics), MIT OCW 18.03 (differential equations), OpenStax Calculus Volume 1, and OpenStax University Physics.
- **Missing/insufficient (verified):** Open AGH materials; complete European university EE courses with clear reuse licenses; **practical lab exercises** for three-phase power, electrical machines, instrumentation/measurements, control systems and industrial automation; open textbooks covering installation practice.
- **Need:** Prioritize complete, structured courses and lab exercises with explicit redistribution permissions (CC/OER licenses). Advanced theory is now reasonably covered; supervised practical material is the larger gap.

### B. Electrical safety and professional institutions
- **Progress:** Verified UK/US guidance sources (OSHA LOTO, HSE HSR25, HSE HSG85, Electrical Safety First Best Practice Guides incl. safe isolation).
- **Missing/insufficient (verified):** Electrical Safety First document-level terms verification for reuse; European electrical safety organizations; South African electrical safety/vocational institutions; Zimbabwean electrical training institutions; detailed jurisdictional mapping (EU/UK/ZA/ZW) for safe isolation, LOTO, verification of absence of voltage, PPE, risk assessment.
- **Need:** Distinguish educational guidance vs binding legal requirements per jurisdiction; collect publicly reusable guidance.

### C. Industrial equipment manufacturers (documentation & training)
- **Missing/insufficient (verified):** Specific, verified document references (manual numbers, datasheets, troubleshooting guides, application notes, training modules) and licensing terms for Siemens, ABB, Eaton, Rockwell Automation, Danfoss, WEG, Fluke (broader docs), Phoenix Contact, Omron across target equipment (motors, protection, contactors/relays, VFDs, PLCs).
- **Need:** Exact URLs/titles, equipment families, and redistribution permissions; expect many Category B/C items.

### D. Standards and engineering methods
- **Progress:** Module-level source mapping now exists in `VECTOR_MODULE_MAP.xlsx` (Phase 2) for IEC 60034, 60947, 60204-1, 60364 series, 60479, 60038, 60228, 60269, 61131-3, 61439, 60255, 60079, 60051, 60529, 60335, 60309, 61010-1, 61850 and 62443 (overview/orientation level).
- **Missing:** Licensed-access status per standard; a catalogue of official public explanations/summaries; and a written policy for teaching standards-based reasoning without reproducing copyrighted text/clauses (drafted at principle level in the Phase 2 curriculum blueprint and assessment framework).

### E. Vocational and industrial training
- **Progress:** ESCO occupational taxonomy and the European Qualifications Framework (EQF) verified at portal level for competency/level alignment; QCTO (ZA) and Mutare Polytechnic / Zimbabwe National Certificate identified.
- **Missing/insufficient (verified):** Detailed, verifiable competency outcomes and assessment requirements for City & Guilds pathways (beyond surface identification), South African QCTO qualification documents (official texts), Zimbabwean polytechnic/apprenticeship curricula, and mining/manufacturing maintenance training.

### F. Interactive learning and simulation
- **Progress:** Verified licensing policy for PhET (historical CC BY 4.0 pre-2026-03-29; newer terms differ); **Falstad GPL-2.0 confirmed** in the `circuitjs1` repository (`COPYING.txt`); OpenPLC v3 (GPL-3.0, archived/EOL) and v4 (GPL-3.0 editor / MIT runtime, dual-licensed); Tinkercad (Autodesk proprietary, cloud-only).
- **Missing:** Verified license/integration/offline suitability assessments for Tinkercad Circuits (full terms not extracted); evaluation of industrial fault-diagnosis suitability (beyond conceptual circuit sims); decision framework for integrate vs build.

## 2. Curriculum/module gaps (relative to the six-level model)

Note: Phase 2 replaced the earlier provisional Levels 1–7 with a six-level architecture; advanced power-system and automation topics are consolidated into Level 6. See `VECTOR_CURRICULUM_BLUEPRINT.md`.

- **Level 1:** Good OER coverage for DC/AC basics (MIT OCW 6.002, LibreTexts DC/AC, OpenStax, All About Circuits, Khan Academy) plus engineering mathematics (MIT 18.03, OpenStax Calculus); gaps in three-phase depth, symbols/schematics depth, and structured labs.
- **Level 2:** Theory strengthened by MIT 6.685 (machines) and 6.622 (power electronics); equipment-specific authoritative materials remain largely proprietary (Siemens, ABB, Schneider, Eaton, etc.); original explanatory content needed for contactors, relays, protection, motors, transformers.
- **Level 3:** Safety foundations strengthened (OSHA 1910.333/LOTO, HSE HSR25/HSG85/GS38, ESF BPGs, EU-OSHA, EN 50110-1 overview, NFPA 70E overview, SANS 10142 overview, IEC 61010-1); jurisdictional completeness (EU/ZA/ZW) still partial; practical procedures (verification, test equipment) expanded.
- **Level 4:** Installation, earthing/bonding, motor control circuits, distribution — heavy reliance on standards/manufacturer docs (restricted); standards overviews available for orientation.
- **Level 5–6:** Systematic diagnostics, scenarios, complex/intermittent faults, reporting, PLC/SCADA, protection and OT security — **primary gap**; requires original scenario design, evidence models, and expert-reviewed assessments.

## 3. Content requiring original creation (anticipated)
- Jurisdiction-aware safety modules and safe-isolation workflows (educational, non-instructional for unqualified live work).
- Progressive, evidence-based fault-finding scenarios (motor trips, protection issues, control faults, intermittent/multiple faults) with rubrics and model reasoning.
- Equipment libraries and schematic-based exercises aligned to verified references.
- Competency assessments and instructor guidance mapped to defined outcomes.

## 4. Risks and constraints
- **Licensing:** Cannot redistribute most manufacturer manuals, paid standards, or proprietary training; must rely on links/references and original content.
- **Verification effort:** 100–150 high-quality verified resources require sustained source-by-source inspection.
- **Technical/safety accuracy:** All materials need staged review (source, technical, educational, safety, approval) before publication in curriculum.

## 5. Priority actions to close gaps
1. Expand verified OER register with **practical lab** material (AC/three-phase, machines, measurements, control) and license checks.
2. ~~Build jurisdictional safety source matrix (UK/EU/ZA/ZW/US guidance) with reuse status.~~ **Phase 2:** drafted in `VECTOR_JURISDICTIONAL_SAFETY_MATRIX.md`; ZA/ZW verification still open.
3. Collect manufacturer resource index (metadata + links + terms) without copying restricted content.
4. ~~Map standards-to-modules and identify public explanatory resources.~~ **Phase 2:** module-level source mapping complete in `VECTOR_MODULE_MAP.xlsx`; public explanatory catalogue still incomplete.
5. Define scenario authoring templates and expert review workflow for Levels 5–6.