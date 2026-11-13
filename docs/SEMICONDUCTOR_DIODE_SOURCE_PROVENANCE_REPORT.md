# Source Provenance Report — Semiconductor Diode Foundations (Demonstration Course)

**Course:** `semiconductor-diode-foundations` (3 lessons: sdf-l1, sdf-l2, sdf-l3)  
**Date:** 2026-11-13  
**Status:** Authored demonstration content, **unreviewed** (pending subject-matter approval).  
**Related artifacts:** `docs/VECTOR_CORRECTION_AUDIT_2026.md`, `docs/VECTOR_KNOWLEDGE_INTEGRATION_PIPELINE.md`, `research/external/research-log-2026-11-13-diode-foundations.json`, `research/gap-analysis/semiconductor-diode-gap-analysis.md`

## 1. Purpose and honesty statement

This report documents how the demonstration course integrates **user-provided (uploaded) VECTOR materials** with **independently consulted external sources**. It distinguishes supplied evidence, external evidence, and original Vector synthesis.

- External research was attempted in this environment on 2026-11-13. **Web search was unavailable** in this session; **direct retrieval succeeded** for some sources (Wikipedia, MIT OCW landing page) and **failed** for at least one target (All About Circuits 404). All outcomes are recorded honestly in `research/external/research-log-2026-11-13-diode-foundations.json`. No searches, retrievals, or citations were fabricated.
- Numerical values in lessons are **illustrative teaching/model values** unless explicitly identified as verified datasheet or measured data. The reference I-V dataset in sdf-l3 is **illustrative** (not an in-environment measurement claim).

## 2. Supplied (uploaded) materials consulted

| Material | Document ID | SHA-256 (full in metadata) | Subject | Pages/sections used (as indexed) | Contribution | Verification |
|---|---|---|---|---|---|---|
| `PN diodes-3.pdf` | DOC-6B84F8297FED | `6b84f8297fedae847b338ad943cb6368e02d0d8b8e20ebe06bed4cb8b1ec7a73` | Electronic Components and Sensors | pp. 2–9, 10, 13–17 (course metadata/pages; extracted text consulted) | PN junction diffusion, depletion formation, forward/reverse bias, qualitative I-V characteristics, parameter/capacitance context, application/rectifier context | Full-text-verified (library extract/index) |
| `05 - Non-linear elements .pdf` | DOC-12F5D4A7B9E6 | `12f5d4a7b9e643db59345bc948b9b37d85561303dd7d814d3aefe798f121762e` | electronics | pp. 1–4 | Shockley equation framing, definitions/objectives for static and dynamic resistance (R_ST, r_d), I-V characterization tasks and measurement-analysis intent | Full-text-verified (library extract/index) |

**Extraction source:** `VECTOR/extraction/text_index.json` and corresponding text files under `VECTOR/extraction/text/` (verbatim page text, PyMuPDF). Originals reside in `VECTOR/source_library/originals/`.

## 3. External sources consulted (independent)

| Source ID | Source | Locator | Accessed | Verification status | Contribution | Limitations |
|---|---|---|---:|---|---|---|
| EXT-WIKI-SHOCKLEY | Wikipedia contributors, *Shockley diode equation* | https://en.wikipedia.org/wiki/Shockley_diode_equation | 2026-11-13 | Retrieved (HTTP 200) | Equation form and terms, thermal voltage V_T=kT/q (~25.85 mV at 300 K), ideality factor meaning/range, model limitations (series resistance, breakdown, dynamics/noise) | Tertiary; used for orientation/cross-check; content may change |
| EXT-MITOCW-6012 | C. Fonstad, *Microelectronic Devices and Circuits* (6.012), Fall 2009 | https://ocw.mit.edu/courses/6-012-microelectronic-devices-and-circuits-fall-2009/ | 2026-11-13 | Retrieved (landing page) | Reputable university-level curriculum scope for junction/device modeling and circuits (context reference) | Only landing page retrieved; no lecture-note quotations |
| EXT-AAC-DIODE-IV | All About Circuits (intended diode characteristic page) | https://www.allaboutcircuits.com/textbook/semiconductors/chpt-3/diode-characteristic-curve/ | 2026-11-13 | Unavailable (404) | None | Retrieval failed; not used as content |
| EXT-SEDRA-SMITH | Sedra & Smith, *Microelectronic Circuits* | (textbook) | — | Title-verified (not retrieved) | Standard diode models, small-signal resistance, applications | Full text not retrieved in session |
| EXT-STREETMAN-BANERJEE | Streetman & Banerjee, *Solid State Electronic Devices* | (textbook) | — | Title-verified | Semiconductor physics, PN junction electrostatics | Not retrieved |
| EXT-BOYLESTAD | Boylestad, *Introductory Circuit Analysis* | (textbook) | — | Title-verified | Circuit/load-line analysis context | Not retrieved |
| EXT-HOROWITZ-HILL | Horowitz & Hill, *The Art of Electronics*, 3rd ed. | (textbook) | — | Title-verified | Practical behavior and non-idealities | Not retrieved |

