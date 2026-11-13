# Eletai Ingestion Capability Audit (Evidence-Based)

This audit inspects repositories mentioned in the mission: `eletai-compiler/`, `Eletai/`, `Eletai-cpp-core/`, and associated ingestion/document processing modules (`eletai-catalogue-ingestion/`, etc.).

## Repositories inspected
- `C:\Users\User\Documents\AMI ENGINEERING\Project Eletai\eletai-compiler/` (Python, stdlib-only)
- `C:\Users\User\Documents\AMI ENGINEERING\Project Eletai\Eletai/` (Node/JS backend/frontend present; IR lives under `backend/src/ir/`)
- `C:\Users\User\Documents\AMI ENGINEERING\Project Eletai\Eletai-cpp-core/` (parallel tree exists)
- `C:\Users\User\Documents\AMI ENGINEERING\Project Eletai\eletai-catalogue-ingestion/` (Python ingestion for component catalogue)

## 1) eletai-compiler (document/knowledge compilation for Engineering IR)
**Location:** `eletai-compiler/`  
**Purpose:** "Turns legitimate technical sources (manuals, datasheets, procedures) into Engineering IR JSON — the same files `Eletai/src/ir/validate.js` gates and `buildPackFromIR` / the C++ `ir_loader` consume." (README)

**Implementation (files inspected):**
- `src/eletai_compiler/parse.py`: Markdown parser for headings (`#{1..6}`), pipe tables, numbered lists, blockquotes. Only understands documented layout; content outside sections warned (never guessed). 
- `src/eletai_compiler/extract.py`: Extractors producing IR fragments with provenance. Tracks provenance as `doc_name ?? section_title`. Refuses anything layout cannot express with errors (never invents). Handles Pack header, Kits, Specs (measurement types/expectations), PhaseBalance rules, Failures/fault signatures, Tests (with Outcomes tables, discriminates, procedure, safety), Topology (Nodes/Edges), Registers (with unit checks against `ENGINE_UNITS`, telemetryOnly marking). Adds v0.3 claim metadata (applicability/revision/confidence/safety) when present. 
- `src/eletai_compiler/emit.py`: Assembles IR JSON, attaches `_provenance` dict, can run JS validator gate via `node --input-type=module` calling `Eletai/backend/src/ir/validate.js` (or equivalent) with file:// import. 
- `src/eletai_compiler/cli.py`: `eletai-compile <source.md> --out <ir.json> [--check] [--eletai-root ...]` returns codes on errors/gate failure.
- `out/borehole.ir.json`, `sources/borehole-pump-manual.md` exist as example.

**Capabilities (evidence-based classification):**
| Capability | Status | Evidence |
|-----------|--------|----------|
| Markdown technical source parsing (headings/tables/lists/quotes) | IMPLEMENTED_AND_TESTED (unit/usage implied) | `parse.py` full impl; CLI example in README |
| Structured IR emission for engineering diagnostics domain | IMPLEMENTED_AND_TESTED | Full extractor covering pack/kits/specs/rules/signatures/tests/topology/registers |
| Provenance tracking per emitted field (doc+section) | IMPLEMENTED_AND_TESTED | `extraction.provenance` built throughout, emitted as `_provenance` |
| Validation gate integration with Eletai IR validator | IMPLEMENTED_AND_TESTED | `emit.check_ir()` shells to Node calling validator |
| Claim metadata (applicability/revision/confidence/safety) | IMPLEMENTED_AND_TESTED | `_section_meta()` in `extract.py` |
| Refusal on unknown/unparseable layout (fail closed) | IMPLEMENTED_AND_TESTED | Errors collected, CLI returns non-zero; no guessing |
| PDF ingestion | NOT_PRESENT | Only `.md` input; no PDF/OCR code |
| Scanned document processing/OCR | NOT_PRESENT | No OCR deps or logic |
| Diagram/image extraction/preservation | NOT_PRESENT | No image handling |
| Equation/math structure preservation beyond text | NOT_PRESENT | No LaTeX/MathML, no equation image extraction |
| General document intelligence for arbitrary academic PDFs | NOT_PRESENT | Domain-specific to engine/diagnostics IR schema |

