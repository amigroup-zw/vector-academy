# Vector — Content Studio Requirements

**Status:** Phase 4 deliverable.

## 1. Purpose

A professional publishing and engineering documentation environment for developing and maintaining Vector's educational content. Separate from the learner interface. Never mix authoring controls into the learner UI.

## 2. Required capabilities

- **Curriculum explorer:** manage curriculum structure (modules, lessons, prerequisites).
- **Learning pathway editor:** create and arrange learning pathways.
- **Course editor:** create/modify courses (metadata, outcomes, modules).
- **Module editor:** structure modules and lessons.
- **Lesson editor:** create structured lessons (content, outcomes, knowledge checks, labs).
- **Resource repository:** manage acquired educational resources (source, author, edition, licence).
- **Resource importer:** import authorised external resources.
- **Source verification:** verify authorship, origin, provenance.
- **Licensing review:** review usage and redistribution permissions.
- **Scenario builder:** create practical engineering scenarios (circuit, fault, assessment, model solution).
- **Scenario evidence editor:** configure progressive evidence disclosure.
- **Assessment builder:** build knowledge and practical assessments.
- **Question bank:** manage reusable questions.
- **Media/diagram library:** manage supporting media.
- **Content preview:** preview learner-facing content.
- **Technical review:** technical approval workflow.
- **Publication management:** approve, publish, version content.

## 3. Editing workspace layout

- Left: navigation tree.
- Centre: main content editor.
- Right: properties and metadata.
- Top: version, review and publication status.

## 4. Content integrity

- All technical claims verified; references recorded with edition/date/licence.
- Technical review workflow before publication.
- Versioning and change history.
- No invented citations, standard clauses, or measured data.

## 5. Implementation status

Not implemented. This is a future phase (Phase 4+). The current release has no content studio; content is authored as JSON files in `content/`.