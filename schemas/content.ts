// schemas/content.ts
// Structured technical content blocks for Vector lessons.
//
// Design goals:
//   - Content is DATA, not markup. Presentation lives in src/ui/lessonBlocks.ts.
//   - Every quantitative claim, equation, reference and assessment is typed and
//     therefore reviewable/validatable.
//   - Assessments declare which learning objectives they demonstrate
//     (`assesses: string[]`), so objective coverage can be machine-checked.
//
// Integrity rules encoded here:
//   - Tables/datasheets carry an optional `source` and `illustrative` flag.
//   - References carry edition/year/access/verification fields.
//   - Rubrics carry explicit performance levels.

import { z } from "zod";

export const BlockIdSchema = z.string().min(1);
export const ObjectiveIdSchema = z.string().min(1);

const base = { id: BlockIdSchema };

export const ExplanationBlockSchema = z.object({
  ...base,
  type: z.literal("explanation"),
  heading: z.string().optional(),
  paragraphs: z.array(z.string()).min(1),
  keyPoints: z.array(z.string()).default([]),
  note: z.string().optional(),
});

export const TerminologyBlockSchema = z.object({
  ...base,
  type: z.literal("terminology"),
  heading: z.string().optional(),
  terms: z.array(
    z.object({
      term: z.string().min(1),
      symbol: z.string().optional(),
      unit: z.string().optional(),
      meaning: z.string().min(1),
    }),
  ).min(1),
});

/**
 * One symbol in a "Where:" list: the symbol, what it names and its SI unit.
 * This separates the mathematical expression from the definition of each
 * variable, so the renderer can typeset both independently and no symbol is
 * ever shown without its meaning or unit.
 */
export const MathVariableSchema = z.object({
  /** LaTeX for the symbol, e.g. "V", "W", "Q", "R_1", "\\rho". */
  symbol: z.string().min(1),
  /** Plain-language name, e.g. "voltage", "energy transferred". */
  name: z.string().min(1),
  /** SI unit (rendered as-is), e.g. "V", "J", "C", "Ω". */
  unit: z.string().optional(),
});

export const EquationBlockSchema = z.object({
  ...base,
  type: z.literal("equation"),
  heading: z.string().optional(),
  /**
   * Legacy comma-separated symbol list (e.g. "V, W, Q"). Used as a fallback
   * for the "Where:" list when `variables` is absent.
   */
  symbol: z.string().min(1),
  /**
   * The governing relationship as ASCII mathematics (e.g. "V = W / Q"). This
   * remains the single source of truth for the relationship; `latex` is an
   * optional typesetting override, not a replacement.
   */
  expression: z.string().min(1),
  /** SI units, comma-separated and aligned with `symbol` (legacy fallback). */
  unit: z.string().optional(),
  description: z.string().optional(),
  assumptions: z.array(z.string()).default([]),
  kind: z.enum(["definition", "relationship", "derivation", "approximation"]).default("relationship"),
  /** Optional step-by-step derivation lines shown when expanded. */
  steps: z.array(z.string()).optional(),
  /**
   * Exact LaTeX for the display equation. When present it is rendered
   * verbatim (typeset with KaTeX); when absent the renderer derives LaTeX from
   * `expression` using the ASCII→LaTeX converter. Content authors use this to
   * express exactly the form they intend (fractions, sub/superscripts, Greek).
   */
  latex: z.string().optional(),
  /**
   * Structured variable definitions ("Where:" list). Each item pairs a symbol,
   * its name and its unit. When absent the renderer derives a list from the
   * legacy `symbol`/`unit` fields.
   */
  variables: z.array(MathVariableSchema).optional(),
  /**
   * Equivalent or related forms shown below the main equation, e.g. the
   * rearrangements "W = QV" or "I = V/R". Each string is LaTeX.
   */
  related: z.array(z.string()).optional(),
});

export type MathVariable = z.infer<typeof MathVariableSchema>;

