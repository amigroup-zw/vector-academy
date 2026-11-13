# VECTOR Correction Audit and Gap Analysis (2026-11-13)

**Scope:** Audit of how Vector currently ingests, researches, authors, validates, and publishes learning content, performed in response to the "Course Intelligence and Knowledge Integration Correction" directive.

**Status:** Implementation audit + corrective gap analysis. This document is evidence-based from repository inspection; it does not claim capabilities that are not present.

---

## 1. Executive summary

Vector already has a disciplined *publishing* pipeline for internally authored lesson documents (typed schema, build-from-spec, content gate, provenance/review/integrity fields, quarantine of invalid docs, learner-facing integrity record). However, it does **not** yet implement the product requirement stated in the correction directive: **independent external research integrated with user-provided materials into a unified, gap-analysed, source-traceable knowledge architecture.**

Current courses are primarily **spec-authored summaries/paraphrases derived from the uploaded VECTOR source library** (`VECTOR/source_library/` + extracted text in `VECTOR/extraction/`). External references in lessons are mostly bibliographic mentions (e.g. Boylestad, Horowitz & Hill) recorded as `title-verified`/`pending-review`, with no evidence of a performed external research step, no comparison against uploaded material, and no gap-resolution workflow.

**Net effect:** content is structurally consistent but often shallow relative to the required academic/technical depth, and the system cannot honestly claim "combines user-provided and independently sourced knowledge" or "identifies gaps in supplied materials" in its current generation path.

---

## 2. Current architecture (as inspected)

### 2.1 Source material and extraction

| Component | Location | Role | Observed state |
|---|---|---|---|
| Original uploaded library | `VECTOR/source_library/originals/` | User/course materials (PDFs, DOCX, PPTX, images, etc.) | 195 documents inventoried (`VECTOR/source_library/inventory/`), 11 subjects, ~6429 pages (`content/subjects/vector-subjects.json`). |
| Inventory & hashes | `VECTOR/source_library/inventory/document_inventory.json`, `build-subject-register.mjs` output | Identity, SHA-256, subject, page counts | Present; SHA-256 available for library documents. |
| Text extraction | `VECTOR/scripts/extract_text.py`, `VECTOR/extraction/text_index.json`, `VECTOR/extraction/text/**` | Verbatim page text via PyMuPDF `get_text("text")` | 107/195 PDFs extracted (text index); non-PDF and some scans not extracted. Extraction is verbatim text only (no equation/diagram semantic extraction, no table structure recovery, no OCR pipeline evidenced). |
| Pilot extraction/structuring | `VECTOR/pilot/`, `VECTOR/pilot_phase2/` | Earlier structured extraction experiments | Present as artifacts; not integrated into the main build/authoring pipeline. |

**Finding:** ingestion stops at *file inventory + raw text extraction*. It does not produce a unified, queryable knowledge graph of concepts/equations/figures/prerequisites with provenance per item, as envisioned in `VECTOR/documentation/academic_knowledge_architecture.md`.

### 2.2 Authoring and build pipeline

| Component | Location | Role | Observed state |
|---|---|---|---|
| Source register (manual) | `content/authoring/sources.json` | Allow-list of library documents citable by specs; carries SHA-256, verification/access | Manual curation; resolves references in specs. Does **not** include external research sources as first-class researched records. |
| Course specifications | `content/authoring/*.spec.json` | Human-authored structured specs (modules, lessons, blocks, objectives, integrity, refs) | 3 specs present (electronic-components, microcontrollers-embedded, telecommunications-fundamentals). Other shipped courses exist as generated/migrated JSON without specs in `content/authoring/`. |
| Builder | `build/build-courses.mjs` | Compiles specs → `content/courses/*.json` + `content/lessons/*.json`; resolves refs; orders blocks; enforces quality bar | Deterministic and useful, but **no research stage**: no ingestion analysis, no external lookup, no gap comparison, no synthesis step. "Quality gate" checks structural presence (explanation/summary/refs/hints/misconceptions/assessed objectives), not depth, correctness, or completeness against domain knowledge. |
| Content validator | `build/validate-content.mjs` | Schema, referential integrity, quality, hygiene (mojibake) | Strong for consistency/hygiene; cannot validate factual accuracy, depth, or that external research/gaps were addressed. |
| Schemas | `schemas/content.ts`, `schemas/course.ts` | Typed content model (blocks, objectives, references, provenance, review, integrity) | Good foundation. Limitations: provenance is coarse (`origin: authored|migrated`, `requiresReview`, `note`); no claim-level/page-level traceability mapping claims to specific source passages; no distinction between uploaded vs external vs standard sources in a structured registry; no gap-analysis artifact; references lack stable IDs/URLs/DOIs/ISBNs/access dates in a machine-checkable research sense. |
| Migrations | `build/migrations/*.mjs`, `build/enrich-legacy-content.mjs` | Legacy normalization/enrichment | Present; legacy/migrated docs flagged `requiresReview` in many cases (per tests/status docs). |

