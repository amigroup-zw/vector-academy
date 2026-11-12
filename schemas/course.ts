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
});

export const ModuleSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  lessons: z.array(LessonSchema),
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
});

export type Course = z.infer<typeof CourseSchema>;
export type Module = z.infer<typeof ModuleSchema>;
export type Lesson = z.infer<typeof LessonSchema>;
export type KnowledgeCheck = z.infer<typeof KnowledgeCheckSchema>;