# VECTOR Progress Register

**Date:** 2026-11-12 (Phase 3 update)

## 1. Phase status

| Item | Status | Evidence / Notes |
|---|---|---|
| Existing project audit (VP-001/VP-002) | **Verified and completed** | Engine, PWA shell, course/lab prototype, schemas, 33 tests passing at audit time; preserved as foundation. |
| Initial execution plan | **Verified and completed** | `research/VECTOR_INITIAL_EXECUTION_PLAN.md` |
| Phase 1 source discovery (broad, all categories) | **Completed at 100 unique sources (not exhaustive)** | Register deduplicated: exact/near-duplicate rows replaced with distinct verified sources (MIT 6.685/6.622/18.03, OpenStax Calculus, IEC 61010-1, IEC 61850, IEC 62443, WorkSafe NZ, ESCO, EQF). Status mix: 49 “Verified”, 15 “Verified (portal)”, remainder partial/qualified. |
| `VECTOR_SOURCE_REGISTER.xlsx` / CSV | **Completed at 100 unique entries** | `research/VECTOR_SOURCE_REGISTER.xlsx`, `research/data/VECTOR_SOURCE_REGISTER.csv`; regenerated via `python research/build_registers.py`. |
| `VECTOR_CONTENT_LICENSING_REGISTER.xlsx` / CSV | **Completed at 100 entries; per-document verification ongoing** | 49 Category A (reusable with conditions), 16 Category B (reference/link/verify), 35 Category C (commercial/proprietary). Restricted items require link/reference treatment. |
| `VECTOR_RESEARCH_REPORT.md` | **Completed (Phase 1 summary)** | Findings, categories, licensing implications, limitations. |
| `VECTOR_SOURCE_GAPS.md` | **Completed (updated)** | Coverage gaps and priority actions aligned to 100 unique sources. |
| `VECTOR_COMPETITOR_ANALYSIS.md` | **Partially completed** | Kolibri offline capability and Falstad GPL-2.0 verified; pricing and several platform capabilities remain unverified. |
| Phase 2 curriculum blueprint | **Completed (design baseline)** | `research/VECTOR_CURRICULUM_BLUEPRINT.md`; six levels, 42 modules, 338 proposed hours. |
| Phase 2 learning pathways | **Completed (design baseline)** | `research/VECTOR_LEARNING_PATHWAYS.md`; five defined pathways plus custom/employer cohort. |
| Phase 2 competency framework | **Completed (design baseline)** | `research/VECTOR_COMPETENCY_FRAMEWORK.md`; 50 competencies, P0–P5 proficiency, E1–E5 evidence, safety-critical restrictions. |
| Phase 2 module map | **Completed (design baseline)** | `research/VECTOR_MODULE_MAP.xlsx` + CSV; 42 modules, 71 sources cited, level/source coverage sheets. |
| Phase 2 assessment framework | **Completed (design baseline)** | `research/VECTOR_ASSESSMENT_FRAMEWORK.md`; methods, blueprints, rubrics, safety gate, decision rules, integrity/offline rules. |
| Phase 2 jurisdictional safety/legal matrix | **Partially completed** | `research/VECTOR_JURISDICTIONAL_SAFETY_MATRIX.md`; EU/UK verified at overview level; ZA partial; ZW unverified/blocked. |
| Phase 2 expert/legal review | **Proposed** | Required before content authoring; named technical, safety, educational and jurisdictional reviewers not yet assigned. |
| Phase 3 learning experience/specs/architecture docs | **Completed (design baseline)** | `VECTOR_LEARNING_EXPERIENCE_SPEC.md`, `VECTOR_SCENARIO_ENGINE_SPEC.md`, `VECTOR_OFFLINE_ARCHITECTURE_SPEC.md`, `VECTOR_INTEGRATION_SPEC.md`, `VECTOR_PLATFORM_SPEC.md`; review not started. One VP-002 gap (lab session resume) was implemented alongside the design work. |
| Phase 3 expert/accessibility/security review | **Proposed** | Required before implementation; named reviewers not assigned. |
| Phase 4 first complete pathway | **Proposed** | Not started; recommended vertical slice FND-01 + FND-05 + SAF-01/02 + DIA-01. |
| Phase 5 implementation roadmap proposal | **Proposed** | Not started; requires prior phase review. |

