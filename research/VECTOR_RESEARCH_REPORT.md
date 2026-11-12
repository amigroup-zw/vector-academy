# VECTOR Research Report (Phase 1 — Discovery, expanded)

**Date:** 2026-11-12 (updated)  
**Status:** Partially completed (expanded verified batch). This is not an exhaustive catalogue.

## 1. Scope and method
- Inspected existing Vector project (`vector-learning`): VP-001 engine/lab and VP-002 platform foundation are implemented and reusable (25 automated tests passing at audit time). Research-first mission proceeds without discarding working assets.
- Conducted live web research and opened primary sources to verify titles, publishers, URLs, dates/edition signals, and licensing/terms where visible.
- Compiled an expanded **verified/partially verified source register** (100 unique sources) in `VECTOR_SOURCE_REGISTER.xlsx/.csv` and licensing register in `VECTOR_CONTENT_LICENSING_REGISTER.xlsx/.csv` (regenerated via `research/build_registers.py`). Minimum target of 100 met.
- **Deduplication:** after batch expansion, eight exact-duplicate rows (same title/publisher/URL) and two near-duplicates were identified. They were replaced with distinct verified sources (MIT 6.685/6.622/18.03, OpenStax Calculus, IEC 61010-1, IEC 61850, IEC 62443, WorkSafe NZ, ESCO, EQF), so the register now holds 100 distinct entries with no double counting.
- Prioritized authoritative OER, safety/regulatory guidance, manufacturer technical education, simulators, and licensing policy relevant to electrical foundations and safe fault-finding.

## 2. Key findings by category

### A. University and open educational resources
- **MIT OpenCourseWare** provides structured EE courses: *Circuits and Electronics 6.002* (Spring 2007, Prof. Anant Agarwal) with lectures, notes, labs, assignments and exams; *Electric Machines 6.685* (Fall 2013, Prof. James L. Kirtley Jr.); *Power Electronics 6.622* (Spring 2023, Prof. David Perreault); and *Differential Equations 18.03* (Spring 2010) for engineering mathematics. **License:** CC BY-NC-SA 4.0 per OCW Terms (verified). Strong for theory across Levels 1–2 and 6; redistribution/modification allowed with attribution, NC, SA.
- **LibreTexts Engineering** hosts open textbooks by James M. Fiore: *DC Electrical Circuit Analysis – A Practical Approach* and *AC Electrical Circuit Analysis – A Practical Approach*, both tagged CC BY-NC-SA 4.0 (verified page metadata). Suitable for DC/AC theory, analysis methods, and practice.
- **OpenStax** *Calculus Volume 1* and *University Physics* volumes verified under CC BY-NC-SA / CC BY (per book page). Supports the mathematics and physics prerequisites.
- **Gaps:** Need verified three-phase power, instrumentation/measurement and control/automation **lab** material from complete courses with explicit licenses (Open AGH, European universities, additional open textbooks). Theory coverage is stronger than practical-lab coverage.

### B. Electrical safety and professional institutions
- **OSHA (US)**: Control of Hazardous Energy (LOTO) topic page and linked standards/guidance verified. Authoritative for hazardous energy control concepts; U.S. regulatory context. Public information but verify per-document reuse terms.
- **HSE (UK)**: *HSR25 – The Electricity at Work Regulations 1989 (Guidance)* (3rd ed., Oct 2015) and *HSG85 – Electricity at work: Safe working practices* (3rd ed., 2013) verified with free PDF availability. HSE site states Open Government Licence v3.0 except where otherwise stated; document-specific notices must still be confirmed before redistribution.
- **Electrical Safety First (UK)**: Best Practice Guides collection verified (including Guide 2: Safe isolation procedures, free PDFs). Practical, UK-focused guidance; copyright/redistribution terms should be verified before reuse beyond linking.
- **IET/BS 7671**: Current wiring regulations/guidance are authoritative but **commercial/licensed** (not open). Critical for UK installation competence; Vector can teach standards-based reasoning and reference publicly available guidance without reproducing copyrighted clauses.
- **Gaps:** Verified sources needed for ESFI (beyond BPGs), European safety bodies, South African and Zimbabwean institutions/regulations, and clear jurisdictional comparison (EU/UK/ZA/ZW). Binding legal requirements vs educational guidance must be distinguished per jurisdiction.

