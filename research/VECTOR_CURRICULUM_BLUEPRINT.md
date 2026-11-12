# VECTOR Curriculum Blueprint (Phase 2)

**Date:** 2026-11-12  
**Phase:** 2 — Curriculum architecture and competency design  
**Status:** Design baseline completed; content authoring not started. Subject to technical, safety, jurisdictional and legal review.

## 1. Purpose and boundaries

This blueprint defines the structure of the Vector curriculum for practical electrical engineering and industrial fault-finding. It is a design document, not a qualification, accreditation claim, or authorisation to work on electrical systems.

Non-negotiable boundaries:

- **Simulation is not qualification.** A learner who completes simulated tasks receives evidence of simulated competence only. Real-world competence requires supervised physical practice and, where applicable, employer or licensed-assessor verification.
- **No live-work instruction.** Vector teaches hazard recognition, isolation principles and diagnostic reasoning. It does not authorise learners to perform live work, enter restricted areas, or override safety systems.
- **No copyrighted standard clauses.** Standards are used for orientation and standards-based reasoning. Clause text, tables and limits are not reproduced without permission.
- **Jurisdiction is explicit.** Safety content must state whether it describes a binding duty, official guidance, a standard, or employer practice. A single global “best practice” is not assumed.
- **Evidence over assertion.** Every technical claim in authored content must trace to a verified source or to reviewed original explanation. Unverified material is labelled.

## 2. Evidence base

The curriculum draws on the Phase 1 source register (100 unique sources) and licensing register:

- OER and textbooks: MIT OpenCourseWare (6.002, 6.685, 6.622, 18.03), LibreTexts/Fiore DC and AC, OpenStax physics and calculus, All About Circuits, Khan Academy, TU Delft, Caltech.
- Safety and regulation: OSHA 1910.333/335 and LOTO, HSE HSR25/HSG85/GS38/HSG107, Electrical Safety First Best Practice Guides, EU-OSHA, EN 50110-1 overview, SANS 10142 overview, NFPA 70E overview, WorkSafe New Zealand.
- Vocational frameworks: City & Guilds, QCTO/Artisan Training Institute, Mutare Polytechnic, Zimbabwe National Certificate syllabus overview, ESCO, EQF.
- Standards orientation: IEC 60034, 60947, 60204-1, 60364 series, 60479, 60038, 60228, 60269, 61131-3, 61439, 60255, 60079, 60051, 60529, 60335, 60309, 61010-1, 61850, 62443.
- Simulators and automation: Falstad, PhET, Tinkercad, OpenPLC v3/v4, Control.com, RealPars, Automation Community, Instrumentation Blog.
- Manufacturers: Siemens, ABB, Schneider, Eaton, Rockwell, Danfoss, WEG, Fluke, Phoenix Contact, Omron — classified as commercial reference unless separately licensed.

Licensing categories:

- **A — reusable** (with attribution/non-commercial/share-alike or GPL conditions).
- **B — reference/link/verify** (government guidance, portals, per-document terms unconfirmed).
- **C — commercial/proprietary** (paid standards, manufacturer manuals, vendor training).

The module map records primary sources for each module. Source IDs are traceability references, not permission to copy.

## 3. Design principles

1. **Competency-based, not content-completion-based.** Progress is evidenced by performance against defined criteria, not by watching lessons.
2. **Diagnostic reasoning is the spine.** Fault-finding is taught from Level 1 as a method, then deepened with equipment and system knowledge.
3. **Safety is a gate, not a topic.** Safety-critical assessments must be passed before any physical or higher-risk activity; a failed safety gate blocks progression.
4. **Offline-first and low-bandwidth.** Core content, scenarios and assessments must work without a network; sync is optional and conflict-aware.
5. **Evidence-rich scenarios.** Learners gather measurements, record observations and justify conclusions; guessing is not rewarded.
6. **Progressive disclosure.** Scenarios reveal information as the learner tests, not as a single answer prompt.
7. **Reusable content model.** Courses, modules, lessons, scenarios and rubrics are data, validated by schemas, portable between standalone, Moodle and Kolibri contexts.
8. **Localisable safety layer.** Jurisdiction-specific duties, terminology and procedures are configuration, not hard-coded text.
9. **Accessible by design.** Plain language, keyboard navigation, captions/transcripts, colour-independent status cues, and printable alternatives.
10. **Human review before publication.** Technical, safety, educational and legal review are mandatory for new modules.

## 4. Canonical level architecture

Vector uses six levels. Earlier references to a provisional “Levels 1–7” are superseded by this six-level model; advanced power-system and automation topics are consolidated into Level 6.

