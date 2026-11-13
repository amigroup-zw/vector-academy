# Scale Recommendation

## Prerequisites before scaling
Before processing the entire collection (107 PDFs, ~1800+ pages estimated), the following must be addressed:

### Critical (must fix)
1. **OCR capability** - Many documents may be scanned/mixed. Need real OCR engine integrated (catalogue-ingestion has interface only). Test on scanned pages.
2. **Equation extraction** - Critical for engineering content. Need better math extraction (preserve structure, consider LaTeX/MathML, keep original images). Current plain-text extraction loses some structure.
3. **Figure extraction & classification** - We extract images but don't classify them (circuits, waveforms, diagrams). Need classification logic.
4. **Table extraction validation** - PyMuPDF find_tables works but complex tables need validation.
5. **Inventory completion** - Full inventory must complete with all metadata.

### Important (should have)
1. **Automated validation** - Schema validation for extracted entities
2. **Review workflow UI/process** - For verifying equations, classifying figures, validating extractions
3. **Deduplication** - Handle exact duplicates and revisions
4. **Batch processing pipeline** - Orchestrate extraction across all documents with progress tracking
5. **Quality metrics** - Track extraction confidence, coverage, review status

## Recommended approach for scaling
1. **Phase 1:** Complete inventory, analyze results, identify scanned docs needing OCR
2. **Phase 2:** Add OCR support, improve equation/figure handling
3. **Phase 3:** Process documents in batches by subject, with validation
4. **Phase 4:** Build knowledge graph incrementally, validate relationships
5. **Phase 5:** Only create courses after knowledge is structured and verified

## Architecture recommendations
- Use catalogue-ingestion PDF extraction as base
- Add OCR module with real engine
- Build Vector-specific academic knowledge model (separate from Eletai)
- Implement provenance tracking throughout
- Use validation gates (fail-closed)
- Keep human-in-the-loop for verification
- Content in versioned JSON schemas separate from app code

## Estimated effort
- OCR integration: Medium-High
- Equation handling: High (critical)
- Figure classification: Medium
- Full collection processing: Medium (after infrastructure ready)
- Knowledge structuring: High (requires domain understanding)

## Recommendation
**Do NOT scale to bulk ingestion yet.** Complete inventory first, address OCR and equation handling gaps, then run another pilot on a scanned document to validate, then proceed with controlled batch processing.