### C. Industrial equipment manufacturers
- **Schneider Electric**: Electrical Installation Guide (IEC-aligned practical guidance) verified as major manufacturer resource; **proprietary/restricted** for reuse (reference/link/category C).
- **Fluke**: Electrical Measurement Safety online course (free, registration) and safety resources verified; high practical relevance for test instrument safety but **proprietary terms**.
- **Gaps:** Direct, verified acquisition of installation manuals, datasheets, troubleshooting guides, and training for Siemens, ABB, Eaton, Rockwell, Danfoss, WEG, Phoenix Contact, Omron with exact document refs and licensing. Manufacturer terms often restrict redistribution.

### D. Standards and engineering methods
- **IEC/EN/BS standards** (e.g., IEC 60364, 60947, 60034, 60204-1): relevant to design, equipment, machines, and machinery safety. **Texts typically require licensed/paid access**. Vector must not reproduce clauses/limits; use public explanations and teach principles.
- **Gaps:** Map specific standards to modules, identify official public summaries/guidance, and define “standards-based reasoning” content boundaries.

### E. Vocational and industrial training
- **City & Guilds** electrotechnical qualifications (e.g., 2365/5357) identified in search results as competency/qualification structures; detailed syllabi/outcomes and licensing/access require deeper verification.
- **Gaps:** Verified curricula/outcomes for European VET frameworks, South African QCTO, Zimbabwean polytechnics/apprenticeships, mining/manufacturing maintenance training.

### F. Interactive learning and simulation
- **Falstad Circuit Simulator**: verified browser/offline simulator; educational for circuit behavior visualization. Source commonly stated as GPL-2.0 in ecosystem, but exact repository license file should be confirmed before integration/redistribution (**partially verified**).
- **PhET Circuit Construction Kit**: verified platform; **licensing/version-dependent**. PhET historical licensing page states HTML simulations published prior to 2026-03-29 were under CC BY 4.0; newer versions/terms differ — per-simulation/version verification required.
- **OpenPLC v3**: verified open-source PLC runtime (GPL-3.0) but repository marked **archived/EOL** (v4 successor exists) — useful reference for automation/control learning with status caveats.
- **Gaps:** Evaluate Tinkercad Circuits terms, OpenPLC v4/current docs, and suitability for industrial fault diagnosis (most basic simulators are conceptual, not industrial-grade).

## 3. Licensing and reuse (expanded classification)
- **Category A (reusable, conditions apply):** MIT OCW and LibreTexts Fiore (DC/AC) under CC BY-NC-SA 4.0; OpenPLC v3 under GPL-3.0; PhET historical simulations under CC BY 4.0 where version/date qualifies (verify per simulation); IEC 60364 Wikipedia overview under CC BY-SA 4.0 (orientation only, not standard text). Attribution/NC/SA or GPL/share-alike obligations apply as relevant.
- **Category B (reference/link/verify):** US/UK government guidance and pages where open-government/public terms are likely but document-specific notices must be confirmed (OSHA, HSE HSR25/HSG85); Electrical Safety First free-download guides (copyright/terms to verify); Falstad license file confirmation pending.
- **Category C (commercial/proprietary):** Schneider Installation Guide and Schneider Electric University, Fluke course, IET/BSI standards/publications, Siemens SITRAIN portfolio — link/reference only unless permission obtained.

## 4. Implications for Vector curriculum/product
- Strong, licensable foundations exist for **DC circuit theory and conceptual labs** (OER). Safety can be grounded in **authoritative guidance** with careful jurisdictional framing.
- **Industrial realism** (equipment manuals, standards, maintenance procedures, complex diagnostics) depends heavily on **reference-only/proprietary** materials and/or original content creation with expert review.
- Scenario-based learning must progressively disclose evidence, require reasoning, and enforce safety boundaries (simulation vs real work).

## 5. Evidence and limitations
- All entries in the register include source URLs and verification/acquisition status. No standards clauses, proprietary content, or unverified programme details are fabricated.
- This report reflects an **expanded batch (100 sources)**; minimum target of 100 met. Further expansion to 150 is possible but not required. Continued verification of per-document terms, manufacturer document-level indexes, and jurisdictional safety/legal mapping remains ongoing. See `VECTOR_SOURCE_GAPS.md` and `VECTOR_PROGRESS_REGISTER.md`.