export const DiagramKindSchema = z.enum([
  "solar-geometry",
  "solar-spectrum",
  "atmospheric-attenuation",
  "pv-energy-chain",
  "irradiance-profile",
  "ohms-law-analogy",
  "ohms-law-circuit",
  "voltage-potential-difference",
  "superposition-network",
  "safe-isolation-sequence",
  "resistance-conductor",
  "power-energy",
  // First-class engineering diagrams (circuit analysis)
  "nodal-circuit",
  "mesh-circuit",
  "thevenin-circuit",
  "equivalent-circuit",
  "phasor-diagram",
  "waveform",
  "timing-diagram",
  "block-diagram",
  "system-architecture",
  "electrical-network",
  // Solar PV engineering figures (src/ui/pvFigures.ts)
  "pv-cell-construction",
  "pv-pn-junction",
  "pv-iv-curve",
  "pv-series-parallel",
  "pv-bypass-diode",
  "pv-standalone-system",
  "pv-grid-tied-system",
  "pv-hybrid-system",
  "pv-ac-dc-coupled",
  "pv-mppt-operation",
  "pv-dc-protection",
  "pv-single-line-diagram",
  "pv-earthing-bonding",
  "pv-mounting-structure",
  "pv-installation-sequence",
  "pv-test-setup",
  "pv-fault-paths",
  "pv-battery-bank",
  "pv-shading-geometry",
  "pv-string-voltage-window",
  "pv-energy-balance",
  "pv-cable-routing",
]);

export const DiagramBlockSchema = z.object({
  ...base,
  type: z.literal("diagram"),
  heading: z.string().optional(),
  kind: DiagramKindSchema,
  caption: z.string().min(1),
  description: z.string().optional(),
  /** Instructional state label for progressive revelation. */
  state: z.string().optional(),
  /** Progressive annotations revealed with this diagram. */
  annotations: z.array(z.string()).optional(),
  /** Whether the diagram supports interactive exploration. */
  interactive: z.boolean().optional(),
  /** Multiple teaching states for the same underlying diagram. */
  states: z.array(z.object({ id: z.string().min(1), label: z.string().min(1), caption: z.string().optional() })).optional(),
  /** Key into the schematic library (engine/schematic + src/data/schematicLibrary). */
  schematicId: z.string().optional(),
});

export const WorkedExampleBlockSchema = z.object({
  ...base,
  type: z.literal("workedExample"),
  heading: z.string().optional(),
  given: z.array(z.object({ label: z.string(), value: z.string() })).min(1),
  unknown: z.string().min(1),
  method: z.array(z.string()).min(1),
  result: z.string().min(1),
  unitCheck: z.string().optional(),
  assumptions: z.array(z.string()).default([]),
  limitations: z.array(z.string()).default([]),
  /** Fading stage: full example, example with blanks, or independent problem. */
  stages: z.enum(["full", "faded", "independent"]).optional(),
  /** Prompt asking the learner to explain a step before continuing. */
  selfExplanationPrompt: z.string().optional(),
});

export const TechnicalTableBlockSchema = z.object({
  ...base,
  type: z.literal("table"),
  heading: z.string().optional(),
  caption: z.string().optional(),
  columns: z.array(z.string()).min(1),
  rows: z.array(z.array(z.string())).min(1),
  source: z.string().optional(),
  illustrative: z.boolean().default(false),
});

export const DatasheetBlockSchema = z.object({
  ...base,
  type: z.literal("datasheet"),
  heading: z.string().optional(),
  caption: z.string().min(1),
  rows: z.array(z.object({ label: z.string(), value: z.string(), note: z.string().optional() })).min(1),
  source: z.string().optional(),
  illustrative: z.boolean().default(true),
  note: z.string().optional(),
});