| Level | Name | Purpose | Modules | Est. hours | Exit evidence (platform-deliverable) |
|---|---|---|---:|---:|---|
| 1 | Foundation | Electrical science, maths, drawings, measurement and safety induction | 7 | 44 | Knowledge checks, calculations, guided simulation, multimeter evidence |
| 2 | Equipment & components | Cables, control components, protection, transformers, motors, drives, sensors, enclosures | 8 | 60 | Equipment explanation, selection exercises, simulated tests |
| 3 | Safe work practices | Risk assessment, isolation/LOTO, test-equipment safety, PPE, jurisdictional duties | 6 | 40 | Safety-gated simulation, risk assessment, jurisdiction case study |
| 4 | Installation & systems | Wiring, earthing, distribution, motor control, inspection, machinery safety | 6 | 56 | Installation calculations, control-circuit simulation, inspection portfolio |
| 5 | Fault diagnosis & repair | Systematic diagnosis, signal tracing, equipment/control faults, repair and reporting | 8 | 70 | Diagnostic scenarios, evidence logs, repair/retest plan, fault report |
| 6 | Advanced industrial systems | PLC/SCADA, protection, substation automation, OT security, capstone | 7 | 68 | Advanced scenarios, protection/OT case studies, capstone portfolio |
| | **Total** | | **42** | **338** | |

Hours are proposed guided-learning estimates for planning. They are not an accredited duration and do not imply equivalence to a formal qualification.

### Level progression rules

- **Level 1:** open entry; no prerequisite.
- **Level 2:** Level 1 completion or recognised prior learning (RPL) evidence.
- **Level 3:** Level 1 plus the safety induction module; safety gate applies.
- **Level 4:** Level 2 and Level 3, or concurrent study with the safety gate completed before physical work.
- **Level 5:** Level 4 plus safe isolation and the introductory diagnostic method.
- **Level 6:** Level 5; automation electives require the PLC fundamentals module.
- **Safety-critical modules** (SAF-02, SAF-04, INS-04, INS-05, DIA-07, ADV-06) require observed physical or workplace evidence for verified competence. Simulation alone yields simulated competence only.

## 5. Curriculum strands

| Strand | Focus | Modules | Est. hours |
|---|---|---:|---:|
| S1 Electrical science & mathematics | Quantities, DC/AC, three-phase, drawings, engineering maths | 4 | 30 |
| S2 Components & equipment | Cables, controlgear, protection, transformers, machines, drives, sensors, enclosures | 8 | 60 |
| S3 Safety, risk & compliance | Risk assessment, isolation, test equipment, PPE, jurisdictions, portable equipment | 7 | 44 |
| S4 Installation & distribution | Wiring, earthing, assemblies, motor control, inspection, machinery safety | 6 | 56 |
| S5 Measurement & instrumentation | Instruments, measurement technique, interpretation, calibration awareness | 1 | 6 |
| S6 Fault diagnosis & repair | Method, tracing, fault types, equipment/control faults, repair, reporting, advanced capstone | 9 | 86 |
| S7 Control, automation & digital | PLC, SCADA, protection, IEC 61850, IEC 62443 | 5 | 44 |
| S8 Professional practice | Workshop practice, planning, communication, records, ethics, reliability | 2 | 12 |

Measurement is deliberately embedded in diagnosis and equipment modules as well as its foundation module; the strand count reflects the dedicated module only.

## 6. Module map

The detailed module map is in `research/VECTOR_MODULE_MAP.xlsx` (sheets: Module Map, Level Summary, Source Coverage, Legend) and `research/data/VECTOR_MODULE_MAP.csv`.

Each module record contains:

- Level, strand, purpose and prerequisites.
- Core topics and target competencies.
- Primary source IDs (traceability).
- Lab/scenario and assessment methods.
- Estimated hours, delivery mode, licensing note, jurisdiction note and status.

The map is a **design baseline**. Status values distinguish:

- `Designed; prototype lab exists` — partial implementation in VP-001/VP-002.
- `Designed; content to author` — no authored content yet.
- `Designed; external verification required` — physical/observed evidence needed for verified competence.
- `Designed; legal review required` — jurisdiction-sensitive content.

## 7. Practical and laboratory model

Vector uses five delivery tiers. Each tier has a different evidence value.

| Tier | Description | What it can evidence | What it cannot evidence |
|---|---|---|---|
| 0 | Conceptual simulator (Falstad, PhET, Tinkercad) | Concept exploration, cause/effect | Measurement technique, equipment competence, safety |
| 1 | Vector Engine scenario (MNA solver, multimeter, faults) | Structured diagnosis, evidence collection, method | Physical technique, real equipment behaviour, live-work readiness |
| 2 | Virtual bench with instrument emulation | Range selection, probe placement, interpretation | Lead inspection, CAT safety, real transient behaviour |
| 3 | Supervised physical bench (extra-low voltage) | Physical technique, instrument handling, repair/retest | Industrial live work, complex plant |
| 4 | Industrial equipment / live work | Workplace competence under authorised supervision | Cannot be delivered or credentialed by Vector alone |

Design rules:

- Tier 0–2 are platform-deliverable and offline-capable.
- Tier 3 requires a partner workshop, instructor and safety controls.
- Tier 4 is out of scope for Vector delivery; Vector may provide preparation and evidence capture only.
- Every practical task states its tier, required supervision and evidence limits.

## 8. Safety realism and credential boundaries

Vector issues **evidence records**, not electrical qualifications. The following labels must appear on learner-facing credentials and exports:

