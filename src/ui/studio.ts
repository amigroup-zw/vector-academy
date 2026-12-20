// src/ui/studio.ts
// Content Studio — the in-app authoring and technical-review workspace.
//
// A subject-matter reviewer works here without ever opening a JSON file:
//   - browse the curriculum tree (course > module > lesson) with review status
//   - read the lesson exactly as the learner sees it
//   - edit the fields of any block inline, with the learner rendering beside
//   - run the quality checks (objective coverage, references, integrity record)
//   - record a review decision: submit, approve, request changes, revert
//
// Publishing rule: only an APPROVED revision replaces published content. A
// draft is invisible to learners until it has been approved, and the approval
// records who approved it, when, and the note that accompanied the decision.
//
// The studio never invents content and never marks a document reviewed on the
// author's behalf.

import {
  LessonContentDocumentSchema,
  type ContentBlockType,
  type LessonContentDocument,
} from "../../schemas/content";
import { escapeText, renderBlock } from "./lessonBlocks";
import { assessedObjectives, unassessedObjectives } from "../data/lessonContent";
import {
  deleteDraft,
  getDraft,
  getPreferences,
  getReview,
  listDrafts,
  listReviews,
  recordReviewEvent,
  saveDraft,
  setPreference,
  type ContentDraft,
  type ContentReview,
} from "../storage";

// ---------------------------------------------------------------------------
// Field specification
//
// One declarative description per field of every block type. The editor is
// generated from these descriptions, so every block type is editable without
// a bespoke editor — and the coverage test proves no field is missed.
// ---------------------------------------------------------------------------

export interface ItemSpec {
  /** Fields of one item, with paths relative to the item. */
  fields: FieldSpec[];
  /** Field used as the stable identity of an item (e.g. `id`). */
  keyField?: string;
  /** Field used as the visible label of an item. */
  labelField?: string;
}

export type FieldSpec =
  | { kind: "text"; path: string; label: string; hint?: string }
  | { kind: "long"; path: string; label: string; hint?: string }
  | { kind: "number"; path: string; label: string; hint?: string }
  | { kind: "boolean"; path: string; label: string; hint?: string }
  | { kind: "enum"; path: string; label: string; options: readonly string[]; hint?: string }
  | { kind: "stringList"; path: string; label: string; hint?: string }
  | { kind: "numberList"; path: string; label: string; hint?: string }
  | { kind: "objectList"; path: string; label: string; item: ItemSpec; hint?: string }
  | { kind: "matrix"; path: string; label: string; hint?: string }
  | { kind: "record"; path: string; label: string; hint?: string };

const REFERENCE_ITEM_FIELDS: FieldSpec[] = [
  { kind: "text", path: "author", label: "Author" },
  { kind: "text", path: "title", label: "Title" },
  { kind: "text", path: "edition", label: "Edition" },
  { kind: "text", path: "publisher", label: "Publisher" },
  { kind: "text", path: "year", label: "Year" },
  { kind: "text", path: "identifier", label: "Identifier" },
  { kind: "enum", path: "access", label: "Access", options: ["publisher", "open", "library", "manufacturer", "standards-body"] },
  { kind: "enum", path: "verified", label: "Verification", options: ["title-verified", "full-text-verified", "pending-review"] },
  { kind: "long", path: "note", label: "Note" },
];

const LABEL_VALUE_FIELDS: FieldSpec[] = [
  { kind: "text", path: "label", label: "Label" },
  { kind: "text", path: "value", label: "Value" },
];