export const ExperimentBlockSchema = z.object({
  ...base,
  type: z.literal("experiment"),
  heading: z.string().optional(),
  kind: z.enum(["irradiance-output"]).default("irradiance-output"),
  prompt: z.string().min(1),
  instructions: z.array(z.string()).min(1),
  observationPrompts: z.array(z.string()).default([]),
  labId: z.string().optional(),
});

/**
 * A parameter of an interactive simulation: one quantity the learner can vary.
 * The renderer draws a slider and the model recomputes the readouts from the
 * current values, so the learner is experimenting with the relationship rather
 * than typing into a fixed calculator.
 */
export const SimulationParameterSchema = z.object({
  key: z.string().min(1),
  label: z.string().min(1),
  min: z.number(),
  max: z.number(),
  step: z.number().positive(),
  initial: z.number(),
  unit: z.string().min(1),
});

/**
 * An interactive simulation investigation. The learner varies the parameters,
 * observes the consequences on a live diagram and readouts, and records what
 * they find. This is distinct from a guided calculation (one numeric answer)
 * and from a practical activity (a physical procedure).
 */
export const SimulationBlockSchema = z.object({
  ...base,
  type: z.literal("simulation"),
  heading: z.string().optional(),
  kind: z.enum(["ohms-law"]).default("ohms-law"),
  prompt: z.string().min(1),
  instructions: z.array(z.string()).min(1),
  observationPrompts: z.array(z.string()).default([]),
  parameters: z.array(SimulationParameterSchema).min(1),
  labId: z.string().optional(),
});

/**
 * One adjustable element of an interactive circuit exploration. The `role`
 * places the element in the model topology: `upper` and `lower` are the two
 * series elements of a divider, and `load` is an optional element connected
 * across the lower one (which turns the divider into a loaded divider).
 */
export const CircuitElementSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  role: z.enum(["upper", "lower", "load"]),
  resistance: z.number().positive(),
  min: z.number().positive().optional(),
  max: z.number().positive().optional(),
  step: z.number().positive().optional(),
});

/**
 * An interactive DC circuit exploration driven by the Vector MNA solver.
 *
 * Every readout is recomputed from the solver for the learner's current
 * component values — nothing is hardcoded. The model is a series chain (an
 * upper and a lower element) across a DC supply, with an optional load across
 * the lower element and an optional openable connection in the path. This one
 * topology is enough to teach: the single-current series path, voltage
 * division, the loaded-divider departure, and the open-circuit consequence.
 *
 * The engine is a DC resistive linear solver. A `circuit` block is a
 * simplified model, not a full real-world instrument, and the renderer labels
 * it SIMULATED everywhere it appears.
 */
export const CircuitBlockSchema = z.object({
  ...base,
  type: z.literal("circuit"),
  heading: z.string().optional(),
  prompt: z.string().min(1),
  instructions: z.array(z.string()).default([]),
  observationPrompts: z.array(z.string()).default([]),
  supply: z.object({
    label: z.string().default("Supply voltage"),
    voltage: z.number().positive(),
    min: z.number().positive().optional(),
    max: z.number().positive().optional(),
    step: z.number().positive().optional(),
  }),
  elements: z.array(CircuitElementSchema).min(1),
  /** When true the learner can open a connection in the series path. */
  allowOpen: z.boolean().default(false),
  /** When true the learner can connect a load across the lower element. */
  allowLoad: z.boolean().default(false),
  /** When true, per-element power readouts are shown. */
  showPower: z.boolean().default(false),
  labId: z.string().optional(),
});