- **Vector Simulated Competency** — knowledge and simulated performance only (evidence levels E1–E2).
- **Vector Supervised Practical Record** — physical performance observed by an approved instructor/assessor (E3).
- **Vector Workplace Evidence Record** — employer/assessor-verified evidence (E4–E5).

Rules:

- No credential may state or imply “qualified electrician”, “licensed”, “certified to work live”, or equivalence to a statutory qualification.
- Safety-critical competencies require E3 or above for any claim of practical competence.
- A learner may hold simulated competence in a topic without being authorised to perform it.
- Content must state the jurisdiction and the date of the legal/standards check.
- Employer procedures always prevail over Vector content.

## 9. Jurisdictional adaptation

The curriculum is global in structure and local in safety detail. See `research/VECTOR_JURISDICTIONAL_SAFETY_MATRIX.md`.

Design rules:

- Each safety module has a **jurisdiction profile** (EU, UK, ZA, ZW, plus reference profiles for US/NZ where relevant).
- Profiles distinguish binding law, official guidance, standards and employer practice.
- Default content teaches principles and decision-making; local profiles add the applicable instruments, regulators and terminology.
- A learner cannot complete a jurisdiction-specific safety module without selecting a profile and acknowledging that it is educational, not legal advice.
- Content is reviewed when a relevant instrument changes.

## 10. Content sourcing and licensing strategy

| Content type | Preferred source | Reuse approach |
|---|---|---|
| Electrical theory | OER (MIT OCW, LibreTexts, OpenStax, All About Circuits) | Reuse under CC BY-NC-SA with attribution; adapt with review |
| Safety principles | Government guidance (HSE, OSHA, EU-OSHA), industry BPGs | Link/reference; reuse only where licence is confirmed |
| Standards orientation | Public overviews, standards-body abstracts | Original explanation; no clause reproduction |
| Equipment knowledge | Manufacturer documentation | Link/reference only unless permission; write original explanations |
| Scenarios and rubrics | Vector original | Author with technical/safety review; version-control |
| Simulators | Open-source or licensed tools | Integrate only after licence/offline assessment; otherwise link |

Every module must record its licensing note. Category C material must never be packaged as if it were reusable.

## 11. Quality assurance and review workflow

1. **Source check** — URL, title, publisher, date/edition, licence/terms, status.
2. **Technical review** — licensed electrician/engineer checks accuracy, units, assumptions and failure modes.
3. **Safety review** — isolates live-work risk, confirms safety gate and simulation limits.
4. **Educational review** — outcomes, alignment, cognitive load, assessment validity.
5. **Jurisdictional/legal review** — binding vs guidance, local terminology, disclaimers.
6. **Accessibility review** — plain language, captions, keyboard, colour, print.
7. **Approval and versioning** — named reviewer, date, version, change log.
8. **Periodic review** — annual or on standard/regulation change, whichever is sooner.

No module is published as “verified” until steps 1–7 are complete.

## 12. Unresolved questions

| Question | Status | Impact |
|---|---|---|
| Which jurisdiction is the first-class launch profile? | Proposed: UK + ZA, with EU/ZW awareness | Affects safety content, terminology and review partners |
| Which formal qualification, if any, should pathways map to? | Unverified | Affects claims, accreditation and employer acceptance |
| Which physical-lab partners are available? | Unverified | Blocks E3 evidence and supervised practicals |
| What evidence standard will employers accept for E4/E5? | Proposed | Affects credential design and verification workflow |
| Can any restricted standards be licensed for internal use? | Blocked | Limits clause-level teaching and assessment |
| Which language/localisation is required first? | Unverified | Affects content authoring and review cost |
| How will practical safety be assured in remote cohorts? | Proposed | Requires partner agreements and assessor training |

## 13. Phase 2 deliverables and status

| Deliverable | Status | Notes |
|---|---|---|
| `VECTOR_CURRICULUM_BLUEPRINT.md` | Completed (design baseline) | This document |
| `VECTOR_LEARNING_PATHWAYS.md` | Completed (design baseline) | Five pathways plus custom |
| `VECTOR_COMPETENCY_FRAMEWORK.md` | Completed (design baseline) | 50 competencies, P0–P5 scale, E1–E5 evidence |
| `VECTOR_MODULE_MAP.xlsx` | Completed (design baseline) | 42 modules, 338 hours, 71 sources cited |
| `VECTOR_ASSESSMENT_FRAMEWORK.md` | Completed (design baseline) | Methods, blueprints, rubrics, safety gate |
| `VECTOR_JURISDICTIONAL_SAFETY_MATRIX.md` | Partially completed | EU/UK verified; ZA partial; ZW unverified/blocked |
| Expert/legal review of Phase 2 | Proposed | Required before content authoring |

## 14. Next phase entry criteria

Phase 3 (learning experience and architecture) may begin when:

- The module map is reviewed by at least one licensed electrical practitioner and one educator.
- The safety matrix has named review owners for each launch jurisdiction.
- The assessment framework’s evidence levels are accepted by the product and delivery leads.
- Licensing constraints for every Category C source used in a module are documented.
- The VP-002 offline/airplane-mode evidence gaps are closed or explicitly accepted.