/** Editable description of every block type. */
export const BLOCK_FIELD_SPECS: Record<ContentBlockType, FieldSpec[]> = {
  explanation: [
    { kind: "text", path: "heading", label: "Heading" },
    { kind: "stringList", path: "paragraphs", label: "Paragraphs" },
    { kind: "stringList", path: "keyPoints", label: "Key points" },
    { kind: "long", path: "note", label: "Note" },
  ],
  terminology: [
    { kind: "text", path: "heading", label: "Heading" },
    {
      kind: "objectList",
      path: "terms",
      label: "Terms",
      item: {
        fields: [
          { kind: "text", path: "term", label: "Term" },
          { kind: "text", path: "symbol", label: "Symbol" },
          { kind: "text", path: "unit", label: "Unit" },
          { kind: "long", path: "meaning", label: "Meaning" },
        ],
        labelField: "term",
      },
    },
  ],
  equation: [
    { kind: "text", path: "heading", label: "Heading" },
    { kind: "text", path: "symbol", label: "Symbol" },
    { kind: "text", path: "expression", label: "Expression" },
    { kind: "text", path: "unit", label: "Unit" },
    { kind: "long", path: "description", label: "Description" },
    { kind: "long", path: "latex", label: "LaTeX (typesetting override)" },
    { kind: "objectList", path: "variables", label: "Variable definitions (Where list)", item: { fields: [{ kind: "text", path: "symbol", label: "Symbol (LaTeX)" }, { kind: "text", path: "name", label: "Name" }, { kind: "text", path: "unit", label: "Unit" }] } },
    { kind: "stringList", path: "related", label: "Equivalent forms (LaTeX)" },
    { kind: "stringList", path: "assumptions", label: "Assumptions" },
    { kind: "enum", path: "kind", label: "Kind", options: ["definition", "relationship", "derivation", "approximation"] },
    { kind: "stringList", path: "steps", label: "Derivation steps" },
  ],
  diagram: [
    { kind: "text", path: "heading", label: "Heading" },
    {
      kind: "enum",
      path: "kind",
      label: "Diagram",
      options: ["solar-geometry", "solar-spectrum", "atmospheric-attenuation", "pv-energy-chain", "irradiance-profile", "ohms-law-analogy", "ohms-law-circuit", "voltage-potential-difference", "superposition-network", "safe-isolation-sequence", "resistance-conductor", "nodal-circuit", "mesh-circuit", "thevenin-circuit", "equivalent-circuit", "phasor-diagram", "waveform", "timing-diagram", "block-diagram", "system-architecture", "electrical-network"],
    },
    { kind: "long", path: "caption", label: "Caption" },
    { kind: "long", path: "description", label: "Description" },
    { kind: "text", path: "state", label: "Instructional state" },
    { kind: "stringList", path: "annotations", label: "Progressive annotations" },
    { kind: "boolean", path: "interactive", label: "Interactive" },
    { kind: "text", path: "schematicId", label: "Schematic" },
    { kind: "objectList", path: "states", label: "Teaching states", item: { fields: [
      { kind: "text", path: "id", label: "Id" },
      { kind: "text", path: "label", label: "Label" },
      { kind: "long", path: "caption", label: "Caption" },
    ], labelField: "label" } },
  ],
  schematic: [
    { kind: "text", path: "heading", label: "Heading" },
    { kind: "text", path: "circuitRef", label: "Canonical circuit id" },
    { kind: "enum", path: "kind", label: "Diagram type", options: ["circuit", "blockDiagram", "equivalentCircuit", "waveform", "graph"] },
    { kind: "long", path: "caption", label: "Caption" },
    { kind: "long", path: "description", label: "Description" },
    { kind: "boolean", path: "executable", label: "Executable model (solver-verified)" },
    { kind: "boolean", path: "interactive", label: "Interactive state reveal" },
    {
      kind: "objectList",
      path: "nodes",
      label: "Nodes",
      item: {
        keyField: "id",
        labelField: "label",
        fields: [
          { kind: "text", path: "id", label: "Id" },
          { kind: "text", path: "label", label: "Label" },
          { kind: "number", path: "x", label: "X" },
          { kind: "number", path: "y", label: "Y" },
          { kind: "boolean", path: "ground", label: "Ground" },
        ],
      },
    },
    {
      kind: "objectList",
      path: "elements",
      label: "Elements",
      item: {
        keyField: "id",
        labelField: "label",
        fields: [
          { kind: "text", path: "id", label: "Id" },
          { kind: "enum", path: "kind", label: "Kind", options: ["resistor", "capacitor", "inductor", "voltageSource", "currentSource", "dependentVoltageSource", "wire"] },
          { kind: "text", path: "label", label: "Label" },
          { kind: "text", path: "value", label: "Value" },
          { kind: "number", path: "numericValue", label: "Numeric value (SI)" },
        ],
      },
    },
    {
      kind: "objectList",
      path: "annotations",
      label: "Annotations",
      item: {
        keyField: "id",
        labelField: "label",
        fields: [
          { kind: "text", path: "id", label: "Id" },
          { kind: "enum", path: "kind", label: "Kind", options: ["nodeVoltage", "nodeLabel", "current", "voltagePolarity", "equation", "note"] },
          { kind: "text", path: "label", label: "Label" },
          { kind: "text", path: "nodeId", label: "Node id" },
          { kind: "text", path: "elementId", label: "Element id" },
          { kind: "number", path: "dx", label: "dx" },
          { kind: "number", path: "dy", label: "dy" },
        ],
      },
    },
    {
      kind: "objectList",
      path: "states",
      label: "Teaching states",
      item: {
        keyField: "id",
        labelField: "label",
        fields: [
          { kind: "text", path: "id", label: "Id" },
          { kind: "text", path: "label", label: "Label" },
          { kind: "long", path: "note", label: "Note" },
        ],
      },
    },
    { kind: "matrix", path: "viewBox", label: "View box [width, height]" },
  ],
  workedExample: [
    { kind: "text", path: "heading", label: "Heading" },
    { kind: "objectList", path: "given", label: "Given", item: { fields: LABEL_VALUE_FIELDS, labelField: "label" } },
    { kind: "long", path: "unknown", label: "Find" },
    { kind: "stringList", path: "method", label: "Method steps" },
    { kind: "long", path: "result", label: "Result" },
    { kind: "long", path: "unitCheck", label: "Unit check" },
    { kind: "stringList", path: "assumptions", label: "Assumptions" },
    { kind: "stringList", path: "limitations", label: "Limitations" },
    { kind: "enum", path: "stages", label: "Instructional stage", options: ["full", "faded", "independent"] },
    { kind: "long", path: "selfExplanationPrompt", label: "Self-explanation prompt" },
  ],
  table: [
    { kind: "text", path: "heading", label: "Heading" },
    { kind: "text", path: "caption", label: "Caption" },
    { kind: "stringList", path: "columns", label: "Columns" },
    { kind: "matrix", path: "rows", label: "Rows" },
    { kind: "text", path: "source", label: "Source" },
    { kind: "boolean", path: "illustrative", label: "Illustrative data (not measured values)" },
  ],
  datasheet: [
    { kind: "text", path: "heading", label: "Heading" },
    { kind: "long", path: "caption", label: "Caption" },
    {
      kind: "objectList",
      path: "rows",
      label: "Rows",
      item: {
        fields: [
          { kind: "text", path: "label", label: "Label" },
          { kind: "text", path: "value", label: "Value" },
          { kind: "long", path: "note", label: "Note" },
        ],
        labelField: "label",
      },
    },
    { kind: "text", path: "source", label: "Source" },
    { kind: "boolean", path: "illustrative", label: "Illustrative extract" },
    { kind: "long", path: "note", label: "Note" },
  ],
  experiment: [
    { kind: "text", path: "heading", label: "Heading" },
    { kind: "enum", path: "kind", label: "Experiment", options: ["irradiance-output"] },
    { kind: "long", path: "prompt", label: "Prompt" },
    { kind: "stringList", path: "instructions", label: "Instructions" },
    { kind: "stringList", path: "observationPrompts", label: "Observation prompts" },
    { kind: "text", path: "labId", label: "Linked laboratory" },
  ],
  simulation: [
    { kind: "text", path: "heading", label: "Heading" },
    { kind: "enum", path: "kind", label: "Simulation", options: ["ohms-law"] },
    { kind: "long", path: "prompt", label: "Prompt" },
    { kind: "stringList", path: "instructions", label: "Instructions" },
    { kind: "stringList", path: "observationPrompts", label: "Observation prompts" },
    {
      kind: "objectList",
      path: "parameters",
      label: "Adjustable parameters",
      item: {
        fields: [
          { kind: "text", path: "key", label: "Key" },
          { kind: "text", path: "label", label: "Label" },
          { kind: "number", path: "min", label: "Minimum" },
          { kind: "number", path: "max", label: "Maximum" },
          { kind: "number", path: "step", label: "Step" },
          { kind: "number", path: "initial", label: "Initial value" },
          { kind: "text", path: "unit", label: "Unit" },
        ],
        keyField: "key",
        labelField: "label",
      },
    },
    { kind: "text", path: "labId", label: "Linked laboratory" },
  ],
  circuit: [
    { kind: "text", path: "heading", label: "Heading" },
    { kind: "long", path: "prompt", label: "Prompt" },
    { kind: "stringList", path: "instructions", label: "Instructions" },
    { kind: "stringList", path: "observationPrompts", label: "Observation prompts" },
    { kind: "text", path: "supply.label", label: "Supply label" },
    { kind: "number", path: "supply.voltage", label: "Supply voltage (V)" },
    { kind: "number", path: "supply.min", label: "Supply minimum (V)" },
    { kind: "number", path: "supply.max", label: "Supply maximum (V)" },
    { kind: "number", path: "supply.step", label: "Supply step (V)" },
    {
      kind: "objectList",
      path: "elements",
      label: "Elements",
      item: {
        fields: [
          { kind: "text", path: "id", label: "Element id" },
          { kind: "text", path: "label", label: "Label" },
          { kind: "enum", path: "role", label: "Role", options: ["upper", "lower", "load"] },
          { kind: "number", path: "resistance", label: "Resistance (Ω)" },
          { kind: "number", path: "min", label: "Minimum (Ω)" },
          { kind: "number", path: "max", label: "Maximum (Ω)" },
          { kind: "number", path: "step", label: "Step (Ω)" },
        ],
        keyField: "id",
        labelField: "label",
      },
    },
    { kind: "boolean", path: "allowOpen", label: "Allow opening the path" },
    { kind: "boolean", path: "allowLoad", label: "Allow connecting a load" },
    { kind: "boolean", path: "showPower", label: "Show power readouts" },
    { kind: "text", path: "labId", label: "Linked laboratory" },
  ],
  guidedCalculation: [
    { kind: "text", path: "heading", label: "Heading" },
    { kind: "long", path: "prompt", label: "Prompt" },
    {
      kind: "objectList",
      path: "inputs",
      label: "Inputs",
      item: {
        fields: [
          { kind: "text", path: "key", label: "Key" },
          { kind: "text", path: "label", label: "Label" },
          { kind: "number", path: "value", label: "Value" },
          { kind: "text", path: "unit", label: "Unit" },
          { kind: "numberList", path: "options", label: "Allowed values" },
        ],
        keyField: "key",
        labelField: "label",
      },
    },
    { kind: "stringList", path: "steps", label: "Method steps" },
    { kind: "long", path: "answer", label: "Model answer" },
    { kind: "number", path: "numericAnswer", label: "Reference numeric answer" },
    { kind: "number", path: "toleranceValue", label: "Tolerance (numeric)" },
    { kind: "text", path: "answerUnit", label: "Answer unit" },
    { kind: "long", path: "tolerance", label: "Tolerance (text)" },
    {
      kind: "long",
      path: "recompute",
      label: "Recompute expression",
      hint: "Arithmetic over the input keys, for example: (vs - vload) / i. When set, the reference answer is recalculated from the learner's own inputs.",
    },
  ],
  questionSet: [
    { kind: "text", path: "heading", label: "Heading" },
    {
      kind: "objectList",
      path: "questions",
      label: "Questions",
      item: {
        fields: [
          { kind: "text", path: "id", label: "Question id" },
          { kind: "long", path: "question", label: "Question" },
          { kind: "stringList", path: "options", label: "Options" },
          { kind: "number", path: "correctIndex", label: "Correct option index (0-based)" },
          { kind: "long", path: "explanation", label: "Explanation" },
          { kind: "stringList", path: "hints", label: "Progressive hints" },
          { kind: "record", path: "misconceptions", label: "Misconception feedback (option index → feedback)" },
          { kind: "stringList", path: "assesses", label: "Assesses objective ids" },
          { kind: "boolean", path: "confidence", label: "Collect confidence rating" },
          { kind: "long", path: "secondTier", label: "Second-tier prompt (why?)" },
        ],
        keyField: "id",
        labelField: "question",
      },
    },
  ],
  openResponse: [
    { kind: "text", path: "heading", label: "Heading" },
    { kind: "long", path: "prompt", label: "Prompt" },
    { kind: "stringList", path: "assesses", label: "Assesses objective ids" },
    { kind: "stringList", path: "criteria", label: "Answer criteria" },
    { kind: "number", path: "minWords", label: "Minimum words" },
  ],
  scenario: [
    { kind: "text", path: "heading", label: "Heading" },
    { kind: "text", path: "title", label: "Title" },
    { kind: "long", path: "context", label: "Context" },
    { kind: "objectList", path: "data", label: "Given data", item: { fields: LABEL_VALUE_FIELDS, labelField: "label" } },
    {
      kind: "objectList",
      path: "tasks",
      label: "Tasks",
      item: {
        fields: [
          { kind: "text", path: "id", label: "Task id" },
          { kind: "long", path: "prompt", label: "Prompt" },
          { kind: "stringList", path: "assesses", label: "Assesses objective ids" },
          { kind: "stringList", path: "guidance", label: "Guidance" },
        ],
        keyField: "id",
        labelField: "prompt",
      },
    },
  ],
  practical: [
    { kind: "text", path: "heading", label: "Heading" },
    { kind: "long", path: "objective", label: "Objective" },
    { kind: "stringList", path: "steps", label: "Steps" },
    { kind: "stringList", path: "safety", label: "Safety notes" },
    { kind: "stringList", path: "evidence", label: "Evidence to record" },
    { kind: "stringList", path: "predictions", label: "Predictions (before measuring)" },
    { kind: "stringList", path: "acceptanceCriteria", label: "Acceptance criteria (pass)" },
    { kind: "text", path: "labId", label: "Linked laboratory" },
  ],
  misconceptions: [
    { kind: "text", path: "heading", label: "Heading" },
    {
      kind: "objectList",
      path: "items",
      label: "Misconceptions",
      item: {
        fields: [
          { kind: "long", path: "claim", label: "Claim" },
          { kind: "long", path: "correction", label: "Correction" },
        ],
        labelField: "claim",
      },
    },
  ],
  references: [
    { kind: "text", path: "heading", label: "Heading" },
    { kind: "objectList", path: "items", label: "References", item: { fields: REFERENCE_ITEM_FIELDS, labelField: "title" } },
  ],
  rubric: [
    { kind: "text", path: "heading", label: "Heading" },
    {
      kind: "objectList",
      path: "criteria",
      label: "Criteria",
      item: {
        fields: [
          { kind: "text", path: "id", label: "Criterion id" },
          { kind: "text", path: "title", label: "Title" },
          { kind: "long", path: "description", label: "Description" },
          {
            kind: "objectList",
            path: "levels",
            label: "Performance levels",
            item: {
              fields: [
                { kind: "text", path: "level", label: "Level" },
                { kind: "long", path: "descriptor", label: "Descriptor" },
              ],
              labelField: "level",
            },
          },
        ],
        keyField: "id",
        labelField: "title",
      },
    },
  ],
  summary: [
    { kind: "text", path: "heading", label: "Heading" },
    { kind: "stringList", path: "points", label: "Points" },
    { kind: "stringList", path: "nextSteps", label: "Next steps" },
  ],
  competencyEvidence: [
    { kind: "text", path: "heading", label: "Heading" },
    {
      kind: "objectList",
      path: "items",
      label: "Evidence records",
      item: {
        fields: [
          { kind: "text", path: "competencyId", label: "Competency id" },
          { kind: "stringList", path: "objectiveIds", label: "Objective ids" },
          { kind: "enum", path: "evidenceType", label: "Evidence type", options: ["knowledge", "simulated", "verified"] },
          { kind: "long", path: "note", label: "Note" },
        ],
        labelField: "competencyId",
      },
    },
  ],
  provenanceReport: [
    { kind: "text", path: "heading", label: "Heading" },
    {
      kind: "objectList",
      path: "suppliedMaterials",
      label: "Supplied materials consulted",
      item: {
        fields: [
          { kind: "text", path: "source", label: "Source" },
          { kind: "text", path: "documentId", label: "Document id" },
          { kind: "text", path: "sha256", label: "SHA-256" },
          { kind: "text", path: "pagesOrSections", label: "Pages or sections" },
          { kind: "long", path: "contribution", label: "Contribution" },
        ],
        labelField: "source",
      },
    },
    {
      kind: "objectList",
      path: "externalSources",
      label: "External sources consulted",
      item: {
        fields: [
          { kind: "text", path: "source", label: "Source" },
          { kind: "text", path: "identifier", label: "Identifier" },
          { kind: "text", path: "url", label: "URL" },
          { kind: "text", path: "accessed", label: "Accessed" },
          { kind: "text", path: "verification", label: "Verification" },
          { kind: "long", path: "contribution", label: "Contribution" },
        ],
        labelField: "source",
      },
    },
    { kind: "stringList", path: "synthesisNotes", label: "Original Vector synthesis" },
    { kind: "stringList", path: "claimsRequiringVerification", label: "Claims requiring verification" },
    { kind: "long", path: "gapAnalysis", label: "Gap analysis note" },
  ],
  codePlayground: [
    { kind: "text", path: "heading", label: "Heading" },
    { kind: "long", path: "prompt", label: "Prompt" },
    {
      kind: "enum",
      path: "language",
      label: "Language",
      options: ["web", "javascript", "python", "java"],
    },
    { kind: "long", path: "starterHtml", label: "Starter HTML" },
    { kind: "long", path: "starterCss", label: "Starter CSS" },
    { kind: "long", path: "starterJavaScript", label: "Starter JavaScript" },
    { kind: "long", path: "starterPython", label: "Starter Python" },
    { kind: "long", path: "starterJava", label: "Starter Java" },
    { kind: "long", path: "task", label: "Learner task" },
    { kind: "text", path: "expectedOutput", label: "Expected output (self-check)" },
    { kind: "stringList", path: "hints", label: "Progressive hints" },
    { kind: "number", path: "editorRows", label: "Editor rows" },
    { kind: "boolean", path: "showPreview", label: "Show preview" },
    { kind: "boolean", path: "showConsole", label: "Show console" },
  ],
};