export const GuidedCalculationBlockSchema = z.object({
  ...base,
  type: z.literal("guidedCalculation"),
  heading: z.string().optional(),
  prompt: z.string().min(1),
  inputs: z.array(
    z.object({
      key: z.string(),
      label: z.string(),
      value: z.number(),
      unit: z.string(),
      options: z.array(z.number()).optional(),
    }),
  ).min(1),
  steps: z.array(z.string()).min(1),
  answer: z.string().min(1),
  /** Numeric answer for the default input set, used for automated checking. */
  numericAnswer: z.number().optional(),
  toleranceValue: z.number().optional(),
  answerUnit: z.string().optional(),
  tolerance: z.string().optional(),
  /**
   * Optional arithmetic expression, in terms of the input keys, that the
   * reference answer obeys. When present the platform recomputes the expected
   * value from the learner's own inputs, so changing an input changes the
   * value they must reach. Only digits, letters, spaces, brackets and the
   * four arithmetic operators are permitted.
   */
  recompute: z.string().optional(),
});

export const QuestionSetBlockSchema = z.object({
  ...base,
  type: z.literal("questionSet"),
  heading: z.string().optional(),
  questions: z.array(
    z.object({
      id: z.string().min(1),
      question: z.string().min(1),
      options: z.array(z.string()).min(2),
      correctIndex: z.number().int().nonnegative(),
      explanation: z.string().min(1),
      hints: z.array(z.string()).default([]),
      misconceptions: z.record(z.string()).default({}),
      assesses: z.array(ObjectiveIdSchema).default([]),
      /** Whether a confidence rating is collected with the answer. */
      confidence: z.boolean().optional(),
      /** Optional second-tier prompt asking why the answer was chosen. */
      secondTier: z.string().optional(),
      /** Cognitive level of the assessment question (VIQS v1.1). */
      cognitiveLevel: z
        .enum(["recall", "understanding", "application", "analysis", "engineering-judgement"])
        .optional(),
    }),
  ).min(1),
});

export const OpenResponseBlockSchema = z.object({
  ...base,
  type: z.literal("openResponse"),
  heading: z.string().optional(),
  prompt: z.string().min(1),
  assesses: z.array(ObjectiveIdSchema).min(1),
  criteria: z.array(z.string()).min(1),
  minWords: z.number().int().nonnegative().optional(),
});

export const ScenarioBlockSchema = z.object({
  ...base,
  type: z.literal("scenario"),
  heading: z.string().optional(),
  title: z.string().min(1),
  context: z.string().min(1),
  data: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
  tasks: z.array(
    z.object({
      id: z.string().min(1),
      prompt: z.string().min(1),
      assesses: z.array(ObjectiveIdSchema).default([]),
      guidance: z.array(z.string()).default([]),
    }),
  ).min(1),
});

export const PracticalBlockSchema = z.object({
  ...base,
  type: z.literal("practical"),
  heading: z.string().optional(),
  objective: z.string().min(1),
  steps: z.array(z.string()).min(1),
  safety: z.array(z.string()).default([]),
  evidence: z.array(z.string()).default([]),
  labId: z.string().optional(),
  /** Predictions the learner records before measuring. */
  predictions: z.array(z.string()).optional(),
  /** Acceptance criteria for a pass. */
  acceptanceCriteria: z.array(z.string()).optional(),
});

export const MisconceptionsBlockSchema = z.object({
  ...base,
  type: z.literal("misconceptions"),
  heading: z.string().optional(),
  items: z.array(z.object({ claim: z.string().min(1), correction: z.string().min(1) })).min(1),
});

export const ReferenceItemSchema = z.object({
  /** Stable local id for traceability (e.g. EXT-001, DOC-...). */
  id: z.string().optional(),
  author: z.string().optional(),
  title: z.string().min(1),
  edition: z.string().optional(),
  publisher: z.string().optional(),
  year: z.string().optional(),
  /** ISBN, DOI, standard number, report number, or library document id/hash. */
  identifier: z.string().optional(),
  url: z.string().optional(),
  doi: z.string().optional(),
  isbn: z.string().optional(),
  /** ISO date when the source was accessed/consulted, if applicable. */
  accessed: z.string().optional(),
  /** Page(s) or section(s) relied upon. */
  pagesOrSections: z.string().optional(),
  /** What kind of source this is. */
  sourceType: z
    .enum([
      "uploaded-material",
      "textbook",
      "peer-reviewed",
      "standard",
      "datasheet",
      "application-note",
      "university-material",
      "technical-reference",
      "original-synthesis",
      "other",
    ])
    .optional(),
  access: z.enum(["publisher", "open", "library", "manufacturer", "standards-body"]).optional(),
  verified: z
    .enum([
      "title-verified",
      "full-text-verified",
      "retrieved",
      "access-unavailable",
      "pending-review",
    ])
    .default("pending-review"),
  /** Short statement of what this source supports in the lesson. */
  supports: z.string().optional(),
  note: z.string().optional(),
});