### 2.3 Application/runtime consumption

| Component | Location | Role |
|---|---|---|
| Content loading/quarantine | `src/data/lessonContent.ts` | Eager-loads `content/lessons/*.json`, validates, quarantines invalid. |
| Published resolution | `src/data/publishedContent.ts` | Serves approved local revisions over published docs (device-local). |
| Rendering | `src/ui/lessonBlocks.ts`, `src/main.ts` | Renders blocks, objectives, integrity record, references, review status; interactive checks, guided calc, experiments, open responses. |
| Programme model | `src/data/program.ts`, `content/subjects/vector-subjects.json` | Course catalogue, pathways, subject register. |
| Labs/engine | `engine/*`, `src/views/lab*.ts` | DC resistive MNA engine, multimeter, safety model, PV model, guided labs; genuine calculations (not hardcoded results) per existing tests/docs. |

**Finding:** runtime is capable of presenting rich structured content and traceability metadata *if authored*, but it has no UI/workflow for research provenance, gap reports, or per-claim source inspection beyond existing reference lists/integrity groups.

### 2.4 Research, standards, and knowledge architecture

| Component | Location | Role | Observed state |
|---|---|---|---|
| Design research docs | `research/VECTOR_*` (blueprint, competency, assessment, etc.) | Programme design baselines | Present but explicitly "design baselines; not implemented/reviewed" in status. Not the same as *per-topic external knowledge research* feeding lesson generation. |
| Academic knowledge architecture | `VECTOR/documentation/academic_knowledge_architecture.md` | Intended knowledge model (entities, status lifecycle, provenance) | **Documented but not implemented** as a working data/authoring pipeline. `VECTOR/academic_knowledge/` is effectively empty of populated knowledge artifacts. |
| External research integration | (none in build path) | Independent discovery/verification of missing knowledge | **Absent.** No network/search/fetch stage, no external source registry with retrieval metadata, no citation verification workflow in automation. |
| Gap analysis | (none) | Compare supplied material vs domain requirements/external sources | **Absent** as a generated/maintained artifact per course/topic. |

---

## 3. How user materials are ingested and used (actual flow)

1. **Upload/library placement:** materials reside in `VECTOR/source_library/originals/` and are inventoried with hashes (`VECTOR/source_library/inventory/*`).
2. **Extraction (partial):** `python VECTOR/scripts/extract_text.py` extracts verbatim PDF text to `VECTOR/extraction/text/` and indexes in `text_index.json` (107 docs). No equation/table/diagram semantic normalization.
3. **Manual registration for authoring:** selected library docs are added to `content/authoring/sources.json` with SHA-256/verification/access metadata.
4. **Manual spec authoring:** a subject expert/author writes `content/authoring/<course>.spec.json` containing lesson prose, blocks, objectives, integrity claims, and references (mostly pointing to registered library docs, sometimes external textbook titles).
5. **Build:** `node build/build-courses.mjs` resolves source refs, orders blocks, enforces structural quality, and emits course/lesson JSON.
6. **Validate/publish:** `npm run content:validate` gates schema/refs/quality/hygiene; app loads and renders, quarantining invalid docs.
7. **Review:** documents carry `review.status`/`requiresReview` (many unreviewed); Content Studio can store approved local revisions in IndexedDB.

**Critical observation:** uploaded materials influence content only insofar as a human author reads them and encodes them into specs. The system does not automatically *identify topics, extract claims, detect gaps, or augment from external knowledge*.

---

## 4. Whether independent external research exists in the implementation

**No, not as an implemented capability in the content-generation pipeline.**

