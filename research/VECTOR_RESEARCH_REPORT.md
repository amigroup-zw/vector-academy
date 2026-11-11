# VECTOR Research Report (Phase 1 — Initial Discovery)

**Date:** 2026-11-12  
**Status:** Partially completed (initial verified batch). This is not an exhaustive catalogue.

## 1. Scope and method
- Inspected existing Vector project (`vector-learning`): VP-001 engine/lab and VP-002 platform foundation are implemented and reusable (25 automated tests passing at audit time). Research-first mission proceeds without discarding working assets.
- Conducted live web research and opened primary sources to verify titles, publishers, URLs, dates/edition signals, and licensing/terms where visible.
- Compiled an initial **verified source register** (10 sources) in `VECTOR_SOURCE_REGISTER.xlsx/.csv` and licensing register in `VECTOR_CONTENT_LICENSING_REGISTER.xlsx/.csv`.
- Prioritized authoritative OER, safety/regulatory guidance, manufacturer technical education, and simulators relevant to electrical foundations and safe fault-finding.

## 2. Key findings by category

### A. University and open educational resources
- **MIT OpenCourseWare** provides structured EE courses (e.g., *Circuits and Electronics 6.002*, Spring 2007, Prof. Anant Agarwal) with lectures, notes, labs, assignments, exams. **License:** CC BY-NC-SA 4.0 per OCW Terms (verified). Strong for Level 1 foundations; redistribution/modification allowed with attribution, NC, SA.
- **LibreTexts Engineering** hosts open textbooks such as *DC Electrical Circuit Analysis – A Practical Approach* (James M. Fiore), tagged CC BY-NC-SA 4.0 (verified page metadata). Suitable for DC theory, analysis methods, and practice problems.
- **Gaps:** Need broader verified coverage (AC/three-phase, machines, power, measurements/instrumentation, control/automation labs) from complete courses with explicit licenses (Open AGH, European universities, additional open textbooks).

### B. Electrical safety and professional institutions
- **OSHA (US)**: Control of Hazardous Energy (LOTO) topic page and linked standards/guidance verified. Authoritative for hazardous energy control concepts; U.S. regulatory context. Public information but verify per-document reuse terms.
- **HSE (UK)**: *HSR25 – The Electricity at Work Regulations 1989 (Guidance)* third edition (Oct 2015), free PDF available; page states purpose and relevance. UK site content generally under OGL context, but document-specific notice must be confirmed before redistribution.
- **IET/BS 7671**: Current wiring regulations/guidance are authoritative but **commercial/licensed** (not open). Critical for UK installation competence; Vector can teach standards-based reasoning and reference publicly available guidance without reproducing copyrighted clauses.
- **Gaps:** Verified sources needed for ESFI, European safety bodies, South African and Zimbabwean institutions/regulations, and clear jurisdictional comparison (EU/UK/ZA/ZW). Binding legal requirements vs educational guidance must be distinguished per jurisdiction.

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
- **Falstad Circuit Simulator**: verified browser/offline simulator; educational for circuit behavior visualization. Source/license must be confirmed per repository before integration/redistribution.
- **PhET Circuit Construction Kit**: verified platform; **licensing/version-dependent** (historical vs newer terms differ) — per-simulation verification required.
- **OpenPLC v3**: verified open-source PLC runtime (GPL-3.0) but repository marked **archived/EOL** (v4 successor exists) — useful reference for automation/control learning with status caveats.
- **Gaps:** Evaluate Tinkercad Circuits terms, OpenPLC v4/current docs, and suitability for industrial fault diagnosis (most basic simulators are conceptual, not industrial-grade).

## 3. Licensing and reuse (initial classification)
- **Category A (reusable, conditions apply):** MIT OCW and LibreTexts Fiore materials under CC BY-NC-SA 4.0; OpenPLC v3 under GPL-3.0 (verify scope). Attribution/NC/SA or GPL obligations apply.
- **Category B (reference/link/verify):** US/UK government guidance pages and documents where open-government/public terms are likely but document-specific notices must be confirmed.
- **Category C (commercial/proprietary):** Schneider guides, Fluke courses, IET/BSI standards/publications, most manufacturer training — link/reference only unless permission obtained.

## 4. Implications for Vector curriculum/product
- Strong, licensable foundations exist for **DC circuit theory and conceptual labs** (OER). Safety can be grounded in **authoritative guidance** with careful jurisdictional framing.
- **Industrial realism** (equipment manuals, standards, maintenance procedures, complex diagnostics) depends heavily on **reference-only/proprietary** materials and/or original content creation with expert review.
- Scenario-based learning must progressively disclose evidence, require reasoning, and enforce safety boundaries (simulation vs real work).

## 5. Evidence and limitations
- All entries in the register include source URLs and verification status. No standards clauses, proprietary content, or unverified programme details are fabricated.
- This report reflects an **initial batch (10 sources)**; target 100–150 requires continued systematic discovery and verification across all mandated categories and jurisdictions. See `VECTOR_SOURCE_GAPS.md` and `VECTOR_PROGRESS_REGISTER.md`.