export const ReferencesBlockSchema = z.object({
  ...base,
  type: z.literal("references"),
  heading: z.string().optional(),
  items: z.array(ReferenceItemSchema).min(1),
});

export const RubricBlockSchema = z.object({
  ...base,
  type: z.literal("rubric"),
  heading: z.string().optional(),
  criteria: z.array(
    z.object({
      id: z.string().min(1),
      title: z.string().min(1),
      description: z.string().min(1),
      levels: z.array(z.object({ level: z.string(), descriptor: z.string() })).min(2),
    }),
  ).min(1),
});

export const SummaryBlockSchema = z.object({
  ...base,
  type: z.literal("summary"),
  heading: z.string().optional(),
  points: z.array(z.string()).min(1),
  nextSteps: z.array(z.string()).default([]),
});

export const CompetencyEvidenceBlockSchema = z.object({
  ...base,
  type: z.literal("competencyEvidence"),
  heading: z.string().optional(),
  items: z.array(
    z.object({
      competencyId: z.string().min(1),
      objectiveIds: z.array(ObjectiveIdSchema).min(1),
      evidenceType: z.enum(["knowledge", "simulated", "verified"]),
      note: z.string().optional(),
    }),
  ).min(1),
});

/**
 * The teaching modes a learning experience can use. Each mode is a distinct
 * instructional approach with its own presentation: a concept exploration is
 * not a derivation, a simulation is not a worked problem, and a fault-finding
 * investigation is not a knowledge check.
 */
export const ExperienceModeSchema = z.enum([
  "concept",
  "derivation",
  "worked-problem",
  "simulation",
  "laboratory",
  "case-study",
  "design-challenge",
  "fault-finding",
  "assessment",
  "competency",
]);

/**
 * One designed step in a learner's journey through a lesson.
 *
 * A lesson document may declare its journey explicitly. When it does, the
 * renderer presents these experiences in order, each with the presentation its
 * mode calls for. When it does not, the renderer derives a sensible journey
 * from the block sequence, so existing content is unaffected.
 *
 * `blockIds` names the content blocks that make up the experience, in order.
 * The blocks remain the single source of truth: an experience is a way of
 * teaching them, not a copy of them.
 */
export const LearningExperienceSchema = z.object({
  id: z.string().min(1),
  mode: ExperienceModeSchema,
  title: z.string().min(1),
  /** Why this experience exists: the educational purpose, not a heading. */
  purpose: z.string().optional(),
  blockIds: z.array(z.string()).min(1),
  /** A short narrative that frames the experience before the first block. */
  framing: z.string().optional(),
  /** What the learner will do, shown as a clear task. */
  learnerTask: z.string().optional(),
  /** What the learner must have done or understood before moving on. */
  exitCriteria: z.array(z.string()).default([]),
});

export type LearningExperience = z.infer<typeof LearningExperienceSchema>;
export type ExperienceMode = z.infer<typeof ExperienceModeSchema>;

/**
 * Transparent provenance for a lesson: which supplied materials and external
 * sources contributed, what is original synthesis, and what remains to verify.
 * This is rendered to learners/instructors so traceability is inspectable.
 */
