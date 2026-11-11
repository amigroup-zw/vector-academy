import { z } from "zod";

export const ComponentSchema = z.object({
  id: z.string().min(1),
  type: z.enum(["battery", "fuse", "switch", "lamp", "resistor", "wire", "testPoint"]),
  label: z.string().min(1),
  nodes: z.tuple([z.string(), z.string()]),
  params: z.record(z.union([z.number(), z.string(), z.boolean()])).optional(),
  initialState: z
    .object({
      closed: z.boolean().optional(),
      blown: z.boolean().optional(),
      removed: z.boolean().optional(),
    })
    .optional(),
});

export const CircuitSchema = z.object({
  id: z.string().min(1),
  nodes: z.array(z.string().min(1)).min(1),
  groundNode: z.string().min(1),
  components: z.array(ComponentSchema).min(1),
  testPoints: z.array(z.object({ id: z.string().min(1), nodeId: z.string().min(1), label: z.string().min(1) })).min(1),
});

export const FaultSchema = z.object({
  id: z.string().min(1),
  type: z.enum(["open", "short", "degraded", "reversed_polarity", "extra_resistance"]),
  componentId: z.string().min(1),
  params: z.record(z.union([z.number(), z.string(), z.boolean()])).optional(),
});

export const AssessmentSchema = z.object({
  weights: z.object({ diagnosis: z.number(), method: z.number(), safety: z.number() }),
  passingScore: z.number(),
});

export const ScenarioSchema = z.object({
  scenarioId: z.string().min(1),
  version: z.string().min(1),
  title: z.string().min(1),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]),
  learningOutcomes: z.array(z.string()).min(1),
  circuit: CircuitSchema,
  fault: FaultSchema,
  initialSymptoms: z.array(z.string()).min(1),
  expectedObservations: z.array(z.string()).min(1),
  validDiagnosticPaths: z.array(z.string()).min(1),
  modelSolution: z.array(z.string()).min(1),
  explanation: z.string().min(1),
  safetyRequirements: z.array(z.string()).min(1),
  assessment: AssessmentSchema,
  reviewer: z.string().min(1),
  reviewDate: z.string().min(1),
  reviewVersion: z.string().min(1),
  technicalReferences: z.array(z.string()),
  limitationNotice: z.string().min(1),
});

export type ScenarioZ = z.infer<typeof ScenarioSchema>;