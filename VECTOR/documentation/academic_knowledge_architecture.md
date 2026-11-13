# Vector Academic Knowledge Architecture

This document defines Vector's structured knowledge representation. It distinguishes original source material from interpreted academic knowledge and from newly authored learning content.

## Design principles
- **Source of truth is original material** - never fabricate, always traceable
- **Extraction ≠ verification** - provenance required for all items
- **Separate original vs interpreted vs authored** - clear status tracking
- **Relationships matter** - knowledge graph, not flat text
- **Preserve technical rigor** - equations/units/assumptions/boundary conditions
- **Content separate from app logic** - authorable without code changes
- **Versioned and validated** - human approval required

## Core entities

### Academic hierarchy
- `Subject` - broad domain (e.g., Electronics, Microcontrollers, Telecommunications)
- `Course` - coherent course within subject
- `Module` - major unit of course
- `Topic` - focused topic
- `Subtopic` - granular subtopic
- `LearningObjective` - measurable objective with kind (know/do/prove)

### Knowledge elements
- `Concept` - abstract idea/principle
- `Definition` - precise definition
- `Principle` / `PhysicalLaw` - fundamental principles
- `Equation` - mathematical relationship (with LaTeX, original image, assumptions, variables)
- `Derivation` - step-by-step derivation
- `Assumption` / `BoundaryCondition` - explicit assumptions
- `EngineeringRelationship` - relationships between quantities
- `TechnicalMethod` - procedures/methods
- `Unit` - SI units with dimensional info

### Educational material
- `Explanation` - Vector-authored or interpreted explanation
- `WorkedExample` - step-by-step solved example
- `Exercise` / `Problem` - practice problems
- `Question` / `Answer` / `Solution` / `Hint` - assessment items
- `LaboratoryExperiment` - lab with procedure, measurements, analysis
- `PracticalProcedure` - step-by-step procedure
- `Reference` - bibliographic reference
- `Figure` - preserved original figure with metadata
- `Table` - preserved table structure

### Assessment & competency
- `Assessment` - collection of questions/tasks
- `AssessmentQuestion` - question linked to objectives
- `MarkingCriterion` / `Rubric` - grading criteria
- `Competency` - competency being developed
- `EvidenceRequirement` - what counts as evidence
- `MasteryRequirement` - threshold for mastery

### Provenance (required for extracted items)
- `SourceDocument` - original document (hash, path, metadata, copyright info)
- `SourcePage` - specific page
- `SourceSection` - heading/section
- `OriginalFigure` - extracted figure image reference
- `ExtractionRecord` - method, confidence, timestamp, tool version
- `VerificationRecord` - reviewer, status, notes, timestamp
- `RevisionRelationship` - links between revisions/duplicates

## Knowledge status lifecycle
```
SOURCE_EXTRACTED -> STRUCTURED -> INTERPRETED -> VERIFIED -> AUTHOR_APPROVED -> VECTOR_AUTHORED
```
- `SOURCE_EXTRACTED`: Directly extracted from source, not yet structured
- `STRUCTURED`: Organized into knowledge model entities
- `INTERPRETED`: Understood in context, relationships inferred (requires caution)
- `VERIFIED`: Reviewed against original source by human
- `AUTHOR_APPROVED`: Approved for use in learning content
- `VECTOR_AUTHORED`: Newly created by Vector authors (clearly distinguished from sources)

**Rules:** Extraction ≠ verification. LLM explanation ≠ original source. Inferred prerequisite ≠ established requirement.

## Relationships (knowledge graph)
- `Topic` --REQUIRES--> `Topic` (prerequisite)
- `Concept` --EXPLAINED_BY--> `SourcePassage`
- `Equation` --DESCRIBES--> `EngineeringRelationship`
- `Equation` --REQUIRES--> `Assumption`
- `Exercise` --TESTS--> `LearningObjective`
- `LaboratoryExperiment` --DEMONSTRATES--> `Concept`
- `Assessment` --EVALUATES--> `Competency`
- `Figure` --ILLUSTRATES--> `Concept`
- `Question` --DEPENDS_ON--> `TechnicalMethod`
- `KnowledgeItem` --SUPPORTED_BY--> `SourceDocument` (many-to-many)

## Storage structure (proposed)
```
VECTOR/
├── academic_knowledge/
│   ├── subjects/           # Subject definitions
│   ├── concepts/           # Concepts, definitions, principles
│   ├── equations/          # Equations with LaTeX + images + provenance
│   ├── prerequisites/      # Prerequisite graph (edges)
│   ├── assessments/        # Assessment items
│   ├── figures/            # Figure metadata + references to extracted images
│   ├── tables/             # Preserved table structures
│   └── provenance/         # Extraction/verification records
```

## Content format requirements
- Machine-readable (JSON/structured)
- Versioned (content version + schema version)
- Validated against schemas
- Traceable to sources
- Separates content from presentation/logic
- Supports reuse across courses
- Human approval workflow
- Distinguishes original/authored/interpreted

## Integration with Vector app
Vector already has content schemas (`schemas/content.ts`) for lessons with blocks (explanation, equation, diagram, workedExample, table, experiment, etc.). The academic knowledge graph will feed into these lesson structures while maintaining traceability back to extracted sources.