export const ProvenanceReportBlockSchema = z.object({
  ...base,
  type: z.literal("provenanceReport"),
  heading: z.string().optional(),
  suppliedMaterials: z
    .array(
      z.object({
        source: z.string().min(1),
        documentId: z.string().optional(),
        sha256: z.string().optional(),
        pagesOrSections: z.string().optional(),
        contribution: z.string().min(1),
      }),
    )
    .default([]),
  externalSources: z
    .array(
      z.object({
        source: z.string().min(1),
        identifier: z.string().optional(),
        url: z.string().optional(),
        accessed: z.string().optional(),
        verification: z.string().optional(),
        contribution: z.string().min(1),
      }),
    )
    .default([]),
  synthesisNotes: z.array(z.string()).default([]),
  claimsRequiringVerification: z.array(z.string()).default([]),
  gapAnalysis: z.string().optional(),
});

/* ---------------------------------------------------------------------------
 * Engineering schematic block
 *
 * A structured, data-driven engineering diagram. Unlike the legacy `diagram`
 * block (a fixed catalogue of hand-drawn illustrations), a `schematic` block
 * describes the drawing as data — nodes, elements, annotations and teaching
 * states — and the renderer turns that data into consistent, mobile-readable
 * SVG using the shared schematic symbol library.
 *
 * When `executable` is true the circuit's component values and connections are
 * also a model: the renderer (and the content-validation tests) solve it with
 * the Vector MNA solver and display solver-derived node voltages and branch
 * currents, never hand-typed readouts. When `executable` is false the drawing
 * is an explanatory illustration, and that distinction is preserved on screen.
 * ------------------------------------------------------------------------- */

export const SchematicElementKindSchema = z.enum([
  "resistor",
  "capacitor",
  "inductor",
  "voltageSource",
  "currentSource",
  "dependentVoltageSource",
  "wire",
]);

export const SchematicNodeSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  x: z.number(),
  y: z.number(),
  /** True when this node is the reference/ground node. */
  ground: z.boolean().default(false),
});

export const SchematicElementSchema = z.object({
  id: z.string().min(1),
  kind: SchematicElementKindSchema,
  /** Component identifier shown beside the symbol, e.g. "R1". */
  label: z.string().optional(),
  /** Terminal node ids. Two for two-terminal elements; a single node for ground/label. */
  nodes: z.tuple([z.string(), z.string()]).optional(),
  /** Display value, e.g. "10 Ω", "12 V", "2 A". */
  value: z.string().optional(),
  /** Numeric value in SI base units, used by the solver when `executable`. */
  numericValue: z.number().optional(),
  /** Optional override of the element's geometric position (defaults to the midpoint of its nodes). */
  x: z.number().optional(),
  y: z.number().optional(),
});

export const SchematicAnnotationSchema = z.object({
  id: z.string().min(1),
  kind: z.enum(["nodeVoltage", "nodeLabel", "current", "voltagePolarity", "equation", "note"]),
  label: z.string().min(1),
  /** Node or element the annotation is attached to. */
  nodeId: z.string().optional(),
  elementId: z.string().optional(),
  /** Screen offset from the anchor point. */
  dx: z.number().default(0),
  dy: z.number().default(0),
  color: z.string().optional(),
});

export const SchematicStateSchema = z.object({
  id: z.string().min(1),
  /** Label shown on the reveal control, e.g. "Node voltages". */
  label: z.string().min(1),
  /** Annotation ids revealed when this state is active. */
  annotations: z.array(z.string()).default([]),
  /** Element ids emphasised when this state is active. */
  highlightElements: z.array(z.string()).default([]),
  /** Node ids emphasised when this state is active. */
  highlightNodes: z.array(z.string()).default([]),
  /** Short note rendered beneath the diagram for this teaching state. */
  note: z.string().optional(),
});