/** Editable description of the document-level metadata. */
export const DOCUMENT_FIELD_SPECS: FieldSpec[] = [
  { kind: "text", path: "title", label: "Lesson title" },
  { kind: "text", path: "subtitle", label: "Subtitle" },
  { kind: "number", path: "estimatedMinutes", label: "Estimated minutes" },
  { kind: "text", path: "instructionalPattern", label: "Instructional pattern" },
  { kind: "stringList", path: "prerequisites", label: "Prerequisites" },
  {
    kind: "objectList",
    path: "objectives",
    label: "Learning objectives",
    item: {
      fields: [
        { kind: "text", path: "id", label: "Objective id" },
        { kind: "long", path: "statement", label: "Statement" },
        { kind: "enum", path: "kind", label: "Kind", options: ["know", "do", "prove"] },
      ],
      keyField: "id",
      labelField: "statement",
    },
  },
  {
    kind: "objectList",
    path: "experiences",
    label: "Learning journey (experiences)",
    item: {
      fields: [
        { kind: "text", path: "id", label: "Experience id" },
        {
          kind: "enum",
          path: "mode",
          label: "Mode",
          options: ["concept", "derivation", "worked-problem", "simulation", "laboratory", "case-study", "design-challenge", "fault-finding", "assessment", "competency"],
        },
        { kind: "text", path: "title", label: "Title" },
        { kind: "long", path: "purpose", label: "Purpose (why this step exists)" },
        { kind: "stringList", path: "blockIds", label: "Content block ids (in order)" },
        { kind: "long", path: "framing", label: "Framing (before the first block)" },
        { kind: "long", path: "learnerTask", label: "Learner task" },
        { kind: "stringList", path: "exitCriteria", label: "Ready to continue when…" },
      ],
      keyField: "id",
      labelField: "title",
    },
  },
  {
    kind: "objectList",
    path: "references",
    label: "Document references",
    item: { fields: REFERENCE_ITEM_FIELDS, labelField: "title" },
  },
  { kind: "stringList", path: "integrity.establishedPrinciples", label: "Integrity — established principles" },
  { kind: "stringList", path: "integrity.educationalModels", label: "Integrity — educational models" },
  { kind: "stringList", path: "integrity.illustrativeData", label: "Integrity — illustrative data" },
  { kind: "stringList", path: "integrity.manufacturerData", label: "Integrity — manufacturer data" },
  { kind: "stringList", path: "integrity.engineeringRequirements", label: "Integrity — engineering requirements" },
  { kind: "long", path: "provenance.note", label: "Provenance note" },
];

// ---------------------------------------------------------------------------
// Path helpers
// ---------------------------------------------------------------------------

export function getPath(root: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((acc, key) => {
    if (acc === null || acc === undefined) return undefined;
    return (acc as Record<string, unknown>)[key];
  }, root);
}