## 2. VP-002 acceptance gaps (separate from Phase 2)

| Gap | Status | Notes |
|---|---|---|
| Formal airplane-mode end-to-end evidence/screenshots | **Completed (server-unreachable variant)** | `docs/evidence/airplane-mode-2026-11-12/README.md`: shell + lab + attempt history loaded with server down; SW controlled; 6 precache entries; no console errors. True OS airplane mode not toggled (limitation noted). |
| Lab session resume across reload | **Implemented and verified** | `src/views/labLamp.ts` persists circuit, faults, safety state/events, attempt log/measurements and UI selections to IndexedDB; resume is gated by scenario version and in-progress status via `src/sessionPolicy.ts` (5 tests). End-to-end reload verified in `docs/evidence/airplane-mode-2026-11-12/README.md` (notice shown, state/score/notes restored). |
| “Download” semantics | **Documented** | “Download” means install bundled content locally; no remote fetch at runtime. See `VECTOR_OFFLINE_ARCHITECTURE_SPEC.md` §6.1/§6.4. |
| Learner-journey evidence | **Open** | Capture representative journeys for foundation and maintenance pathways. |

## 3. Verification and access blockers

| Item | Status | Notes |
|---|---|---|
| Full IEC/BS/EN/SANS standard texts | **Blocked** | Paid/restricted; clause reproduction prohibited. Public overviews used for orientation only. |
| Manufacturer document-level references and redistribution permissions | **Blocked/partial** | Portal-level references available; exact document numbers/terms largely restricted or unverified. |
| Falstad `circuitjs1` exact repository LICENSE file | **Verified** | GPL-2.0 confirmed in `circuitjs1` repository `COPYING.txt` and GitHub GPL-2.0 license badge; copyleft obligations apply if integrated/redistributed. |
| ESF/HSE per-document reuse notices | **Open** | HSE site states OGL v3.0 except where stated; confirm each PDF notice. ESF terms to verify. |
| PhET per-simulation/version terms | **Open** | Historical CC BY 4.0 applies only to qualifying versions; verify before packaging. |
| Tinkercad full terms/offline suitability | **Open** | Autodesk proprietary/cloud-only; link/reference only unless terms allow otherwise. |
| QCTO official qualification documents | **Partially verified** | Secondary/portal sources only; official QCTO documents needed. |
| Zimbabwe legal/regulatory texts | **Unverified/blocked** | Factories and Works Act and NSSA guidance not confirmed; local expert review required. |
| South African electrical regulations current text | **Partially verified** | OHS Act verified via secondary + official link; regulations listed but current consolidated texts not opened. |
| BS 7671 current edition/amendment | **Open** | Commercial standard; confirm edition/amendment and IET guidance terms. |

## 4. Next actions

1. **Review Phase 2 design set** with a licensed electrical practitioner, an educator and a safety reviewer.
2. **Assign jurisdictional review owners** for the launch profiles (proposed UK + ZA first, with EU/ZW awareness).
3. **Close the VP-002 evidence gaps** (airplane mode, lab resume, download semantics) before claiming offline readiness.
4. **Author the first vertical slice** (recommended: FND-01 + FND-05 + SAF-01/02 + DIA-01) to test the blueprint against real content.
5. **Build the assessment evidence model** (attempt record → competency record → export) and validate it offline.
6. **Continue targeted verification** of restricted standards, manufacturer documents, QCTO/ZW sources and per-document licences.
7. **Deepen competitor analysis** with verified pricing, syllabus and offline capability evidence where accessible.
8. **Define the Phase 3 entry review** and acceptance criteria before starting learning-experience/architecture work.

## 5. Status legend

- **Verified** — confirmed against a primary/official source or a reputable secondary source with an official link.
- **Partially verified** — identity/overview confirmed, but current text, scope or terms are incomplete.
- **Proposed** — design decision or plan not yet validated.
- **Unverified** — referenced but not confirmed; must not be presented as fact.
- **Blocked** — access, cost, permission or legal restriction prevents verification.