export const SchematicBlockSchema = z.object({
  ...base,
  type: z.literal("schematic"),
  heading: z.string().optional(),
  kind: z
    .enum(["circuit", "blockDiagram", "equivalentCircuit", "waveform", "graph"])
    .default("circuit"),
  caption: z.string().min(1),
  description: z.string().optional(),
  /** Canonical circuit id (see src/engineering/circuits.ts) when the topology is shared. */
  circuitRef: z.string().optional(),
  /** Inline topology, used when `circuitRef` is absent. */
  nodes: z.array(SchematicNodeSchema).default([]),
  elements: z.array(SchematicElementSchema).default([]),
  annotations: z.array(SchematicAnnotationSchema).default([]),
  /** Ordered teaching states; annotations are revealed progressively. */
  states: z.array(SchematicStateSchema).default([]),
  /** True when the circuit is an executable model (validated by the solver). */
  executable: z.boolean().default(false),
  /** True when the learner can step through states / highlight branches. */
  interactive: z.boolean().default(false),
  /** SVG viewBox dimensions. */
  viewBox: z.tuple([z.number(), z.number()]).default([640, 360]),
});

/* ---------------------------------------------------------------------------
 * In-platform code playground
 *
 * A practice block in which the learner edits real code and runs it inside the
 * lesson. Web and JavaScript run in a sandboxed iframe; Python and Java run in
 * a deliberately small, documented teaching interpreter implemented in plain
 * TypeScript. Nothing is evaluated in the parent document and no local tooling
 * or third-party application is required.
 * ------------------------------------------------------------------------- */

export const CodePlaygroundLanguageSchema = z.enum([
  "web",
  "javascript",
  "python",
  "java",
]);

export const CodePlaygroundBlockSchema = z.object({
  ...base,
  type: z.literal("codePlayground"),
  heading: z.string().optional(),
  /** What the learner should do with the starter code. */
  prompt: z.string().min(1),
  language: CodePlaygroundLanguageSchema.default("web"),
  /** Files are separate so the web runner can compose HTML, CSS and JavaScript. */
  starterHtml: z.string().default(""),
  starterCss: z.string().default(""),
  starterJavaScript: z.string().default(""),
  starterPython: z.string().default(""),
  starterJava: z.string().default(""),
  /** One concrete change the learner should make before running. */
  task: z.string().optional(),
  /** Optional substring; when present the playground offers a self-check. */
  expectedOutput: z.string().optional(),
  /** Progressive hints that do not give away the full solution. */
  hints: z.array(z.string()).default([]),
  editorRows: z.number().int().min(4).max(30).default(12),
  showPreview: z.boolean().default(true),
  showConsole: z.boolean().default(true),
});

export const ContentBlockSchema = z.discriminatedUnion("type", [
  ExplanationBlockSchema,
  TerminologyBlockSchema,
  EquationBlockSchema,
  DiagramBlockSchema,
  WorkedExampleBlockSchema,
  TechnicalTableBlockSchema,
  DatasheetBlockSchema,
  ExperimentBlockSchema,
  SimulationBlockSchema,
  CircuitBlockSchema,
  SchematicBlockSchema,
  GuidedCalculationBlockSchema,
  QuestionSetBlockSchema,
  OpenResponseBlockSchema,
  ScenarioBlockSchema,
  PracticalBlockSchema,
  MisconceptionsBlockSchema,
  ReferencesBlockSchema,
  RubricBlockSchema,
  SummaryBlockSchema,
  CompetencyEvidenceBlockSchema,
  ProvenanceReportBlockSchema,
  CodePlaygroundBlockSchema,
]);

export type ContentBlock = z.infer<typeof ContentBlockSchema>;
export type ContentBlockType = ContentBlock["type"];
export type CodePlaygroundBlock = z.infer<typeof CodePlaygroundBlockSchema>;
export type CodePlaygroundLanguage = z.infer<typeof CodePlaygroundLanguageSchema>;
export type SchematicBlock = z.infer<typeof SchematicBlockSchema>;
export type SchematicElement = z.infer<typeof SchematicElementSchema>;
export type SchematicNode = z.infer<typeof SchematicNodeSchema>;
export type SchematicAnnotation = z.infer<typeof SchematicAnnotationSchema>;
export type SchematicState = z.infer<typeof SchematicStateSchema>;

