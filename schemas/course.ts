import { z } from "zod";

export const KnowledgeCheckSchema = z.object({
  id: z.string(),
  question: z.string(),
  options: z.array(z.string()).min(2),
  correctIndex: z.number().int().nonnegative(),
  explanation: z.string(),
  /** Progressive hints. Each hint teaches a concept; none reveals the answer outright. */
  hints: z.array(z.string()).default([]),
  /** Misconception taught when the corresponding option index is selected. */
  misconceptions: z.record(z.string()).default({}),
  /** Optional prompt requiring the learner to justify, not just select. */
  reasoningPrompt: z.string().optional(),
  /** Rubric for the reasoning response, shown after submission. */
  reasoningCriteria: z.array(z.string()).default([]),
});

export const LessonSchema = z.object({
  id: z.string(),
  title: z.string(),
  type: z.enum(["lesson", "knowledge_check", "lab", "assessment"]),
  /** Legacy plain-text body. Optional when the lesson uses structured content blocks. */
  content: z.string().default(""),
  /** Key of a structured lesson content document in content/lessons/. */
  contentRef: z.string().optional(),
  outcomes: z.array(z.string()).default([]),
  knowledgeChecks: z.array(KnowledgeCheckSchema).default([]),
  labId: z.string().optional(),
  estimatedMinutes: z.number().optional(),
  reviewer: z.string().optional(),
  reviewDate: z.string().optional(),
  /** Mobile-first academic extensions (optional, backward compatible). */
  topicId: z.string().optional(),
  sequence: z.number().int().positive().optional(),
  prerequisites: z.array(z.string()).default([]),
  assessmentRefs: z.array(z.string()).default([]),
  sourceRefs: z.array(z.string()).default([]),
});

export const SyllabusTopicSchema = z.object({
  id: z.string(),
  number: z.string(),
  title: z.string(),
  subtopics: z.array(z.string()).default([]),
  lessonIds: z.array(z.string()).default([]),
  estimatedMinutes: z.number().optional(),
  assessmentRefs: z.array(z.string()).default([]),
  sourceRefs: z.array(z.string()).default([]),
});

export const SyllabusModuleSchema = z.object({
  number: z.number().int().positive(),
  title: z.string(),
  description: z.string(),
  estimatedMinutes: z.number().optional(),
  topics: z.array(SyllabusTopicSchema).default([]),
  practicalActivities: z.array(z.string()).default([]),
  assessments: z.array(z.string()).default([]),
  dependencies: z.array(z.string()).default([]),
  outcomes: z.array(z.string()).default([]),
});

export const SyllabusSchema = z.object({
  modules: z.array(SyllabusModuleSchema).default([]),
});

export const ModuleSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  lessons: z.array(LessonSchema),
  /** Optional topic-level grouping for the mobile-first syllabus. */
  topics: z.array(SyllabusTopicSchema).default([]),
});

/**
 * A source document held in the VECTOR source library that the course was
 * built from. The sha256 ties the course back to the exact file that was
 * read, so any statement in the course can be traced to a source artefact.
 */
export const SourceDocumentSchema = z.object({
  /** VECTOR inventory id, e.g. DOC-1D8197A36CC3. */
  documentId: z.string(),
  /** A human-readable title for the document. */
  label: z.string().optional(),
  filename: z.string(),
  /** VECTOR subject folder the document belongs to. */
  subject: z.string(),
  /** SHA-256 of the source file. */
  sha256: z.string(),
  /** Pages of the source that this course draws on. */
  pages: z.array(z.number().int().positive()).default([]),
  /** How the material was used. */
  usage: z.enum(["primary-source", "reference", "laboratory-procedure", "assessment"]).default("reference"),
  /** Verification state of the material itself. */
  verified: z.enum(["title-verified", "full-text-verified", "pending-review"]).default("pending-review"),
  access: z.enum(["publisher", "open", "library", "manufacturer", "standards-body"]).default("library"),
});

/**
 * The VECTOR curriculum blueprint describes six levels, eight strands and a
 * module map. Every course declares where it sits in that architecture so the
 * programme reads as one coherent qualification rather than a set of files.
 */
export const VectorCurriculumSchema = z.object({
  /** Blueprint level, 1 (Foundation) to 6 (Advanced industrial systems). */
  level: z.number().int().min(1).max(6),
  /** Blueprint strand id and name, e.g. "S2 Components & equipment". */
  strand: z.string().min(1),
  /** Blueprint module ids this course delivers, e.g. ["EQP-01", "EQP-02"]. */
  blueprintModules: z.array(z.string()).default([]),
  /** Delivery tier, which determines what the course can evidence. */
  deliveryTier: z.enum([
    "Tier 0 - Conceptual simulator",
    "Tier 1 - Vector Engine scenario",
    "Tier 2 - Virtual bench",
    "Tier 3 - Supervised physical bench",
  ]),
  /** Source licensing category from the VECTOR content licensing register. */
  licensingCategory: z.enum(["A - reusable", "B - reference/link/verify", "C - commercial/proprietary"]),
  /** What the jurisdiction note must make explicit for safety content. */
  jurisdictionNote: z.string().min(1),
  /** Canonical VECTOR competency ids addressed by the course. */
  competencyIds: z.array(z.string()).default([]),
  /** Source documents the course was built from. */
  sourceDocuments: z.array(SourceDocumentSchema).default([]),
});

export const CourseSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]),
  outcomes: z.array(z.string()),
  prerequisites: z.array(z.string()).default([]),
  estimatedHours: z.number(),
  modules: z.array(ModuleSchema),
  reviewer: z.string(),
  reviewDate: z.string(),
  reviewVersion: z.string(),
  technicalReferences: z.array(z.string()).default([]),
  limitationNotice: z.string().optional(),
  /** Where this course sits in the VECTOR curriculum architecture. */
  vector: VectorCurriculumSchema,
  /** Mobile-first academic identity extensions (optional, backward compatible). */
  code: z.string().optional(),
  subjectCategory: z.string().optional(),
  academicLevel: z.string().optional(),
  requiredEquipment: z.array(z.string()).default([]),
  requiredSoftware: z.array(z.string()).default([]),
  assessmentMethodology: z.string().optional(),
  syllabus: SyllabusSchema.optional(),
});

export type Course = z.infer<typeof CourseSchema>;
export type Module = z.infer<typeof ModuleSchema>;
export type Lesson = z.infer<typeof LessonSchema>;
export type KnowledgeCheck = z.infer<typeof KnowledgeCheckSchema>;
export type SourceDocument = z.infer<typeof SourceDocumentSchema>;
export type VectorCurriculum = z.infer<typeof VectorCurriculumSchema>;