# Vector Knowledge Integration Pipeline (Corrective Design and Implementation)

## Purpose

This document defines how Vector must combine **user-provided learning materials** with **independently researched, credible external knowledge** to produce comprehensive, traceable, original learning content. It addresses gaps identified in `docs/VECTOR_CORRECTION_AUDIT_2026.md`.

## Principles

1. **Uploaded materials are a primary input, not the whole curriculum.** They seed topics, context, and local evidence but do not bound the knowledge model.
2. **Independent external research is required.** Missing topics, shallow explanations, and unverifiable claims must be identified and addressed using credible sources.
3. **Traceability is mandatory.** Every important technical claim must be attributable to a supplied material, an external source, an established principle stated as such, or clearly labeled original synthesis/illustration.
4. **Honesty over completeness.** If sources cannot be retrieved (network, access, copyright), record the limitation and verification status explicitly; never fabricate searches, citations, or results.
5. **Copyright-respecting synthesis.** Produce original explanations, derivations, examples, and activities; do not reproduce substantial portions of proprietary texts.
6. **Separation of epistemic status.** Distinguish established facts, published methods/models, engineering assumptions, illustrative examples, and original Vector explanations (supported by `integrity` fields and provenance records).

## Target workflow

1. **Ingest supplied materials**
   - Inventory files with hashes/metadata (`VECTOR/source_library/`).
   - Extract text/tables/figures/equations where possible (`VECTOR/scripts/extract_text.py`, future OCR/structure extractors).
   - Produce page/section-anchored extracts for citation.

2. **Analyze and model topics**
   - Identify topics, concepts, definitions, equations, procedures, objectives, and prerequisites.
   - Map to curriculum/competency targets (where applicable).

3. **Independent external research**
   - For each topic, consult credible external sources (textbooks, peer-reviewed literature, reputable university materials, standards bodies, manufacturer datasheets/app notes as appropriate).
   - Record for each source: identity, locator (URL/DOI/ISBN/standard no.), access route, access date, retrieval status, what it supports, and limitations.
   - When network access is unavailable, record the attempt/constraint and use only honestly verifiable references (e.g. title-verified textbooks) with explicit status.

4. **Gap analysis and reconciliation**
   - Compare supplied-material coverage against required learning outcomes and external reference models.
   - Produce a gap report: missing topics, insufficient depth, contradictions, outdated/unsupported claims, and required practical/applications coverage.
   - Resolve discrepancies with cited rationale; flag unresolved disagreements for review.

5. **Unified knowledge synthesis**
   - Build a lesson/course plan that integrates supplied evidence and external knowledge.
   - Classify content elements (fact/method/assumption/example/synthesis) and attach supporting sources.

6. **Authoring**
   - Generate original structured content (schemas in `schemas/content.ts`) meeting depth requirements: objectives, prerequisites, foundations, theory, derivations/equations/units, worked examples with intermediate steps, visuals/tables, applications, misconceptions/failure modes, guided and independent exercises, knowledge checks, references/further reading.
   - Include per-lesson provenance: supplied materials used (pages/sections), external sources consulted, original synthesis, and claims requiring verification.

7. **Validation and review**
   - Automated: schema, references, hygiene, structural quality, traceability/provenance presence for corrected workflows (`build/build-courses.mjs`, `build/validate-content.mjs`, tests).
   - Human: subject-matter and (where relevant) legal/safety review before approval; no claim of approval without review records.

8. **Publication and transparency**
   - Publish validated lessons; render provenance, integrity, references, and review status to learners/instructors (`src/ui/lessonBlocks.ts`, lesson view).

## Implemented/introduced artifacts in this correction

| Artifact | Path | Role |
|---|---|---|
| Audit & gap analysis | `docs/VECTOR_CORRECTION_AUDIT_2026.md` | Current-state audit and corrective gaps. |
| Knowledge integration design | `docs/VECTOR_KNOWLEDGE_INTEGRATION_PIPELINE.md` | Pipeline definition (this document). |
| External research log (demonstration) | `research/external/research-log-2026-11-13-diode-foundations.json` | Honest record of retrieval attempts, retrieved sources, unavailable targets, and title-verified references for the diode demo. |
| Topic gap analysis (demonstration) | `research/gap-analysis/semiconductor-diode-gap-analysis.md` | Supplied vs required/external coverage for diode foundations. |
| Schema extensions | `schemas/content.ts` | Richer reference metadata and structured provenance/provenance-report support. |
| Builder/validator updates | `build/build-courses.mjs`, `build/validate-content.mjs` (as applicable) | Provenance-aware quality checks for correction-workflow lessons. |
| Demonstration course & lessons | `content/courses/semiconductor-diode-foundations.json`, `content/lessons/semiconductor-diode-foundations-*.json` | Proof-of-quality rebuilt course integrating supplied and external knowledge. |
| Source provenance report | `docs/SEMICONDUCTOR_DIODE_SOURCE_PROVENANCE_REPORT.md` | Inspectable mapping of supplied/external/synthesized content for the demo. |

## External research capability (current implementation status)

- **Retrieval:** direct HTTP fetch of known reputable sources is possible in this environment when reachable (demonstrated by retrieving Wikipedia and MIT OCW pages on 2026-11-13). General web search was unavailable in this session; some targets returned errors (e.g. 404). All outcomes are recorded in the research log.
- **Registry:** external sources are recorded as structured JSON/metadata with verification status (`retrieved`, `retrieved-landing-page`, `title-verified`, `unavailable`/access constraints) and "supports/limitations" notes.
- **Synthesis rule:** lesson content may use retrieved facts/definitions/models where supported and must label unverifiable specifics, illustrative values, and assumptions explicitly.

## Remaining work (beyond this correction pass)

- Automate topic extraction, claim segmentation, and per-claim citation linkage from uploaded extracts.
- Add a runnable research orchestrator (CLI) that performs search/fetch when configured, caches results, and emits standardized research records.
- Expand extraction to non-PDF/OCR sources and figure/table/equation structure.
- Scale gap analysis across all subjects/courses and require subject-matter review workflows for approval.
- Integrate standards/licensing checks and jurisdictional validation where applicable.