Evidence:
- `build/build-courses.mjs` resolves only `sources.json` entries (uploaded library) or passthrough bibliographic refs; it performs no web/search/fetch, no external corpus consultation, no discrepancy detection.
- No `package.json` scripts or modules for research, crawling, citation fetching, or source verification beyond static fields.
- Lesson provenance/origin does not record external research runs, queries, retrieved sources, or synthesis decisions.
- Existing "external" mentions (textbooks, standards named in text) are static strings with `verified: title-verified`/`pending-review` and no retrieval/access-date/URL/DOI evidence in a research record.

**Conclusion:** the platform cannot currently demonstrate "independently researched, credible external knowledge" as an automated or auditable process; at best it contains manually cited titles.

---

## 5. Why courses became shallow

1. **Source-bound authoring without augmentation:** specs are authored from a limited set of lecture PDFs/labs; there is no step that asks "what essential domain knowledge is missing?" (e.g. fuller semiconductor physics, derivations, device models, standards context, industrial failure modes) and fills it from credible external sources.
2. **Structural quality mistaken for pedagogical depth:** the builder's quality gate requires presence of certain block types (explanation, summary, questionSet, openResponse, references, hints, misconceptions, competency evidence) but not *sufficiency* (length/rigor of derivation, number/variety of worked examples, breadth of applications, depth of exercises, completeness of prerequisite chain).
3. **Template-like spec patterns:** authored lessons tend to follow a compact pattern (~3 short explanation paragraphs, 1-2 equations, 1 worked example, 1 misconception block, ~2 MCQs, 1 open response). This satisfies the gate but not "comprehensive, academically rigorous" lessons.
4. **No gap analysis or coverage model:** no mapping from learning objectives/competencies to required subtopics against a reference syllabus/textbook/standard, so omissions are invisible.
5. **Weak traceability pressure:** because claims are not required to cite specific source pages/passages (uploaded or external) at fine granularity, authors can summarize loosely without being forced to justify or deepen.
6. **Extraction limits not compensated:** 88/195 documents lack extracted text and many are non-PDF/scanned; without an external research/compensation path, those topics remain underdeveloped or absent.
7. **Unreviewed status normalized:** `requiresReview: true` / `status: unreviewed` across content reduces pressure to reach publishable academic quality.

---

## 6. Missing functionality in the content-generation pipeline

### 6.1 Knowledge ingestion & understanding (missing/incomplete)
- Semantic extraction of concepts, definitions, equations (with variables/units/assumptions), figures/tables, procedures, and page-level anchors from uploaded materials.
- Topic/objective identification and prerequisite graph extraction.
- Unified internal representation linking extracted items to source passages (the `academic_knowledge_architecture.md` model is unimplemented).

### 6.2 External research & verification (missing)
- A **research capability** that can: (a) query/fetch external sources over the network when available, (b) record queries, retrieval timestamps, URLs/identifiers, excerpts/summaries, and access status, (c) operate in an explicit offline/degraded mode with honest reporting when network/sources are unavailable.
- Curated/allow-listed credible source classes (textbooks, peer-reviewed, standards bodies, manufacturer datasheets/app notes, reputable university materials) and a way to attach them as verified records.
- Claim verification workflow and distinction between established fact, published method, engineering assumption, illustrative example, and original synthesis.

### 6.3 Gap analysis & reconciliation (missing)
- Comparison of uploaded-material coverage against external/domain reference outlines to produce a **gap report** (missing topics, shallow areas, contradictions, outdated/unsupported claims).
- Discrepancy resolution records with cited rationale.

### 6.4 Authoring & synthesis (insufficient)
- Generation/authoring workflow that produces *original* comprehensive lessons meeting the required depth template (objectives, prerequisites, foundations, theory, derivations/equations/units, worked examples with intermediate steps, visuals/tables, applications, misconceptions/failure modes, guided + independent exercises, knowledge checks, references/further reading) while respecting copyright (no wholesale reproduction).
- Enforcement of depth/coverage metrics, not just block presence.

### 6.5 Provenance & transparency (insufficient)
- Per-lesson (and preferably per-claim/block) provenance showing: supplied materials used (with pages/sections), external sources consulted (with identifiers/access dates/verification), original Vector synthesis, and claims requiring further verification.
- Learner/instructor-inspectable provenance view beyond a flat reference list.

### 6.6 Validation & assessment quality (insufficient)
- Automated checks for citation traceability, reference completeness, objective coverage quality, and presence of derivations/examples where applicable.
- Assessments/exercises that go beyond a couple of MCQs + one open response per lesson (guided + independent problem-solving, practical activities tied to real calculations where appropriate).