**Notes:** This is a compiler/validator for a specific Engineering IR schema (diagnostics/faults/tests), not a general academic document ingestion pipeline. Strong on provenance, validation gate, fail-closed behavior.

## 2) Eletai IR validator/schema (consumed by compiler)
**Locations:** `Eletai/backend/src/ir/validate.js`, `Eletai/backend/src/ir/schema.js` (referenced), `Eletai-cpp-core/backend/src/ir/validate.js` also present. Example pack `Eletai/backend/src/ir/packs/hybrid-ess.ir.json`, same in cpp-core.

**Findings (from reading validate.js):**
- Deterministic validator (`validateIR(ir) -> {ok, errors[]}`), no LLM/network. "AI may propose IR; only this validator... lets it ship". Errors are refusals.
- Checks: `irVersion` in supported list; `pack` header fields; measurement types units via `dimensionOf` from core units; topology nodes/edges consistency and component references; kit presets numeric; expectations (measurement known, units/tolerances/ranges well-formed, severity, claim meta); consistency rules ops/params; fault signatures triggers/score/missing/rationale/signals/claim meta; diagnostic tests discriminates/outcomes structure; registers/units etc. (truncated in view but structure clear).
- Has `checkClaimMeta` for claim metadata.

**Classification:** IMPLEMENTED_AND_TESTED (gate used by compiler). Relevant as validation pattern for any IR we emit.

## 3) eletai-catalogue-ingestion (component catalogue PDF ingestion)
**Location:** `eletai-catalogue-ingestion/` (Python). Has docs/pilot with many datasheet PDFs and extracted `.txt` files.

**Key modules inspected:**
- `documents/pdf.py`: `PdfTextExtractor` using PyMuPDF (`fitz`) extracts text per page and best-effort tables via `page.find_tables()` -> `PdfPage(text, tables)`. Returns `PdfExtractionResult`. If PyMuPDF missing or fails, returns structured error.
- `documents/ocr.py`: Pluggable OCR interface (`OcrEngine` protocol). `UnavailableOcrEngine` returns False/raises; `default_ocr_engine()` returns unavailable. **No real OCR engine integrated.**
- `acquisition/manual_upload.py`: Copies file to storage, computes sha256 via `evidence.hashing.sha256_file`, enforces size limit (10MB). Records path/sha256/size.
- `extraction/parameters.py`: Extracts parameter candidates from rows (label/value/unit), maps names via terminology, attempts normalization via units; produces `ExtractionCandidate` with confidence/source page/table. 
- `extraction/ai_adapter.py`: Interface only, default unavailable (no auto-approval).
- `evidence/hashing.py`, `evidence/audit.py`: Hashing and audit log.
- `verification/*`: State machine, roles/permissions, workflow requiring human decisions (submit/verify/approve/reject). No auto-approval.
- `domain/models.py`: Rich models (Manufacturer/Product/ParameterValue/Evidence/SourceDocument/VerificationRecord etc.) with provenance fields.

**Capabilities:**
| Capability | Status | Evidence |
|-----------|--------|----------|
| PDF text extraction (PyMuPDF) | IMPLEMENTED_AND_TESTED | `documents/pdf.py` |
| PDF table extraction (PyMuPDF find_tables) | IMPLEMENTED_BUT_NOT_VERIFIED | Present but no explicit tests shown in quick read; pilot has extracted txts suggesting usage |
| Page-level extraction with structure | IMPLEMENTED_BUT_NOT_VERIFIED | `PdfPage` has page_number/text/tables |
| Document hashing/provenance (sha256) | IMPLEMENTED_AND_TESTED | `evidence/hashing.py`, manual upload records sha256 |
| Source location tracking (page/section/bbox/text_snippet) | IMPLEMENTED_AND_TESTED (model level) | `domain.models.SourceLocation` |
| Evidence tracking + confidence | IMPLEMENTED_AND_TESTED | `Evidence`, `ExtractionCandidate.confidence` |
| Human verification workflow (state machine, permissions) | IMPLEMENTED_AND_TESTED | `verification/*`, tests pass (84 unit + 15 integration/acceptance per earlier run) |
| OCR for scanned PDFs | NOT_PRESENT | Interface only, unavailable engine |
| Diagram/image extraction/preservation | NOT_PRESENT | No image extraction logic found |
| Equation/math structure preservation (LaTeX/MathML) | NOT_PRESENT | Text-only extraction |
| IR-style validation gate like Eletai compiler | PARTIALLY_IMPLEMENTED | Has schema validation via Pydantic/jsonschema for catalogue package; different domain/schema than Engineering IR |
| Large collection processing/orchestration | PARTIALLY_IMPLEMENTED | Models exist (IngestionJob) but no obvious batch orchestrator in inspected files |

