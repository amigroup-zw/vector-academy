import course1Json from "../../content/courses/electrical-fundamentals.json";
import course2Json from "../../content/courses/dc-power-systems.json";
import course3Json from "../../content/courses/switching-protection.json";
import course4Json from "../../content/courses/measurement-instrumentation.json";
import course5Json from "../../content/courses/solar-pv-pilot.json";
import { CourseSchema } from "../../schemas/course";
import type { Course } from "../../schemas/course";

export const courseJsons = [course1Json, course2Json, course3Json, course4Json, course5Json];

export const courses: Course[] = courseJsons.map((c) => CourseSchema.parse(c) as unknown as Course);

export const primaryCourse: Course = courses[0];

// Backwards-compatible single-course alias used by existing code paths.
export const course: Course = primaryCourse;

export interface PathwayStage {
  id: string;
  title: string;
  description: string;
  moduleIds: string[];
  courseId: string;
}

export const pathways: PathwayStage[] = [
  {
    id: "foundations",
    title: "Stage 1 — Foundations of DC Systems",
    description: "Circuit theory, component behaviour and fundamental measurement concepts.",
    moduleIds: ["m1"],
    courseId: "electrical-fundamentals",
  },
  {
    id: "measurement-safety",
    title: "Stage 2 — Measurement and Safe Fault-Finding",
    description: "Instrument technique, isolation discipline and diagnostic reasoning.",
    moduleIds: ["m2"],
    courseId: "electrical-fundamentals",
  },
  {
    id: "practical-faults",
    title: "Stage 3 — Practical Investigation",
    description: "Integrated diagnosis, repair and competency evidence.",
    moduleIds: ["m3"],
    courseId: "electrical-fundamentals",
  },
  {
    id: "dc-power",
    title: "Stage 4 — DC Power Systems",
    description: "Series/parallel networks, batteries and internal resistance.",
    moduleIds: ["dc2-m1", "dc2-m2"],
    courseId: "dc-power-systems",
  },
  {
    id: "switching-protection",
    title: "Stage 5 — Switching and Protection",
    description: "Switches, fuses, breakers and safe isolation.",
    moduleIds: ["sp-m1", "sp-m2"],
    courseId: "switching-protection",
  },
  {
    id: "measurement",
    title: "Stage 6 — Measurement and Instrumentation",
    description: "Multimeter technique and safe measurement practice.",
    moduleIds: ["mi-m1", "mi-m2"],
    courseId: "measurement-instrumentation",
  },
  {
    id: "solar-pv-pilot",
    title: "Stage 7 — Solar PV Engineering (Pilot)",
    description: "Pilot module: solar energy science, PV conversion, module characteristics, string design and DC fault-finding.",
    moduleIds: ["pv-pilot-m1", "pv-pilot-m2", "pv-pilot-m3"],
    courseId: "solar-pv-pilot",
  },
];

export interface Competency {
  id: string;
  name: string;
  category: "Circuit analysis" | "Measurement" | "Safety" | "Diagnosis" | "Repair";
  status: "not_started" | "in_progress" | "demonstrated" | "not_assessed";
  /** Lessons whose completion provides theoretical evidence for this competency. */
  knowledgeRefs: string[];
  /** Scenarios whose scored attempts provide simulated evidence. */
  simulatedSources: string[];
  /** True when physical, supervised performance is required to verify it. */
  requiresVerifiedPerformance: boolean;
}

export const engineeringCompetencies: Competency[] = [
  {
    id: "c1", name: "Explain DC circuit topology", category: "Circuit analysis", status: "not_started",
    knowledgeRefs: ["l1", "l3"], simulatedSources: [], requiresVerifiedPerformance: false,
  },
  {
    id: "c2", name: "Apply Ohm's law and series analysis", category: "Circuit analysis", status: "not_started",
    knowledgeRefs: ["l2", "dc2-l1", "dc2-l2"], simulatedSources: [], requiresVerifiedPerformance: false,
  },
  {
    id: "c3", name: "Select and use DC voltage measurement technique", category: "Measurement", status: "not_started",
    knowledgeRefs: ["l5", "mi-l1", "mi-l2"], simulatedSources: ["lamp-12v-open-fuse"], requiresVerifiedPerformance: false,
  },
  {
    id: "c4", name: "Perform safe resistance/continuity testing", category: "Safety", status: "not_started",
    knowledgeRefs: ["l6", "l7", "sp-l4", "sp-l5"], simulatedSources: ["lamp-12v-open-fuse"], requiresVerifiedPerformance: true,
  },
  {
    id: "c5", name: "Diagnose an open electrical fault from evidence", category: "Diagnosis", status: "not_started",
    knowledgeRefs: ["l3", "l10"], simulatedSources: ["lamp-12v-open-fuse"], requiresVerifiedPerformance: false,
  },
  {
    id: "c6", name: "Repair and verify a simple DC circuit", category: "Repair", status: "not_started",
    knowledgeRefs: ["l8", "l9"], simulatedSources: ["lamp-12v-open-fuse"], requiresVerifiedPerformance: true,
  },
];

export interface TechnicalResource {
  id: string;
  title: string;
  type: "Specification" | "Reference" | "Standard" | "Lesson";
  source: string;
  detail: string;
  updated: string;
}

export const technicalResources: TechnicalResource[] = [
  { id: "r1", title: "DC circuit fundamentals", type: "Reference", source: "Vector Course Content", detail: "Voltage, current, resistance and power relationships.", updated: "2026-11-12" },
  { id: "r2", title: "Multimeter safe-use procedure", type: "Standard", source: "Vector Safety Curriculum", detail: "Voltage before isolation; isolation before resistance/continuity.", updated: "2026-11-12" },
  { id: "r3", title: "Fuse protection principles", type: "Specification", source: "Vector Scenario Library", detail: "Open-fuse symptom, expected observations and repair path.", updated: "2026-11-12" },
];

export const labs = [
  {
    id: "lamp-12v-open-fuse",
    title: "12 V DC Lamp — Open Fault",
    scenarioId: "lamp-12v-open-fuse",
    difficulty: "Beginner" as const,
    minutes: 30,
    objectives: courses[0].modules[2]?.lessons[0]?.outcomes ?? [],
  },
];

export const virtualLabs = [
  {
    id: "pv-lab",
    title: "PV Module and String Characterisation",
    route: "#/lab-pv",
    difficulty: "Intermediate" as const,
    minutes: 40,
    objectives: [
      "Observe how irradiance and cell temperature change module characteristics",
      "Compare series and parallel configurations",
      "Investigate partial shading and bypass diode behaviour",
      "Locate the maximum power point and check inverter compatibility",
    ],
  },
];