export function setPath(root: unknown, path: string, value: unknown): void {
  const keys = path.split(".");
  let cursor: unknown = root;
  for (let i = 0; i < keys.length - 1; i += 1) {
    const key = keys[i];
    if (Array.isArray(cursor)) {
      const index = Number(key);
      if (!Number.isInteger(index)) throw new Error(`Invalid array index "${key}" in path "${path}"`);
      cursor = cursor[index];
      continue;
    }
    if (cursor === null || typeof cursor !== "object") {
      throw new Error(`Cannot descend into "${key}" of path "${path}"`);
    }
    const holder = cursor as Record<string, unknown>;
    const next = holder[key];
    if (typeof next !== "object" || next === null) {
      holder[key] = {};
    }
    cursor = holder[key];
  }
  const last = keys[keys.length - 1];
  if (Array.isArray(cursor)) {
    const index = Number(last);
    if (!Number.isInteger(index)) throw new Error(`Invalid array index "${last}" in path "${path}"`);
    cursor[index] = value;
    return;
  }
  if (cursor === null || typeof cursor !== "object") {
    throw new Error(`Cannot assign "${last}" of path "${path}"`);
  }
  (cursor as Record<string, unknown>)[last] = value;
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

// ---------------------------------------------------------------------------
// Studio state
// ---------------------------------------------------------------------------

export interface StudioCourseLike {
  id: string;
  title: string;
  modules: Array<{
    id: string;
    title: string;
    lessons: Array<{ id: string; title: string; contentRef?: string }>;
  }>;
}

export interface StudioOptions {
  courses: StudioCourseLike[];
  documents: LessonContentDocument[];
  /** Documents that were rejected by the content schema, with the reasons. */
  invalidDocuments?: Array<{ path: string; id: string | null; title: string | null; issues: string[] }>;
  onToast: (message: string, tone?: "success" | "info" | "warning" | "error") => void;
}

type StudioTab = "content" | "edit";
type SideTab = "properties" | "quality" | "review";

interface StudioState {
  selectedDocId: string | null;
  /** A quarantined document being inspected (not editable). */
  invalidId: string | null;
  tab: StudioTab;
  sideTab: SideTab;
  working: LessonContentDocument | null;
  dirty: boolean;
  drafts: Map<string, ContentDraft>;
  reviews: Map<string, ContentReview>;
  reviewer: string;
  note: string;
  filter: string;
  issues: string[];
  /** Absolute path → owning field spec, rebuilt on every paint. */
  specIndex: Map<string, FieldSpec>;
}

const STATUS_LABEL: Record<string, string> = {
  draft: "Draft",
  in_review: "In review",
  approved: "Approved",
  changes_requested: "Changes requested",
  unreviewed: "Unreviewed",
  "in-review": "In review",
};

function statusTone(status: string): "neutral" | "success" | "warning" | "error" | "info" {
  switch (status) {
    case "approved": return "success";
    case "in_review": return "info";
    case "changes_requested": return "warning";
    case "draft": return "neutral";
    default: return "warning";
  }
}

function chip(label: string, tone: "neutral" | "success" | "warning" | "error" | "info" = "neutral"): string {
  return `<span class="badge badge-${tone}"><span class="dot"></span>${escapeText(label)}</span>`;
}

// ---------------------------------------------------------------------------
// Field rendering
// ---------------------------------------------------------------------------

interface RenderContext {
  objectiveIds: string[];
  /** Absolute document path → the spec that owns it. Rebuilt on every paint. */
  index: Map<string, FieldSpec>;
}

function renderField(root: unknown, spec: FieldSpec, basePath: string, context: RenderContext): string {
  const abs = basePath ? `${basePath}.${spec.path}` : spec.path;
  context.index.set(abs, spec);
  const value = getPath(root, spec.path);
  const hint = spec.hint ? `<span class="studio-field-hint">${escapeText(spec.hint)}</span>` : "";

  switch (spec.kind) {
    case "text":
      return `<label class="studio-field"><span class="studio-field-label">${escapeText(spec.label)}</span><input class="input" type="text" value="${escapeText(value ?? "")}" data-studio-path="${abs}" />${hint}</label>`;
    case "long":
      return `<label class="studio-field"><span class="studio-field-label">${escapeText(spec.label)}</span><textarea class="textarea" rows="4" data-studio-path="${abs}">${escapeText(value ?? "")}</textarea>${hint}</label>`;
    case "number":
      return `<label class="studio-field"><span class="studio-field-label">${escapeText(spec.label)}</span><input class="input" type="number" step="any" value="${escapeText(value ?? "")}" data-studio-path="${abs}" data-studio-number="1" />${hint}</label>`;
    case "boolean":
      return `<label class="studio-field studio-field-inline"><input type="checkbox" data-studio-path="${abs}" data-studio-boolean="1" ${value ? "checked" : ""} /><span class="studio-field-label">${escapeText(spec.label)}</span></label>${hint}`;
    case "enum": {
      const current = String(value ?? spec.options[0] ?? "");
      return `<label class="studio-field"><span class="studio-field-label">${escapeText(spec.label)}</span><select class="select" data-studio-path="${abs}">${spec.options
        .map((o) => `<option value="${escapeText(o)}" ${o === current ? "selected" : ""}>${escapeText(o)}</option>`)
        .join("")}</select>${hint}</label>`;
    }
    case "stringList":
      return renderList(abs, spec.label, hint, asArray(value).map((v) => ({ text: String(v ?? ""), number: false })));
    case "numberList":
      return renderList(abs, spec.label, hint, asArray(value).map((v) => ({ text: String(v ?? ""), number: true })));
    case "objectList":
      return renderObjectList(abs, spec, root, context);
    case "matrix":
      return renderMatrix(abs, spec.label, hint, value);
    case "record":
      return renderRecord(abs, spec.label, hint, value);
    default:
      return "";
  }
}

function renderList(
  abs: string,
  label: string,
  hint: string,
  items: Array<{ text: string; number: boolean }>,
): string {
  const rows = items
    .map(
      (item, i) => `<div class="studio-list-row">
        ${item.number
          ? `<input class="input" type="number" step="any" value="${escapeText(item.text)}" data-studio-path="${abs}.${i}" data-studio-number="1" />`
          : `<textarea class="textarea" rows="2" data-studio-path="${abs}.${i}">${escapeText(item.text)}</textarea>`}
        <button class="studio-icon-btn" type="button" data-studio-remove="${abs}.${i}" title="Remove">✕</button>
      </div>`,
    )
    .join("");
  return `<div class="studio-field studio-field-block">
    <div class="studio-field-head"><span class="studio-field-label">${escapeText(label)}</span>
      <button class="btn btn-sm btn-secondary" type="button" data-studio-add="${abs}" data-studio-kind="list">Add</button></div>
    ${rows || `<p class="small muted">Nothing yet.</p>`}${hint}
  </div>`;
}

function renderObjectList(abs: string, spec: Extract<FieldSpec, { kind: "objectList" }>, root: unknown, context: RenderContext): string {
  const arr = asArray(getPath(root, spec.path)).filter((v): v is Record<string, unknown> => typeof v === "object" && v !== null);
  const items = arr
    .map((item, i) => {
      const itemAbs = `${abs}.${i}`;
      const labelField = spec.item.labelField;
      const label = labelField ? String(item[labelField] ?? "") : "";
      return `<div class="studio-item">
        <div class="studio-item-head">
          <strong>${escapeText(label || `Item ${i + 1}`)}</strong>
          <div class="row">
            <button class="studio-icon-btn" type="button" data-studio-move="${itemAbs}" data-studio-dir="-1" title="Move up" ${i === 0 ? "disabled" : ""}>↑</button>
            <button class="studio-icon-btn" type="button" data-studio-move="${itemAbs}" data-studio-dir="1" title="Move down" ${i === arr.length - 1 ? "disabled" : ""}>↓</button>
            <button class="studio-icon-btn" type="button" data-studio-remove="${itemAbs}" title="Remove">✕</button>
          </div>
        </div>
        <div class="studio-item-body">${renderFields(item, spec.item.fields, itemAbs, context)}</div>
      </div>`;
    })
    .join("");
  return `<div class="studio-field studio-field-block">
    <div class="studio-field-head"><span class="studio-field-label">${escapeText(spec.label)}</span>
      <button class="btn btn-sm btn-secondary" type="button" data-studio-add="${abs}" data-studio-kind="object">Add</button></div>
    ${items || `<p class="small muted">Nothing yet.</p>`}
    ${spec.hint ? `<span class="studio-field-hint">${escapeText(spec.hint)}</span>` : ""}
  </div>`;
}

function renderMatrix(abs: string, label: string, hint: string, value: unknown): string {
  const rows = asArray(value).map((r) => asArray(r).map((c) => String(c ?? "")));
  const body = rows
    .map(
      (row, r) => `<div class="studio-matrix-row">
        ${row.map((cell, c) => `<input class="input" type="text" value="${escapeText(cell)}" data-studio-path="${abs}.${r}.${c}" />`).join("")}
        <button class="studio-icon-btn" type="button" data-studio-remove="${abs}.${r}" title="Remove row">✕</button>
      </div>`,
    )
    .join("");
  return `<div class="studio-field studio-field-block">
    <div class="studio-field-head"><span class="studio-field-label">${escapeText(label)}</span>
      <button class="btn btn-sm btn-secondary" type="button" data-studio-add="${abs}" data-studio-kind="matrix">Add row</button></div>
    ${body || `<p class="small muted">No rows.</p>`}${hint}
  </div>`;
}

function renderRecord(abs: string, label: string, hint: string, value: unknown): string {
  const record = (value && typeof value === "object" && !Array.isArray(value) ? value : {}) as Record<string, unknown>;
  const entries = Object.entries(record);
  const rows = entries
    .map(
      ([key, val], i) => `<div class="studio-list-row">
        <input class="input studio-record-key" type="text" value="${escapeText(key)}" data-studio-record-key="${abs}.${i}" />
        <textarea class="textarea" rows="2" data-studio-record-value="${abs}.${i}">${escapeText(val ?? "")}</textarea>
        <button class="studio-icon-btn" type="button" data-studio-record-remove="${abs}.${i}" title="Remove">✕</button>
      </div>`,
    )
    .join("");
  return `<div class="studio-field studio-field-block" data-studio-record="${abs}">
    <div class="studio-field-head"><span class="studio-field-label">${escapeText(label)}</span>
      <button class="btn btn-sm btn-secondary" type="button" data-studio-record-add="${abs}">Add</button></div>
    ${rows || `<p class="small muted">Nothing yet.</p>`}${hint}
  </div>`;
}

function renderFields(root: unknown, specs: FieldSpec[], basePath: string, context: RenderContext): string {
  return specs.map((spec) => renderField(root, spec, basePath, context)).join("");
}

// ---------------------------------------------------------------------------
// Studio module
// ---------------------------------------------------------------------------

/** Detach the studio listeners (called when the route leaves the studio). */
export function unmountStudio(): void {
  activeStudio?.abort();
  activeStudio = null;
}

/**
 * Controller for the listeners of the mounted studio. The studio attaches its
 * listeners to the persistent view container, so a previous mount must be
 * detached or the same action would run once per visit.
 */
let activeStudio: AbortController | null = null;

export async function mountStudio(container: HTMLElement, options: StudioOptions): Promise<void> {
  activeStudio?.abort();
  const listeners = new AbortController();
  activeStudio = listeners;

  const state: StudioState = {
    selectedDocId: null,
    invalidId: null,
    tab: "content",
    sideTab: "properties",
    working: null,
    dirty: false,
    drafts: new Map(),
    reviews: new Map(),
    reviewer: getPreferences()["studioReviewer"] ?? "",
    note: "",
    filter: "",
    issues: [],
    specIndex: new Map(),
  };

  const docById = new Map(options.documents.map((d) => [d.id, d]));

  async function loadStores(): Promise<void> {
    const [drafts, reviews] = await Promise.all([listDrafts(), listReviews()]);
    state.drafts = new Map(drafts.map((d) => [d.docId, d]));
    state.reviews = new Map(reviews.map((r) => [r.docId, r]));
  }

  function statusOf(docId: string): string {
    const draft = state.drafts.get(docId);
    if (draft) return draft.status;
    const doc = docById.get(docId);
    return doc?.review.status ?? "unreviewed";
  }

  function publishedDoc(docId: string): LessonContentDocument | null {
    return docById.get(docId) ?? null;
  }

  function workingDoc(): LessonContentDocument | null {
    return state.working;
  }

  function clone<T>(value: T): T {
    return JSON.parse(JSON.stringify(value)) as T;
  }

  async function selectDocument(docId: string): Promise<void> {
    const published = publishedDoc(docId);
    if (!published) return;
    const draft = state.drafts.get(docId);
    let working: LessonContentDocument;
    if (draft && draft.document) {
      const parsed = LessonContentDocumentSchema.safeParse(draft.document);
      working = parsed.success ? (parsed.data as LessonContentDocument) : clone(published);
    } else {
      working = clone(published);
    }
    state.selectedDocId = docId;
    state.invalidId = null;
    state.working = working;
    state.dirty = false;
    state.issues = [];
    const review = await getReview(docId);
    state.reviews.set(docId, review);
    if (review.notes) state.note = review.notes;
    paint();
  }

  function validateWorking(): { ok: boolean; issues: string[] } {
    const doc = workingDoc();
    if (!doc) return { ok: false, issues: ["No document selected."] };
    const parsed = LessonContentDocumentSchema.safeParse(doc);
    if (parsed.success) return { ok: true, issues: [] };
    return {
      ok: false,
      issues: parsed.error.issues.map((i) => `${i.path.join(".") || "document"}: ${i.message}`),
    };
  }

  async function doSave(): Promise<void> {
    const doc = workingDoc();
    if (!doc || !state.selectedDocId) return;
    const result = validateWorking();
    state.issues = result.issues;
    if (!result.ok) {
      options.onToast("Draft not saved: the document does not meet the content schema.", "error");
      paint();
      return;
    }
    await saveDraft(state.selectedDocId, doc, state.reviewer || "Reviewer");
    await recordReviewEvent(state.selectedDocId, "edited", state.reviewer || "Reviewer", state.note || undefined);
    await loadStores();
    state.dirty = false;
    options.onToast("Draft saved to this device.", "success");
    paint();
  }

  async function doApprove(): Promise<void> {
    const doc = workingDoc();
    if (!doc || !state.selectedDocId) return;
    if (!state.reviewer.trim()) {
      options.onToast("Enter the reviewer's name before approving.", "warning");
      paint();
      return;
    }
    const result = validateWorking();
    state.issues = result.issues;
    if (!result.ok) {
      options.onToast("Not approved: the document does not meet the content schema.", "error");
      paint();
      return;
    }
    const next = clone(doc);
    next.review = {
      ...next.review,
      reviewer: state.reviewer.trim(),
      reviewDate: new Date().toISOString().slice(0, 10),
      reviewVersion: bumpVersion(next.review.reviewVersion),
      status: "approved",
    };
    next.provenance = { ...next.provenance, requiresReview: false };
    state.working = next;
    await saveDraft(state.selectedDocId, next, state.reviewer.trim(), { status: "approved", notes: state.note || undefined });
    await recordReviewEvent(state.selectedDocId, "approved", state.reviewer.trim(), state.note || undefined, "approved");
    await loadStores();
    state.dirty = false;
    options.onToast("Approved and published to this device. Learners now see this revision.", "success");
    paint();
  }

  async function doRequestChanges(): Promise<void> {
    const doc = workingDoc();
    if (!doc || !state.selectedDocId) return;
    if (!state.reviewer.trim()) {
      options.onToast("Enter the reviewer's name first.", "warning");
      paint();
      return;
    }
    if (!state.note.trim()) {
      options.onToast("Add a note explaining what must change.", "warning");
      paint();
      return;
    }
    await saveDraft(state.selectedDocId, doc, state.reviewer.trim(), { status: "changes_requested", notes: state.note.trim() });
    await recordReviewEvent(state.selectedDocId, "changes_requested", state.reviewer.trim(), state.note.trim(), "changes_requested");
    await loadStores();
    state.dirty = false;
    options.onToast("Changes requested. The published lesson is unchanged until the revision is approved.", "info");
    paint();
  }

  async function doSubmit(): Promise<void> {
    const doc = workingDoc();
    if (!doc || !state.selectedDocId) return;
    const result = validateWorking();
    state.issues = result.issues;
    if (!result.ok) {
      options.onToast("Not submitted: the document does not meet the content schema.", "error");
      paint();
      return;
    }
    await saveDraft(state.selectedDocId, doc, state.reviewer || "Reviewer", { status: "in_review" });
    await recordReviewEvent(state.selectedDocId, "submitted", state.reviewer || "Reviewer", state.note || undefined, "in_review");
    await loadStores();
    state.dirty = false;
    options.onToast("Submitted for technical review.", "info");
    paint();
  }

  async function doRevert(): Promise<void> {
    if (!state.selectedDocId) return;
    await deleteDraft(state.selectedDocId);
    await recordReviewEvent(state.selectedDocId, "reverted", state.reviewer || "Reviewer", state.note || undefined, "unreviewed");
    await loadStores();
    await selectDocument(state.selectedDocId);
    options.onToast("Reverted to the published lesson.", "info");
  }

  function bumpVersion(version: string): string {
    const parts = version.split(".").map((p) => Number.parseInt(p, 10));
    while (parts.length < 3) parts.push(0);
    const [major = 1, minor = 0, patch = 0] = parts;
    return `${major}.${minor}.${patch + 1}`;
  }

  // -- rendering -----------------------------------------------------------

  function lessonTreeHtml(): string {
    const filter = state.filter.trim().toLowerCase();
    const matches = (text: string): boolean => !filter || text.toLowerCase().includes(filter);
    const attached = new Set<string>();
    const groups: string[] = [];

    for (const course of options.courses) {
      const lessons: string[] = [];
      for (const module of course.modules) {
        const moduleLessons: string[] = [];
        for (const lesson of module.lessons) {
          const docId = lesson.contentRef ?? null;
          if (docId) attached.add(docId);
          const label = `${lesson.title} ${docId ?? ""}`;
          if (!matches(label)) continue;
          moduleLessons.push(treeItem(lesson.title, docId, lesson.id));
        }
        if (!moduleLessons.length) continue;
        lessons.push(
          `<div class="studio-tree-module"><span class="studio-tree-module-title">${escapeText(module.title)}</span>${moduleLessons.join("")}</div>`,
        );
      }
      if (!lessons.length) continue;
      groups.push(
        `<details class="studio-tree-group" open>
          <summary>${escapeText(course.title)}</summary>
          ${lessons.join("")}
        </details>`,
      );
    }

    const orphans = options.documents.filter((d) => !attached.has(d.id));
    if (orphans.length) {
      const items = orphans
        .filter((d) => matches(`${d.title} ${d.id}`))
        .map((d) => treeItem(d.title, d.id, null));
      if (items.length) {
        groups.push(
          `<details class="studio-tree-group" open>
            <summary>Not linked to a course <span class="badge badge-warning">${items.length}</span></summary>
            ${items.join("")}
          </details>`,
        );
      }
    }

    const invalid = options.invalidDocuments ?? [];
    if (invalid.length) {
      const items = invalid
        .filter((d) => matches(`${d.title ?? ""} ${d.id ?? ""} ${d.path}`))
        .map(
          (d) => `<button class="studio-tree-item is-invalid${state.invalidId === d.path ? " is-active" : ""}" type="button" data-studio-invalid="${escapeText(d.path)}">
            <span class="grow">${escapeText(d.title ?? d.path)}</span>
            ${chip("Rejected", "error")}
          </button>`,
        );
      if (items.length) {
        groups.push(
          `<details class="studio-tree-group" open>
            <summary>Rejected by the schema <span class="badge badge-error">${items.length}</span></summary>
            ${items.join("")}
          </details>`,
        );
      }
    }

    return groups.join("") || `<p class="small muted">No lessons match the filter.</p>`;
  }

  function treeItem(title: string, docId: string | null, lessonId: string | null): string {
    if (!docId) {
      return `<div class="studio-tree-item is-legacy"><span class="grow">${escapeText(title)}</span>${chip("Legacy text", "neutral")}</div>`;
    }
    const status = statusOf(docId);
    const active = state.selectedDocId === docId;
    return `<button class="studio-tree-item${active ? " is-active" : ""}" type="button" data-studio-select="${escapeText(docId)}" ${lessonId ? `data-studio-lesson="${escapeText(lessonId)}"` : ""}>
      <span class="grow">${escapeText(title)}</span>
      ${chip(STATUS_LABEL[status] ?? status, statusTone(status))}
    </button>`;
  }

  function editorHtml(context: RenderContext): string {
    const doc = workingDoc();
    if (state.invalidId) {
      const invalid = (options.invalidDocuments ?? []).find((d) => d.path === state.invalidId);
      if (invalid) {
        return `<div class="studio-pane">
          <div class="studio-check is-error">
            <strong>Rejected by the content schema</strong>
            <p class="small">${escapeText(invalid.path)} is not published and cannot be edited until it meets the schema. Fix the points below in the source file, then reload.</p>
          </div>
          <ul class="small clean">${invalid.issues.map((i) => `<li class="mono">${escapeText(i)}</li>`).join("")}</ul>
          <p class="small muted">Run <span class="mono">npm run content:validate</span> to check every document at once.</p>
        </div>`;
      }
    }
    if (!doc || !state.selectedDocId) {
      return `<div class="studio-empty">
        <h2>Select a lesson to review</h2>
        <p class="small muted">Choose a lesson from the curriculum tree. You will see it exactly as the learner sees it, with the fields of every block available for editing and a panel for the technical review decision.</p>
      </div>`;
    }

    const draft = state.drafts.get(state.selectedDocId);

    const tabs = `<div class="studio-tabs">
      <button class="studio-tab${state.tab === "content" ? " is-active" : ""}" type="button" data-studio-tab="content">Read</button>
      <button class="studio-tab${state.tab === "edit" ? " is-active" : ""}" type="button" data-studio-tab="edit">Edit fields</button>
      ${state.dirty ? `<span class="studio-dirty">Unsaved changes</span>` : ""}
    </div>`;

    if (state.tab === "content") {
      const blocks = doc.blocks
        .map(
          (b) => `<article class="studio-block">
            <header class="studio-block-head">
              ${chip(b.type, "info")}
              <span class="mono small muted">${escapeText(b.id)}</span>
              <div class="grow"></div>
              <button class="btn btn-sm btn-secondary" type="button" data-studio-edit-block="${escapeText(b.id)}">Edit fields</button>
            </header>
            <div class="studio-block-body">${renderBlock(b)}</div>
          </article>`,
        )
        .join("");
      return `${tabs}<div class="studio-pane">
        <p class="small muted">This is the learner rendering. Interactions are disabled in the studio so that a review never records learner evidence.</p>
        ${blocks}
      </div>`;
    }

    const blockEditors = doc.blocks
      .map(
        (b, i) => `<article class="studio-block">
          <header class="studio-block-head">
            ${chip(b.type, "info")}
            <span class="mono small muted">${escapeText(b.id)}</span>
            <div class="grow"></div>
            <details class="studio-preview-toggle">
              <summary>Rendered</summary>
              <div class="studio-block-body">${renderBlock(b)}</div>
            </details>
          </header>
          <div class="studio-block-body">
            ${renderFields(b as unknown as Record<string, unknown>, BLOCK_FIELD_SPECS[b.type], `blocks.${i}`, context)}
          </div>
        </article>`,
      )
      .join("");

    return `${tabs}<div class="studio-pane">
      <p class="small muted">Every field of every block type is editable here. Nothing is published until it is approved.</p>
      ${blockEditors}
      ${draft ? `<p class="small muted">Local draft v${draft.version} · last edited by ${escapeText(draft.updatedBy || "unknown")}.</p>` : ""}
    </div>`;
  }

  function propertiesHtml(context: RenderContext): string {
    const doc = workingDoc();
    if (!doc) return `<p class="small muted">No document selected.</p>`;
    return `<div class="studio-pane">
      <p class="small"><strong>Lesson details</strong></p>
      ${renderFields(doc as unknown as Record<string, unknown>, DOCUMENT_FIELD_SPECS, "", context)}
    </div>`;
  }

  function qualityHtml(): string {
    const doc = workingDoc();
    if (!doc || !state.selectedDocId) return `<p class="small muted">No document selected.</p>`;
    const assessed = assessedObjectives(doc);
    const unassessed = unassessedObjectives(doc);
    const references = [
      ...doc.references.map((r) => ({ ...r, origin: "document" })),
      ...doc.blocks.flatMap((b) => (b.type === "references" ? b.items.map((r) => ({ ...r, origin: "block" })) : [])),
    ];
    const pending = references.filter((r) => (r.verified ?? "pending-review") === "pending-review");
    const counts = new Map<string, number>();
    for (const b of doc.blocks) counts.set(b.type, (counts.get(b.type) ?? 0) + 1);

    return `<div class="studio-pane">
      <div class="studio-check ${unassessed.length ? "is-warn" : "is-ok"}">
        <strong>Objective coverage</strong>
        <p class="small">${assessed.length} of ${doc.objectives.length} objectives are demonstrated by an assessment.${unassessed.length ? ` Not assessed: ${escapeText(unassessed.join(", "))}.` : ""}</p>
      </div>
      <div class="studio-check ${pending.length ? "is-warn" : "is-ok"}">
        <strong>Reference verification</strong>
        <p class="small">${references.length} reference${references.length === 1 ? "" : "s"}; ${pending.length} awaiting verification.</p>
      </div>
      <div class="studio-check ${doc.provenance.requiresReview ? "is-warn" : "is-ok"}">
        <strong>Technical review flag</strong>
        <p class="small">${doc.provenance.requiresReview ? "This document is flagged as pending technical review in the learner view." : "This document is not flagged as pending review."}</p>
      </div>
      <div class="studio-check">
        <strong>Origin</strong>
        <p class="small">${escapeText(doc.provenance.origin === "authored" ? "Authored to the structured standard." : `Migrated from the legacy content set${doc.provenance.migratedAt ? ` on ${escapeText(doc.provenance.migratedAt)}` : ""}.`)}</p>
        ${doc.provenance.note ? `<p class="small muted">${escapeText(doc.provenance.note)}</p>` : ""}
      </div>
      <div class="studio-check">
        <strong>Integrity record</strong>
        <ul class="small clean">
          <li>Established principles: ${doc.integrity.establishedPrinciples.length}</li>
          <li>Educational models: ${doc.integrity.educationalModels.length}</li>
          <li>Illustrative data: ${doc.integrity.illustrativeData.length}</li>
          <li>Manufacturer data: ${doc.integrity.manufacturerData.length}</li>
          <li>Engineering requirements: ${doc.integrity.engineeringRequirements.length}</li>
        </ul>
      </div>
      <div class="studio-check">
        <strong>Block composition</strong>
        <ul class="small clean">${[...counts.entries()].map(([t, n]) => `<li>${escapeText(t)}: ${n}</li>`).join("")}</ul>
      </div>
      ${state.issues.length
        ? `<div class="studio-check is-error"><strong>Schema issues</strong><ul class="small clean">${state.issues.map((i) => `<li>${escapeText(i)}</li>`).join("")}</ul></div>`
        : ""}
    </div>`;
  }

  function reviewHtml(): string {
    const doc = workingDoc();
    if (!doc || !state.selectedDocId) return `<p class="small muted">No document selected.</p>`;
    const review = state.reviews.get(state.selectedDocId);
    const draft = state.drafts.get(state.selectedDocId);
    const status = statusOf(state.selectedDocId);
    const events = review?.history ?? [];
    const lessonId = options.courses
      .flatMap((c) => c.modules.flatMap((m) => m.lessons))
      .find((l) => l.contentRef === state.selectedDocId)?.id;

    return `<div class="studio-pane">
      <div class="studio-review-status">
        ${chip(STATUS_LABEL[status] ?? status, statusTone(status))}
        ${draft ? `<span class="small muted">local draft v${draft.version}</span>` : `<span class="small muted">published v${escapeText(doc.review.reviewVersion)}</span>`}
      </div>
      <label class="studio-field"><span class="studio-field-label">Reviewer</span>
        <input class="input" type="text" value="${escapeText(state.reviewer)}" placeholder="Your name" data-studio-reviewer /></label>
      <label class="studio-field"><span class="studio-field-label">Review note</span>
        <textarea class="textarea" rows="3" placeholder="What was checked, and what must change." data-studio-note>${escapeText(state.note)}</textarea></label>
      <p class="small muted">The note is stored with the decision in the audit trail. Approving publishes the revision to this device; the learner view then shows it instead of the published lesson.</p>
      <div class="studio-actions">
        <button class="btn btn-sm" type="button" data-studio-action="approve">Approve &amp; publish</button>
        <button class="btn btn-sm btn-secondary" type="button" data-studio-action="submit">Submit for review</button>
        <button class="btn btn-sm btn-secondary" type="button" data-studio-action="request-changes">Request changes</button>
        <button class="btn btn-sm btn-secondary" type="button" data-studio-action="save">Save draft</button>
        ${draft ? `<button class="btn btn-sm btn-secondary" type="button" data-studio-action="revert">Revert to published</button>` : ""}
        ${lessonId ? `<a class="btn btn-sm btn-ghost" href="#/lesson?id=${escapeText(lessonId)}">Open in learner view</a>` : ""}
      </div>
      <h3 class="studio-subhead">Audit trail</h3>
      ${events.length
        ? `<ol class="studio-trail">${events
            .slice()
            .reverse()
            .map(
              (e) => `<li><strong>${escapeText(e.action.replace("_", " "))}</strong> <span class="small muted">by ${escapeText(e.actor)} · ${escapeText(new Date(e.at).toLocaleString())}</span>${e.note ? `<p class="small">${escapeText(e.note)}</p>` : ""}</li>`,
            )
            .join("")}</ol>`
        : `<p class="small muted">No decisions recorded yet.</p>`}
    </div>`;
  }

  function paint(): void {
    const doc = workingDoc();
    const status = state.selectedDocId ? statusOf(state.selectedDocId) : "";
    const draft = state.selectedDocId ? state.drafts.get(state.selectedDocId) : undefined;
    const invalid = state.invalidId ? (options.invalidDocuments ?? []).find((d) => d.path === state.invalidId) : undefined;
    state.specIndex = new Map();
    const context: RenderContext = {
      objectiveIds: doc ? doc.objectives.map((o) => o.id) : [],
      index: state.specIndex,
    };

    container.innerHTML = `<section class="studio">
      <header class="studio-header">
        <div class="studio-header-main">
          <span class="eyebrow">Content studio</span>
          <h1 class="studio-title">${invalid ? escapeText(invalid.title ?? invalid.path) : doc ? escapeText(doc.title) : "Technical review and authoring"}</h1>
          <div class="row studio-chips">
            ${invalid ? chip("Rejected by the schema", "error") : ""}
            ${doc ? chip(`${doc.courseId} / ${doc.moduleId}`, "neutral") : ""}
            ${doc ? chip(`${doc.blocks.length} blocks`, "neutral") : ""}
            ${status ? chip(STATUS_LABEL[status] ?? status, statusTone(status)) : ""}
            ${state.dirty ? chip("Unsaved changes", "warning") : ""}
            ${draft && draft.status === "approved" ? chip("Published locally", "success") : ""}
          </div>
        </div>
        <div class="row studio-header-actions">
          <button class="btn btn-sm" type="button" data-studio-action="approve" ${doc ? "" : "disabled"}>Approve &amp; publish</button>
          <button class="btn btn-sm btn-secondary" type="button" data-studio-action="request-changes" ${doc ? "" : "disabled"}>Request changes</button>
          <button class="btn btn-sm btn-secondary" type="button" data-studio-action="save" ${doc ? "" : "disabled"}>Save draft</button>
        </div>
      </header>

      <div class="studio-body">
        <aside class="studio-panel studio-panel-left">
          <div class="studio-panel-head">
            <h2 class="studio-panel-title">Curriculum</h2>
            <input class="input studio-filter" type="search" placeholder="Filter lessons" value="${escapeText(state.filter)}" data-studio-filter />
          </div>
          <div class="studio-panel-body">${lessonTreeHtml()}</div>
        </aside>

        <main class="studio-panel studio-panel-main">
          ${editorHtml(context)}
        </main>

        <aside class="studio-panel studio-panel-right">
          <div class="studio-panel-head studio-side-tabs">
            <button class="studio-tab${state.sideTab === "properties" ? " is-active" : ""}" type="button" data-studio-side="properties">Properties</button>
            <button class="studio-tab${state.sideTab === "quality" ? " is-active" : ""}" type="button" data-studio-side="quality">Quality</button>
            <button class="studio-tab${state.sideTab === "review" ? " is-active" : ""}" type="button" data-studio-side="review">Review</button>
          </div>
          <div class="studio-panel-body">
            ${state.sideTab === "properties" ? propertiesHtml(context) : state.sideTab === "quality" ? qualityHtml() : reviewHtml()}
          </div>
        </aside>
      </div>
    </section>`;
  }

  // -- events --------------------------------------------------------------

  function specForListPath(absPath: string): Extract<FieldSpec, { kind: "objectList" }> | null {
    const spec = state.specIndex.get(absPath);
    return spec && spec.kind === "objectList" ? spec : null;
  }

  function defaultItemFor(spec: Extract<FieldSpec, { kind: "objectList" }>, count: number): Record<string, unknown> {
    const item: Record<string, unknown> = {};
    for (const field of spec.item.fields) {
      switch (field.kind) {
        case "text":
        case "long":
          item[field.path] = "";
          break;
        case "number":
          item[field.path] = 0;
          break;
        case "boolean":
          item[field.path] = false;
          break;
        case "enum":
          item[field.path] = field.options[0] ?? "";
          break;
        case "stringList":
        case "numberList":
        case "objectList":
        case "matrix":
          item[field.path] = [];
          break;
        case "record":
          item[field.path] = {};
          break;
        default:
          break;
      }
    }
    if (spec.item.keyField) {
      item[spec.item.keyField] = `${spec.item.keyField}-${count + 1}`;
    }
    return item;
  }

  function handleClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;

    const select = target.closest<HTMLElement>("[data-studio-select]");
    if (select) {
      const docId = select.getAttribute("data-studio-select") || "";
      if (docId) {
        state.invalidId = null;
        void selectDocument(docId);
      }
      return;
    }

    const invalid = target.closest<HTMLElement>("[data-studio-invalid]");
    if (invalid) {
      state.invalidId = invalid.getAttribute("data-studio-invalid") || null;
      state.selectedDocId = null;
      state.working = null;
      paint();
      return;
    }

    const tab = target.closest<HTMLElement>("[data-studio-tab]");
    if (tab) {
      state.tab = (tab.getAttribute("data-studio-tab") as StudioTab) ?? "content";
      paint();
      return;
    }

    const side = target.closest<HTMLElement>("[data-studio-side]");
    if (side) {
      state.sideTab = (side.getAttribute("data-studio-side") as SideTab) ?? "properties";
      paint();
      return;
    }

    const editBlock = target.closest<HTMLElement>("[data-studio-edit-block]");
    if (editBlock) {
      state.tab = "edit";
      paint();
      return;
    }

    const action = target.closest<HTMLElement>("[data-studio-action]");
    if (action) {
      const name = action.getAttribute("data-studio-action");
      if (name === "approve") void doApprove();
      else if (name === "request-changes") void doRequestChanges();
      else if (name === "save") void doSave();
      else if (name === "submit") void doSubmit();
      else if (name === "revert") void doRevert();
      return;
    }

    const add = target.closest<HTMLElement>("[data-studio-add]");
    if (add) {
      const path = add.getAttribute("data-studio-add") || "";
      const kind = add.getAttribute("data-studio-kind") || "list";
      const doc = workingDoc();
      if (!doc) return;
      const current = getPath(doc, path);
      if (kind === "object") {
        const spec = specForListPath(path);
        if (!spec) return;
        const arr = asArray(current).slice();
        arr.push(defaultItemFor(spec, arr.length));
        setPath(doc, path, arr);
      } else if (kind === "matrix") {
        const arr = asArray(current).slice();
        const width = Math.max(1, ...asArray(getPath(doc, path.replace(/\.rows$/, ".columns"))).map((c) => String(c).length));
        arr.push(new Array(width).fill(""));
        setPath(doc, path, arr);
      } else {
        const arr = asArray(current).slice();
        arr.push("");
        setPath(doc, path, arr);
      }
      state.dirty = true;
      paint();
      return;
    }

    const remove = target.closest<HTMLElement>("[data-studio-remove]");
    if (remove) {
      const path = remove.getAttribute("data-studio-remove") || "";
      const doc = workingDoc();
      if (!doc) return;
      const parts = path.split(".");
      const index = Number(parts.pop());
      const parentPath = parts.join(".");
      const arr = asArray(getPath(doc, parentPath)).slice();
      arr.splice(index, 1);
      setPath(doc, parentPath, arr);
      state.dirty = true;
      paint();
      return;
    }

    const move = target.closest<HTMLElement>("[data-studio-move]");
    if (move) {
      const path = move.getAttribute("data-studio-move") || "";
      const dir = Number(move.getAttribute("data-studio-dir") || "0");
      const doc = workingDoc();
      if (!doc) return;
      const parts = path.split(".");
      const index = Number(parts.pop());
      const parentPath = parts.join(".");
      const arr = asArray(getPath(doc, parentPath)).slice();
      const target = index + dir;
      if (target < 0 || target >= arr.length) return;
      const [moved] = arr.splice(index, 1);
      arr.splice(target, 0, moved);
      setPath(doc, parentPath, arr);
      state.dirty = true;
      paint();
      return;
    }

    const recordAdd = target.closest<HTMLElement>("[data-studio-record-add]");
    if (recordAdd) {
      const path = recordAdd.getAttribute("data-studio-record-add") || "";
      const doc = workingDoc();
      if (!doc) return;
      const record = { ...((getPath(doc, path) as Record<string, unknown>) ?? {}) };
      record[`option-${Object.keys(record).length + 1}`] = "";
      setPath(doc, path, record);
      state.dirty = true;
      paint();
      return;
    }

    const recordRemove = target.closest<HTMLElement>("[data-studio-record-remove]");
    if (recordRemove) {
      const path = recordRemove.getAttribute("data-studio-record-remove") || "";
      const parts = path.split(".");
      const index = Number(parts.pop());
      const parentPath = parts.join(".");
      const doc = workingDoc();
      if (!doc) return;
      const record = { ...((getPath(doc, parentPath) as Record<string, unknown>) ?? {}) };
      const keys = Object.keys(record);
      if (index >= 0 && index < keys.length) delete record[keys[index]];
      setPath(doc, parentPath, record);
      state.dirty = true;
      paint();
    }
  }

  function handleInput(event: Event): void {
    const target = event.target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

    if (target.matches("[data-studio-filter]")) {
      state.filter = target.value;
      const tree = container.querySelector(".studio-panel-left .studio-panel-body");
      if (tree) tree.innerHTML = lessonTreeHtml();
      return;
    }

    if (target.matches("[data-studio-reviewer]")) {
      state.reviewer = target.value;
      setPreference("studioReviewer", target.value);
      return;
    }

    if (target.matches("[data-studio-note]")) {
      state.note = target.value;
      return;
    }

    if (target.matches("[data-studio-path]")) {
      const doc = workingDoc();
      if (!doc) return;
      const path = target.getAttribute("data-studio-path") || "";
      let value: unknown = target.value;
      if (target.getAttribute("data-studio-number") === "1") value = Number(target.value);
      else if (target.getAttribute("data-studio-boolean") === "1") value = (target as HTMLInputElement).checked;
      try {
        setPath(doc, path, value);
      } catch (error) {
        options.onToast(`Could not apply that change: ${String(error)}`, "error");
        return;
      }
      state.dirty = true;
      const header = container.querySelector(".studio-chips");
      if (header && !header.querySelector(".badge-warning")) {
        header.insertAdjacentHTML("beforeend", chip("Unsaved changes", "warning"));
      }
      return;
    }
  }

  function handleChange(event: Event): void {
    const target = event.target as HTMLInputElement | HTMLTextAreaElement;

    const keyEl = target.closest<HTMLInputElement>("[data-studio-record-key]");
    const valueEl = target.closest<HTMLTextAreaElement>("[data-studio-record-value]");
    if (!keyEl && !valueEl) return;

    const doc = workingDoc();
    if (!doc) return;
    const source = (keyEl ?? valueEl)!;
    const path = source.getAttribute(keyEl ? "data-studio-record-key" : "data-studio-record-value") || "";
    const parts = path.split(".");
    parts.pop();
    const parentPath = parts.join(".");
    const containerEl = container.querySelector(`[data-studio-record="${parentPath}"]`);
    if (!containerEl) return;

    const keys = Array.from(containerEl.querySelectorAll<HTMLInputElement>("[data-studio-record-key]")).map((el) => el.value);
    const values = Array.from(containerEl.querySelectorAll<HTMLTextAreaElement>("[data-studio-record-value]")).map((el) => el.value);
    const record: Record<string, string> = {};
    keys.forEach((k, i) => {
      record[k] = values[i] ?? "";
    });
    setPath(doc, parentPath, record);
    state.dirty = true;
  }

  container.addEventListener("click", handleClick, { signal: listeners.signal });
  container.addEventListener("input", handleInput, { signal: listeners.signal });
  container.addEventListener("change", handleChange, { signal: listeners.signal });

  await loadStores();
  paint();

  // Open the first lesson that still needs a technical review.
  const firstPending = options.documents.find((d) => statusOf(d.id) !== "approved");
  if (firstPending) await selectDocument(firstPending.id);
}