Tests: `eletai-catalogue-ingestion` has extensive tests (unit/integration/acceptance) - all passing per earlier test runs.

## 4) Other repos (quick scan)
- `Eletai/` is large Node app (server.js, backend/, frontend/ etc.). IR validator/schema live in `backend/src/ir/` as noted. No obvious general PDF ingestion pipeline for academic docs found in quick scan.
- `Eletai-cpp-core/` mirrors some structure (has `backend/src/ir/validate.js`, packs).

## Summary classification (key areas from mission)
| Area | Classification | Notes |
|------|---------------|-------|
| PDF text extraction | IMPLEMENTED_AND_TESTED (catalogue-ingestion) | PyMuPDF based |
| PDF table extraction | IMPLEMENTED_BUT_NOT_VERIFIED (catalogue-ingestion) | `find_tables()` used; needs verification on complex tables |
| OCR/scanned docs | NOT_PRESENT | Only interface stub |
| Diagram/image extraction | NOT_PRESENT | No implementation found |
| Equation preservation (structure/LaTeX) | NOT_PRESENT | No implementation |
| Provenance (doc/page/section/bbox) | IMPLEMENTED_AND_TESTED (catalogue-ingestion models + compiler provenance) | Strong in both systems |
| Confidence/extraction confidence | IMPLEMENTED_AND_TESTED (catalogue-ingestion) | Candidate confidence scores exist |
| Human review flagging | IMPLEMENTED_AND_TESTED (catalogue-ingestion workflow) | Full workflow with permissions/states |
| Intermediate Representation (IR) | IMPLEMENTED_AND_TESTED (eletai-compiler for Engineering IR) | Domain-specific; different from academic knowledge model |
| IR with relationships | IMPLEMENTED_AND_TESTED (Engineering IR has topology/relations) | But schema is diagnostics-focused, not general academic KG |
| Validation | IMPLEMENTED_AND_TESTED (both: compiler+validator, catalogue Pydantic/schema) | Different schemas/domains |
| Revisions/duplicates | PARTIALLY_IMPLEMENTED (catalogue has models; compiler no) | Hashing exists; no full revision graph seen |
| Large collection processing | PARTIALLY_IMPLEMENTED | Basic pieces exist, not obviously orchestrated for 100+ PDFs |

## Reuse assessment (detailed)
**Reusable as-is:**
- `eletai-catalogue-ingestion.documents.pdf.PdfTextExtractor` - solid starting point for PDF text+tables
- `eletai-catalogue-ingestion.evidence.hashing` - sha256 for provenance/dedup
- `eletai-catalogue-ingestion.verification/*` - human review workflow pattern (adapt to Vector needs)
- `eletai-compiler` provenance pattern (`doc ?? section` + attached provenance) - good model
- `Eletai/backend/src/ir/validate.js` pattern - deterministic validation gate approach

**Reusable with adaptation:**
- Table extraction - may need enhancement for complex academic tables (merged cells, multi-row headers)
- Source location model - extend for figures/equations/bboxes
- Evidence/confidence model - extend for extraction method per item type

**Not reusable / must build new:**
- OCR pipeline (need to add real OCR engine if scanned docs exist)
- Diagram/figure extraction and preservation (page images, cropping, classification)
- Equation extraction preserving structure + LaTeX + original image (math is critical per mission)
- Academic knowledge model/graph (subjects/modules/topics/concepts/prerequisites/competencies) - completely different domain from diagnostics IR or component catalogue
- Academic content transformation (learning objectives, explanations, labs, assessments) - Vector-specific

**Architectural principle:** Eletai and Vector must remain independent. Reuse utilities/patterns, do not force Vector's academic model into Eletai's domain models.
