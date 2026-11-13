# F. Content and Source Audit

## Content pipeline

- Authoring specs under `content/authoring/`.
- Builder: `build/build-courses.mjs`.
- Output: `content/courses/` and `content/lessons/`.
- Validation: `npm run content:validate`.

The pipeline is a genuine strength. It enforces schema, references, quality and hygiene.

## Source integration

- Courses declare `vector.sourceDocuments` with document IDs, filenames, subjects, SHA-256, pages and usage.
- This provides strong traceability.
- However, source-to-topic mapping is only present in the recent syllabus extension for Electrical Fundamentals.
- Most source integration is at course level, not topic or lesson level.

## Content quality

Strengths:

- Structured lesson blocks.
- Knowledge checks with hints and misconception feedback.
- Guided calculations that recompute from learner input.
- Provenance and review records.
- References and limitation notices.

Weaknesses:

- Not all lessons follow the full reusable lesson architecture.
- Some content is marked `requiresReview`.
- Mobile presentation of content is inconsistent.
- Source synthesis quality cannot be fully verified without reading all 99 lessons.

## Technical accuracy

- Formulas and definitions appear generally sound in sampled content.
- Guided calculations recompute from learner inputs, which is good.
- A full independent technical review of all content was not performed in this audit.

## Conclusion

Content is one of Vector’s strongest areas. The main gaps are topic-level source traceability, consistent lesson architecture and mobile presentation.