## 4. Original Vector synthesis (authored content)

The following are **original Vector-authored** explanations, structures, and learning activities (not reproductions of proprietary source text/figures):

- Structured lesson narratives connecting diffusion, space charge, drift, equilibrium, and bias to terminal behavior (sdf-l1).
- Region-by-region interpretation of I-V behavior, parameter meanings, temperature/limitation discussions, and application reasoning (sdf-l2).
- Step-by-step derivation framing for small-signal resistance `r_d ≈ nV_T/I_D` with assumptions and validity limits; comparison of `R_ST` vs `r_d` (sdf-l3).
- Worked examples with intermediate steps and unit checks; guided calculations (including recomputable expressions); illustrative summary tables and conceptual diagrams.
- Illustrative reference I-V dataset and finite-difference/model comparison analysis (teaching data, explicitly labeled).
- Misconceptions, failure modes, practical/industrial application notes, safety/authorization cautions, and diagnostic scenarios.
- Knowledge checks with hints and misconception feedback, open-response prompts with criteria, scenarios, rubric, and competency-evidence mappings.
- Structured provenance reports and traceability statements embedded in each lesson.

## 5. Epistemic labeling (integrity categories)

Each lesson records integrity categories in-document:

- **Established principles:** e.g. diffusion/drift and equilibrium balance at PN junctions; Shockley model form as a standard published model; definitions of R_ST and r_d; V_T=kT/q.
- **Educational models:** depletion approximation, ideal abrupt-junction V_bi relation, steady-state exponential model/region-based interpretation, finite-difference slope estimation, reference-data analysis workflow.
- **Illustrative data:** all numeric worked/guided examples and the reference I-V dataset unless otherwise verified.
- **Manufacturer data:** none claimed.
- **Engineering requirements:** safety/authorization/procedure compliance stated generally; no jurisdiction-specific compliance prescribed.

## 6. Claims requiring further verification / review

- Device-specific parameters (V_bi, I_S, n, V_BR, leakage, capacitances, forward drop at rated conditions) must be verified against specific datasheets or measurements.
- Advanced non-ideal physics (high-level injection, detailed recombination mechanisms, breakdown physics, dynamic recovery) requires deeper sourced treatment and subject-matter review.
- The illustrative reference dataset is not a measured result from this environment.
- All demonstration lessons remain **unreviewed** (`review.status: unreviewed`, `provenance.requiresReview: true`) and require qualified subject-matter approval before being treated as approved instructional content.

## 7. Gap analysis linkage

Gaps identified between supplied materials and required comprehensive coverage — and the actions taken to address them — are documented in `research/gap-analysis/semiconductor-diode-gap-analysis.md` and referenced from each lesson's provenance.

## 8. Per-lesson provenance summary

| Lesson | Supplied materials used | External sources recorded | Synthesis focus |
|---|---|---|---|
| sdf-l1 | DOC-6B84F8297FED (pp. 2–9,10,13–16) | EXT-WIKI-SHOCKLEY (retrieved), EXT-MITOCW-6012 (retrieved landing), EXT-STREETMAN-BANERJEE, EXT-SEDRA-SMITH (title-verified) | Junction formation, depletion/barrier, bias reasoning, V_bi illustrative derivation, diagnostics scenario |
| sdf-l2 | DOC-6B84F8297FED (pp. 6–10,13–17), DOC-12F5D4A7B9E6 (pp. 1–2) | EXT-WIKI-SHOCKLEY (retrieved), EXT-MITOCW-6012 (retrieved landing), EXT-SEDRA-SMITH, EXT-HOROWITZ-HILL (title-verified) | Shockley model use/limits, temperature/region interpretation, rectifier/application reasoning, worked calculations |
| sdf-l3 | DOC-12F5D4A7B9E6 (pp. 1–4), DOC-6B84F8297FED (pp. 6–10,13–16) | EXT-WIKI-SHOCKLEY (retrieved), EXT-MITOCW-6012 (retrieved landing), EXT-SEDRA-SMITH, EXT-BOYLESTAD, EXT-HOROWITZ-HILL (title-verified) | R_ST vs r_d derivation and comparison, illustrative data analysis, fault-aware diagnostics, rubricbed assessment |

*End of report.*