---

## 7. Gap analysis (requirements vs current state)

| Requirement | Current state | Gap | Priority |
|---|---|---|---|
| Combine uploaded materials + independent external research | Uploaded materials only (manual); external refs are static titles | No research pipeline/registry/integration | Critical |
| Identify gaps/contradictions in supplied materials | None | No gap analysis artifacts or process | Critical |
| Traceable claims to sources (pages/sections) | Doc-level refs + SHA-256 on source docs; weak page/claim linkage | Fine-grained traceability missing | Critical |
| Comprehensive lesson depth (all required sections) | Structural minimum met; content shallow | Depth/coverage authoring + enforcement missing | Critical |
| Distinguish fact/method/assumption/example/original synthesis | Partial (`integrity` groups) but coarse and not enforced per-claim | Richer epistemic labeling needed | High |
| Honest handling of unavailable sources/network | N/A (no network research attempted) | Must be explicit in any new capability | Critical (compliance) |
| External research standards & no fabricated citations | No research performed; risk of unverified title-only refs | Verification records, access dates, no fabrication | Critical |
| Rebuilt representative course proving quality | Not done | Demo course/lessons required | Critical |

---

## 8. Corrective implementation plan (executed/planned in this workspace)

1. **Document** this audit and gap analysis (this file) and a knowledge-integration/provenance design.
2. **Implement/record an external research capability**: machine-readable external source records and a research-run log; perform real web retrieval where possible in this environment and record results honestly (including failures/unavailability) — no fabricated searches or citations.
3. **Extend content/provenance model** (additive, backward-compatible where feasible) to represent uploaded vs external sources, per-lesson source contributions, synthesis notes, and verification status; update rendering/validation to surface it.
4. **Produce a gap analysis artifact** for the selected representative topic/course against uploaded materials and consulted external references.
5. **Rebuild one representative course (demonstration)** as a proof of quality: several fully developed, source-traceable lessons with theory, derivations where applicable, worked examples, diagrams/tables, applications, misconceptions/failure modes, guided and independent exercises, knowledge checks, and transparent provenance — integrating uploaded VECTOR materials and independently consulted external sources.
6. **Add/update automated tests and an independent quality assessment** covering the new pipeline/provenance and content-quality expectations.

---

## 9. Honest limitations and constraints (at audit time)

- **Network/retrieval:** external research depends on network access and reachable sources in this environment; any unavailable source must be recorded as unavailable/unverified rather than fabricated. (Web retrieval was attempted during correction; results are recorded in research artifacts.)
- **Copyright:** only original explanations/summaries and properly attributed references will be produced; no reproduction of full textbooks or proprietary courseware.
- **Extraction coverage:** only 107/195 library documents have extracted text; non-PDF/scanned materials remain a gap unless separately processed.
- **Subject-matter review:** authored/rebuilt content can be made rigorous and traceable but remains *unreviewed* unless a qualified reviewer approves it; the system must not claim approval.
- **Simulation scope:** the Vector Engine remains a DC resistive linear solver (per `ENGINEERING_ASSUMPTIONS.md`/project status); lessons requiring non-linear/transient/AC/optical behavior must use appropriate models, measured reference data, or clearly stated analytical methods rather than claiming engine simulation beyond its capability.

---

## 10. Evidence pointers (key files inspected)

- `README.md`, `PROJECT_STATUS.md`, `TEST_REPORT.md`, `ENGINEERING_ASSUMPTIONS.md`
- `build/build-courses.mjs`, `build/validate-content.mjs`, `build/build-subject-register.mjs`
- `schemas/content.ts`, `schemas/course.ts`
- `content/authoring/sources.json`, `content/authoring/electronic-components.spec.json`
- `content/courses/electronic-components.json`, `content/lessons/electronic-components-cmp-l3.json`, `content/lessons/electronic-components-cmp-l5.json`
- `src/data/lessonContent.ts`, `src/data/publishedContent.ts`, `src/ui/lessonBlocks.ts`, `src/main.ts`, `src/data/program.ts`
- `VECTOR/documentation/academic_knowledge_architecture.md`, `VECTOR/extraction/text_index.json`, extracted texts for PN diodes and non-linear elements lab
- `tests/courses.test.ts`, `engine/*`

*End of audit.*