export const LessonObjectiveSchema = z.object({
  id: ObjectiveIdSchema,
  statement: z.string().min(1),
  kind: z.enum(["know", "do", "prove"]).default("know"),
});

export const LessonContentDocumentSchema = z.object({
  id: z.string().min(1),
  courseId: z.string().min(1),
  moduleId: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().optional(),
  estimatedMinutes: z.number().int().nonnegative(),
  prerequisites: z.array(z.string()).default([]),
  /** Declared instructional pattern for this lesson (see docs/academic-transformation/04). */
  instructionalPattern: z.string().optional(),
  /** How the lesson develops the intended capability (VIQS v1.1). */
  instructionalApproach: z
    .enum(["conceptual", "procedural", "analytical", "investigative", "integrative"])
    .optional(),
  objectives: z.array(LessonObjectiveSchema).min(1),
  blocks: z.array(ContentBlockSchema).min(1),
  /** The designed learner journey. Optional: derived from blocks when absent. */
  experiences: z.array(LearningExperienceSchema).optional(),
  references: z.array(ReferenceItemSchema).default([]),
  provenance: z
    .object({
      origin: z.enum(["authored", "migrated"]).default("authored"),
      sourceLessonId: z.string().optional(),
      migratedAt: z.string().optional(),
      /** True when the document still needs a subject-matter review. */
      requiresReview: z.boolean().default(false),
      note: z.string().optional(),
      /** Structured traceability: uploaded materials that contributed. */
      suppliedMaterials: z
        .array(
          z.object({
            source: z.string(),
            documentId: z.string().optional(),
            sha256: z.string().optional(),
            pagesOrSections: z.string().optional(),
            contribution: z.string().optional(),
          }),
        )
        .default([]),
      /** Structured traceability: external/independent sources consulted. */
      externalSources: z
        .array(
          z.object({
            source: z.string(),
            identifier: z.string().optional(),
            url: z.string().optional(),
            accessed: z.string().optional(),
            verification: z.string().optional(),
            contribution: z.string().optional(),
          }),
        )
        .default([]),
      /** What Vector authored as original synthesis (distinct from sources). */
      synthesis: z.array(z.string()).default([]),
      /** Claims or areas that still need verification/review. */
      verificationNotes: z.array(z.string()).default([]),
      /** Reference to a gap-analysis artifact, if any. */
      gapAnalysisRef: z.string().optional(),
      /** Marks lessons rebuilt under the knowledge-integration correction workflow. */
      correctionWorkflow: z.boolean().optional(),
    })
    .default({ origin: "authored", requiresReview: false }),
  review: z.object({
    reviewer: z.string().default("unreviewed"),
    reviewDate: z.string().optional(),
    reviewVersion: z.string().default("1.0.0"),
    status: z.enum(["unreviewed", "in-review", "approved"]).default("unreviewed"),
  }),
  integrity: z.object({
    /** Claims that are established scientific/engineering principles. */
    establishedPrinciples: z.array(z.string()).default([]),
    /** Simplified educational models used in the lesson. */
    educationalModels: z.array(z.string()).default([]),
    /** Illustrative data used in examples (never presented as measured). */
    illustrativeData: z.array(z.string()).default([]),
    /** Manufacturer-specific data (only where a real datasheet is referenced). */
    manufacturerData: z.array(z.string()).default([]),
    /** Requirements/thresholds quoted from standards or regulation. */
    engineeringRequirements: z.array(z.string()).default([]),
  }),
});

export type LessonContentDocument = z.infer<typeof LessonContentDocumentSchema>;
export type LessonObjective = z.infer<typeof LessonObjectiveSchema>;
export type ReferenceItem = z.infer<typeof ReferenceItemSchema>;
