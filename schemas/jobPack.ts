// Job-pack schema for the job-first redesign.
//
// A job pack is the unit that replaces a lesson: one real job a customer
// might ask for, written so a beginner can do it safely, measure what
// happened, and capture evidence. The schema is deliberately strict about
// the parts that make a pack practical rather than theoretical — a safety
// gate with stop rules, sequential steps, measurement checkpoints with
// fault branches, common mistakes, evidence to capture and an honest
// review status are all required, not optional decoration.
//
// See docs/REDESIGN_JOB_FIRST.md for the blueprint this schema enforces.

import { z } from "zod";

const text = z.string().trim().min(1);
const textList = (min: number) => z.array(text).min(min);

export const JobPackToolSchema = z
  .object({
    name: text,
    purpose: text,
    /** Locally obtainable substitutes, or an empty list if there are none. */
    alternatives: z.array(text),
  })
  .strict();

export const JobPackMaterialSchema = z
  .object({
    name: text,
    /** How to choose it: what to read on the label or in the manual. */
    specification: text,
    alternatives: z.array(text),
    notes: text,
  })
  .strict();

export const JobPackSafetySchema = z
  .object({
    /** Checks that must pass before any work starts. */
    gate: textList(4),
    /** Conditions under which the learner must stop and get help. */
    stopRules: textList(4),
    ppe: textList(2),
  })
  .strict();

export const JobPackStepSchema = z
  .object({
    id: text,
    title: text,
    /** The action, in plain language, one step at a time. */
    action: text,
    detail: text,
    warning: text.optional(),
    /** Checkpoint the learner must measure at this step, if any. */
    checkpointId: text.optional(),
  })
  .strict();

export const JobPackFaultBranchSchema = z
  .object({
    ifYouRead: text,
    likelyCause: text,
    checkNext: text,
    /** True when this reading means stop work, not keep troubleshooting. */
    stop: z.boolean(),
  })
  .strict();

export const JobPackCheckpointSchema = z
  .object({
    id: text,
    title: text,
    howToMeasure: text,
    /**
     * What a good result looks like. Conditional where it depends on the
     * equipment: teach the learner to read the label, not a false constant.
     */
    expected: text,
    branches: z.array(JobPackFaultBranchSchema).min(3),
  })
  .strict();

export const JobPackMistakeSchema = z
  .object({
    mistake: text,
    whyItMatters: text,
    doInstead: text,
  })
  .strict();

export const JobPackTheorySchema = z
  .object({
    title: text,
    plainEnglish: text,
    /** Why the learner needs this idea for the job in front of them. */
    whyItMattersNow: text,
  })
  .strict();

export const JobPackEvidenceSchema = z
  .object({
    id: text,
    capture: text,
    why: text,
  })
  .strict();

/**
 * How far the evidence from this pack can take a learner. Only the last two
 * levels count towards being an installer; see the redesign blueprint.
 */
export const JobPackSignOffLevelSchema = z.enum([
  "watched",
  "practised",
  "supervised",
  "independent-verified",
]);

export const JobPackReviewStatusSchema = z.enum([
  "needs-practitioner-review",
  "practitioner-reviewed",
  "approved",
]);

export const JobPackSchema = z
  .object({
    id: z
      .string()
      .regex(/^job-\d{2}-[a-z0-9-]+$/, "id must look like job-01-short-name"),
    version: text,
    sequence: z.number().int().positive(),
    stage: text,
    title: text,
    subtitle: text,
    pathway: text,
    estimatedMinutes: z.number().int().positive(),
    difficulty: z.enum(["beginner", "intermediate", "advanced"]),
    /** Ids of job packs that must come first. */
    prerequisites: z.array(text),
    customerSituation: text,
    finishedResult: text,
    canDoAfter: textList(3),
    tools: z.array(JobPackToolSchema).min(4),
    materials: z.array(JobPackMaterialSchema).min(2),
    safety: JobPackSafetySchema,
    steps: z.array(JobPackStepSchema).min(10),
    checkpoints: z.array(JobPackCheckpointSchema).min(4),
    commonMistakes: z.array(JobPackMistakeSchema).min(5),
    theory: z.array(JobPackTheorySchema).min(3),
    practiceVariation: z
      .object({
        title: text,
        task: text,
        successLooksLike: text,
      })
      .strict(),
    evidence: z.array(JobPackEvidenceSchema).min(4),
    signOff: z
      .object({
        level: JobPackSignOffLevelSchema,
        statement: text,
        assessorChecks: textList(4),
      })
      .strict(),
    review: z
      .object({
        status: JobPackReviewStatusSchema,
        note: text,
      })
      .strict(),
    offlineNotes: textList(2),
  })
  .strict()
  .superRefine((pack, ctx) => {
    const checkUnique = (ids: string[], path: string, label: string) => {
      const seen = new Set<string>();
      ids.forEach((id, index) => {
        if (seen.has(id)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [path, index, "id"],
            message: `duplicate ${label} id "${id}"`,
          });
        }
        seen.add(id);
      });
    };
    checkUnique(pack.steps.map((s) => s.id), "steps", "step");
    checkUnique(pack.checkpoints.map((c) => c.id), "checkpoints", "checkpoint");
    checkUnique(pack.evidence.map((e) => e.id), "evidence", "evidence");

    const checkpointIds = new Set(pack.checkpoints.map((c) => c.id));
    pack.steps.forEach((step, index) => {
      if (step.checkpointId && !checkpointIds.has(step.checkpointId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["steps", index, "checkpointId"],
          message: `step references unknown checkpoint "${step.checkpointId}"`,
        });
      }
    });

    // Every checkpoint must be reached from a step, otherwise the learner
    // is never told to take that measurement.
    const referenced = new Set(
      pack.steps.map((s) => s.checkpointId).filter((id): id is string => Boolean(id)),
    );
    pack.checkpoints.forEach((checkpoint, index) => {
      if (!referenced.has(checkpoint.id)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["checkpoints", index, "id"],
          message: `checkpoint "${checkpoint.id}" is not referenced by any step`,
        });
      }
    });

    if (pack.prerequisites.includes(pack.id)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["prerequisites"],
        message: "a job pack cannot be its own prerequisite",
      });
    }
  });

export type JobPack = z.infer<typeof JobPackSchema>;
export type JobPackStep = z.infer<typeof JobPackStepSchema>;
export type JobPackCheckpoint = z.infer<typeof JobPackCheckpointSchema>;
export type JobPackSignOffLevel = z.infer<typeof JobPackSignOffLevelSchema>;
