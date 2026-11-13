# Eletai Reuse Assessment

**Principle:** Reuse common document intelligence infrastructure where appropriate, but do not force Vector's academic knowledge model into Eletai's engineering domain model. Eletai and Vector remain independent products.

## What to reuse (with rationale)

| Component | Source | Reuse | Notes |
|-----------|--------|-------|-------|
| PDF text + table extraction | `eletai-catalogue-ingestion/src/eletai_catalogue/documents/pdf.py` (PyMuPDF) | Yes - as library/util | Proven approach; need to extend for page images, figure extraction, bbox tracking |
| SHA256 hashing | `eletai-catalogue-ingestion/src/eletai_catalogue/evidence/hashing.py` | Yes - as-is/util | Essential for dedup, provenance, integrity |
| Provenance pattern (doc + section reference) | `eletai-compiler/src/eletai_compiler/extract.py` (`_provenance` dict) | Yes - pattern | Extend to include page, bbox/image ref, extraction method, confidence |
| Source location model | `eletai-catalogue-ingestion/src/eletai_catalogue/domain/models.py` (`SourceLocation`) | Yes - adapt | Add figure/equation IDs, region coordinates, page image references |
| Evidence + confidence tracking | `eletai-catalogue-ingestion/src/eletai_catalogue/evidence/*` | Yes - adapt | Good foundation; need per-item-type confidence and review flags |
| Human verification workflow | `eletai-catalogue-ingestion/src/eletai_catalogue/verification/*` | Yes - adapt/pattern | State machine + permissions useful for "extracted/structured/verified/approved" workflow |
| Deterministic validation gate | `eletai-compiler` + `Eletai/backend/src/ir/validate.js` | Yes - pattern | Fail-closed validation is the right approach; write Vector-specific validators |
| Fail-closed extraction (refuse if can't parse) | `eletai-compiler/parse.py`, `extract.py` | Yes - principle | Must apply to equations/diagrams/tables |

## What needs adaptation

| Area | Issue | Adaptation needed |
|------|-------|-------------------|
| Table extraction | Catalogue focuses on component datasheet tables | Handle complex academic tables (merged cells, multi-row headers, units in headers, tables spanning pages) |
| IR schema | Engineering IR is diagnostics/faults/tests/topology focused | Create separate Vector Academic IR/schema; do not import Eletai IR types |
| Provenance granularity | Needs page + bbox + figure/equation refs | Extend models to track figures, equations, procedures separately |
| Confidence/review | Catalogue marks products/params for review | Extend to flag uncertain equations, un-interpretable diagrams, OCR issues |

## What must be built new (Vector-specific)

| Capability | Rationale |
|-----------|-----------|
| OCR integration | `documents/ocr.py` is interface-only/unavailable; need real OCR for scanned PDFs (and measure quality) |
| Diagram/figure extraction & preservation | No image extraction found; need to extract figures, save originals, classify types, track captions/refs |
| Equation extraction with structure | Critical requirement - need LaTeX/MathML where possible, preserve original image, flag ambiguity, no silent correction |
| Academic knowledge model (KG) | Subjects/courses/modules/topics/concepts/prerequisites/competencies/assessments - completely different from diagnostics/component models |
| Content transformation pipeline | Convert extracted knowledge to learning structure (objectives, explanations, worked examples, labs, assessments) |
| Prerequisite graph construction | Academic understanding across documents |
| Laboratory transformation logic | Interactive lab design, simulated vs physical competence distinction |
| Content versioning/approval workflow | Author/reviewer/approver with traceability to sources |

## Coupling rules
- **No imports** between Vector and Eletai domain packages
- **Reuse utilities only** (hashing, PDF text extraction) via copying/adaptation or separate shared utils - but easier to vendor/adapt minimal code to avoid coupling
- **Independent schemas** - Vector defines its own schemas/IR
- **Independent validation** - Vector validators, not Eletai IR validator
- **No changes to Eletai codebase** as per execution rules

## Recommendation
Start with `eletai-catalogue-ingestion` PDF extraction + hashing as base, add OCR, figure/equation handling, and build Vector academic model from scratch. Keep provenance model inspired by both systems.
