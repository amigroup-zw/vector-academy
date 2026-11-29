import course1Json from "../../content/courses/electrical-fundamentals.json";
import course2Json from "../../content/courses/dc-power-systems.json";
import course3Json from "../../content/courses/switching-protection.json";
import course4Json from "../../content/courses/measurement-instrumentation.json";
import course5Json from "../../content/courses/solar-pv-engineering.json";
import course6Json from "../../content/courses/network-analysis-dc-phase2.json";
import course7Json from "../../content/courses/electronic-components.json";
import course8Json from "../../content/courses/microcontrollers-embedded.json";
import course9Json from "../../content/courses/telecommunications-fundamentals.json";
import course10Json from "../../content/courses/semiconductor-diode-foundations.json";
import pythonProgrammingJson from "../../content/courses/python-programming.json";
import webDevelopmentJson from "../../content/courses/web-development.json";
import javaProgrammingJson from "../../content/courses/java-programming.json";
import objectOrientedProgrammingJson from "../../content/courses/object-oriented-programming.json";
import dataAnalysisJson from "../../content/courses/data-analysis.json";
import softwareEngineeringJson from "../../content/courses/software-engineering.json";
import cybersecurityJson from "../../content/courses/cybersecurity.json";
import subjectRegisterJson from "../../content/subjects/vector-subjects.json";
import { CourseSchema } from "../../schemas/course";
import type { Course } from "../../schemas/course";

export const courseJsons = [
  course1Json,
  course2Json,
  course3Json,
  course4Json,
  course5Json,
  course6Json,
  course7Json,
  course8Json,
  course9Json,
  course10Json,
  pythonProgrammingJson,
  webDevelopmentJson,
  javaProgrammingJson,
  objectOrientedProgrammingJson,
  dataAnalysisJson,
  softwareEngineeringJson,
  cybersecurityJson,
];

export const courses: Course[] = courseJsons.map((c) => CourseSchema.parse(c) as unknown as Course);

export const primaryCourse: Course = courses[0];

// Backwards-compatible single-course alias used by existing code paths.
export const course: Course = primaryCourse;

/* ---------------------------------------------------------------------------
 * VECTOR subject register
 *
 * The register describes every subject in the VECTOR source library: how much
 * material each holds, which documents have been extracted, and whether the
 * platform teaches it. It is the map of the whole programme, including the
 * parts that are mapped but not yet authored.
 * ------------------------------------------------------------------------- */

export interface VectorSubject {
  id: string;
  title: string;
  sourceFolder: string;
  documents: number;
  pages: number;
  laboratoryHandouts: number;
  assessmentDocuments: number;
  lectureDocuments: number;
  extractedDocuments: number;
  documentsWithDiagrams: number;
  documentsWithEquations: number;
  status: "authored" | "partially-authored" | "mapped";
  courseId: string | null;
  note: string;
}

export interface VectorSubjectRegister {
  generatedAt: string;
  source: string;
  method: string;
  totals: {
    subjects: number;
    documents: number;
    pages: number;
    extractedDocuments: number;
    authoredSubjects: number;
    mappedSubjects: number;
  };
  subjects: VectorSubject[];
}

export const subjectRegister = subjectRegisterJson as unknown as VectorSubjectRegister;

/* ---------------------------------------------------------------------------
 * Learning pathways
 *
 * A pathway stage is a coherent block of work. Every module in the
 * programme belongs to exactly one stage, so the path from the first lesson
 * to the final assessment covers the whole catalogue with no gaps.
 * ------------------------------------------------------------------------- */

export interface PathwayStage {
  id: string;
  title: string;
  description: string;
  moduleIds: string[];
  courseId: string;
  /** The VECTOR curriculum level this stage sits at. */
  level: number;
}

export const pathways: PathwayStage[] = [
  {
    id: "stage-1-foundations",
    title: "Stage 1 — Circuit Foundations",
    description: "Quantities, Ohm's law and power, series and parallel circuits.",
    moduleIds: ["ef-m1", "ef-m2", "na-m1"],
    courseId: "electrical-fundamentals",
    level: 1,
  },
  {
    id: "stage-2-network-laws",
    title: "Stage 2 — Network Laws and Theorems",
    description: "Kirchhoff's laws, nodal and mesh analysis, superposition, Thevenin and Norton.",
    moduleIds: ["ef-m3", "ef-m4", "na-m2"],
    courseId: "electrical-fundamentals",
    level: 1,
  },
  {
    id: "stage-3-measurement-safety",
    title: "Stage 3 — Measurement and Safe Working",
    description: "Instrument technique, meter loading, isolation discipline and safe measurement.",
    moduleIds: ["ef-m5"],
    courseId: "electrical-fundamentals",
    level: 1,
  },
  {
    id: "stage-4-practical-faults",
    title: "Stage 4 — Practical Investigation and Assessment",
    description: "Integrated laboratories, the engineering challenge and the course assessment.",
    moduleIds: ["ef-m6"],
    courseId: "electrical-fundamentals",
    level: 1,
  },
  {
    id: "stage-5-dc-power",
    title: "Stage 5 — DC Power Systems",
    description: "Kirchhoff analysis, Thevenin and Norton equivalents, batteries, banks and DC distribution.",
    moduleIds: ["dc2-m1", "dc2-m2", "dc2-m3", "dc2-m4"],
    courseId: "dc-power-systems",
    level: 2,
  },
  {
    id: "stage-6-switching-protection",
    title: "Stage 6 — Switching, Protection and Safe Isolation",
    description: "Switches, fuses, breakers, prospective fault current, isolation, proving dead and lockout.",
    moduleIds: ["sp-m1", "sp-m2", "sp-m3"],
    courseId: "switching-protection",
    level: 3,
  },
  {
    id: "stage-7-measurement",
    title: "Stage 7 — Measurement and Instrumentation",
    description: "Multimeter technique, safe measurement practice, interpretation and calibration awareness.",
    moduleIds: ["mi-m1", "mi-m2", "mi-m3"],
    courseId: "measurement-instrumentation",
    level: 2,
  },
  {
    id: "stage-8-components",
    title: "Stage 8 — Electronic Components and Semiconductor Devices",
    description: "Passive components, the P-N junction, diodes, active devices, op-amps, power supplies and sensors.",
    moduleIds: ["cmp-m1", "cmp-m2", "cmp-m3", "cmp-m4", "cmp-m5", "cmp-m6"],
    courseId: "electronic-components",
    level: 2,
  },
  {
    id: "stage-9-nonlinear-lab",
    title: "Stage 9 — Non-Linear Elements Laboratory",
    description: "Diode characteristics, static and dynamic resistance, and the comparison of theory with measurement.",
    moduleIds: ["na-m3", "na-m4"],
    courseId: "network-analysis-dc-phase2",
    level: 1,
  },
  {
    id: "stage-10-solar-pv",
    title: "Stage 10 — Solar PV Engineering",
    description: "A full engineering and practical training programme: solar resource and PV physics, electrical engineering, system architectures, component selection, site assessment, design calculations, drawings, installation, testing, commissioning, fault diagnosis, maintenance and professional practice.",
    moduleIds: ["pv-m1", "pv-m2", "pv-m3", "pv-m4", "pv-m5", "pv-m6", "pv-m7", "pv-m8", "pv-m9", "pv-m10", "pv-m11", "pv-m12"],
    courseId: "solar-pv-engineering",
    level: 4,
  },
  {
    id: "stage-11-microcontrollers",
    title: "Stage 11 — Microcontrollers and Embedded Systems",
    description: "Digital logic, sequential design, hardware description, microcontroller architecture, low-power design and the ARM family.",
    moduleIds: ["mcu-m1", "mcu-m2", "mcu-m3", "mcu-m4", "mcu-m5"],
    courseId: "microcontrollers-embedded",
    level: 6,
  },
  {
    id: "stage-12-telecommunications",
    title: "Stage 12 — Fundamentals of Telecommunications",
    description: "Information and coding, the channel, modulation, multiple access, cellular operation and optical transmission.",
    moduleIds: ["tel-m1", "tel-m2", "tel-m3", "tel-m4", "tel-m5"],
    courseId: "telecommunications-fundamentals",
    level: 2,
  },
  {
    id: "stage-demo-diode-foundations",
    title: "Demonstration — Semiconductor Diode Foundations",
    description: "Proof-of-quality rebuilt course integrating uploaded materials and independently consulted external sources with structured provenance and gap analysis.",
    moduleIds: ["sdf-m1", "sdf-m2"],
    courseId: "semiconductor-diode-foundations",
    level: 2,
  },
  {
    id: "stage-13-python-programming",
    title: "Stage 13 — Python Programming",
    description: "Edit and run Python in the platform: values, decisions, loops, functions, collections and a small log analyser.",
    moduleIds: ["py-m1", "py-m2", "py-m3", "py-m4", "py-m5", "py-m6", "py-m7"],
    courseId: "python-programming",
    level: 1,
  },
  {
    id: "stage-14-web-development",
    title: "Stage 14 — Web Development",
    description: "Build pages with HTML, CSS and JavaScript, then test layout, events and an accessible profile page in a sandbox.",
    moduleIds: ["wd-m1", "wd-m2", "wd-m3", "wd-m4", "wd-m5", "wd-m6", "wd-m7"],
    courseId: "web-development",
    level: 1,
  },
  {
    id: "stage-15-java-programming",
    title: "Stage 15 — Java Programming",
    description: "Write small Java programs with the teaching subset: structure, control flow, arrays, methods, objects and a grade book.",
    moduleIds: ["java-m1", "java-m2", "java-m3", "java-m4", "java-m5", "java-m6"],
    courseId: "java-programming",
    level: 1,
  },
  {
    id: "stage-16-object-oriented-programming",
    title: "Stage 16 — Object-Oriented Programming",
    description: "Model state and behaviour with classes, invariants, composition, polymorphism and a design refactor exercise.",
    moduleIds: ["oop-m1", "oop-m2", "oop-m3", "oop-m4", "oop-m5", "oop-m6"],
    courseId: "object-oriented-programming",
    level: 2,
  },
  {
    id: "stage-17-data-analysis",
    title: "Stage 17 — Data Analysis",
    description: "Ask questions, clean records, summarise data and communicate findings with in-platform Python exercises.",
    moduleIds: ["da-m1", "da-m2", "da-m3", "da-m4", "da-m5", "da-m6"],
    courseId: "data-analysis",
    level: 1,
  },
  {
    id: "stage-18-software-engineering",
    title: "Stage 18 — Software Engineering",
    description: "Practise testable requirements, version-control workflows, tests, debugging, secure review and a small capstone.",
    moduleIds: ["se-m1", "se-m2", "se-m3", "se-m4", "se-m5", "se-m6"],
    courseId: "software-engineering",
    level: 2,
  },
  {
    id: "stage-19-cybersecurity",
    title: "Stage 19 — Cybersecurity",
    description: "Apply risk thinking to synthetic apps: threats, injection, XSS, authentication, access control and a security review.",
    moduleIds: ["cy-m1", "cy-m2", "cy-m3", "cy-m4", "cy-m5", "cy-m6", "cy-m7"],
    courseId: "cybersecurity",
    level: 1,
  },
];

/* ---------------------------------------------------------------------------
 * Competencies
 *
 * Identifiers are the canonical VECTOR competency framework identifiers
 * (research/VECTOR_COMPETENCY_FRAMEWORK.md), so a competency recorded in the
 * platform can be traced directly to the Phase 1 design baseline.
 * ------------------------------------------------------------------------- */

export type CompetencyDomain =
  | "Electrical science & analysis"
  | "Components & equipment"
  | "Safety, risk & compliance"
  | "Installation & distribution"
  | "Measurement & instrumentation"
  | "Fault diagnosis & repair"
  | "Control, automation & digital"
  | "Professional practice";

export interface Competency {
  /** Canonical VECTOR competency identifier, for example "C1.1". */
  id: string;
  name: string;
  domain: CompetencyDomain;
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
    id: "C1.1",
    name: "Explain voltage, current, resistance, power and energy, and apply Ohm's law and the power equations to DC circuits.",
    domain: "Electrical science & analysis",
    status: "not_started",
    knowledgeRefs: ["ef-l2", "ef-l3", "na-l1", "dc2-l1", "cmp-l1", "mcu-l1", "mcu-l2"],
    simulatedSources: [],
    requiresVerifiedPerformance: false,
  },
  {
    id: "C1.2",
    name: "Analyse series, parallel and series-parallel DC circuits, including equivalent resistance and division of voltage, current and power.",
    domain: "Electrical science & analysis",
    status: "not_started",
    knowledgeRefs: ["ef-l3", "ef-l4", "na-l2", "dc2-l2", "cmp-l6"],
    simulatedSources: [],
    requiresVerifiedPerformance: false,
  },
  {
    id: "C1.4",
    name: "Apply electrical mathematics — units, transposition, ratios, graphs and trigonometry — to circuit and measurement problems.",
    domain: "Electrical science & analysis",
    status: "not_started",
    knowledgeRefs: ["na-l4", "cmp-l1", "cmp-l2", "cmp-l6", "mcu-l10", "tel-l3"],
    simulatedSources: [],
    requiresVerifiedPerformance: false,
  },
  {
    id: "C2.3",
    name: "Explain fuses, MCBs, MCCBs and RCDs, and the principles of overcurrent, short-circuit and earth-fault protection.",
    domain: "Components & equipment",
    status: "not_started",
    knowledgeRefs: ["sp-l3", "sp-l4", "sp-l5"],
    simulatedSources: [],
    requiresVerifiedPerformance: true,
  },
  {
    id: "C2.4",
    name: "Explain transformer and power-supply principles, ratings, isolation and common failure modes.",
    domain: "Components & equipment",
    status: "not_started",
    knowledgeRefs: ["cmp-l3", "cmp-l12", "sp-l6"],
    simulatedSources: [],
    requiresVerifiedPerformance: false,
  },
  {
    id: "C2.6",
    name: "Explain power-electronics control stages, control methods, parameters and common fault modes.",
    domain: "Components & equipment",
    status: "not_started",
    knowledgeRefs: ["cmp-l9"],
    simulatedSources: [],
    requiresVerifiedPerformance: false,
  },
  {
    id: "C2.7",
    name: "Explain discrete and analogue sensors, signal types and basic signal-loop behaviour, and select an appropriate interface.",
    domain: "Components & equipment",
    status: "not_started",
    knowledgeRefs: ["cmp-l10", "cmp-l11", "cmp-l12", "mi-l7", "mi-l8", "mi-l9", "tel-l2"],
    simulatedSources: [],
    requiresVerifiedPerformance: false,
  },
  {
    id: "C3.1",
    name: "Identify electrical hazards, assess likelihood and severity, and select controls using the hierarchy of control.",
    domain: "Safety, risk & compliance",
    status: "not_started",
    knowledgeRefs: ["sp-l7"],
    simulatedSources: [],
    requiresVerifiedPerformance: false,
  },
  {
    id: "C3.2",
    name: "Perform a safe isolation and lockout/tagout sequence and verify absence of voltage using a prove-test-prove method.",
    domain: "Safety, risk & compliance",
    status: "not_started",
    knowledgeRefs: ["ef-l7", "sp-l8", "sp-l9"],
    simulatedSources: ["lamp-12v-open-fuse"],
    requiresVerifiedPerformance: true,
  },
  {
    id: "C3.3",
    name: "Select, inspect and use test equipment safely, including voltage category, lead ratings and instrument condition.",
    domain: "Safety, risk & compliance",
    status: "not_started",
    knowledgeRefs: ["mi-l1", "mi-l2", "sp-l10"],
    simulatedSources: ["lamp-12v-open-fuse"],
    requiresVerifiedPerformance: true,
  },
  {
    id: "C3.4",
    name: "Select appropriate PPE, describe arc-flash risk controls and follow emergency response principles.",
    domain: "Safety, risk & compliance",
    status: "not_started",
    knowledgeRefs: ["sp-l8"],
    simulatedSources: [],
    requiresVerifiedPerformance: true,
  },
  {
    id: "C3.5",
    name: "Distinguish binding legal duties from official guidance and standards in a selected jurisdiction, and locate the applicable requirement.",
    domain: "Safety, risk & compliance",
    status: "not_started",
    knowledgeRefs: ["sp-l7", "sp-l9"],
    simulatedSources: [],
    requiresVerifiedPerformance: false,
  },
  {
    id: "C3.6",
    name: "Apply inspection and testing principles for portable and transportable electrical equipment.",
    domain: "Safety, risk & compliance",
    status: "not_started",
    knowledgeRefs: ["sp-l10"],
    simulatedSources: [],
    requiresVerifiedPerformance: true,
  },
  {
    id: "C4.1",
    name: "Select wiring systems and cable sizes using installation conditions, derating and voltage-drop considerations.",
    domain: "Installation & distribution",
    status: "not_started",
    knowledgeRefs: ["dc2-l10", "dc2-l11", "dc2-l12"],
    simulatedSources: [],
    requiresVerifiedPerformance: false,
  },
  {
    id: "C5.1",
    name: "Select an appropriate instrument, function and range for a measurement task.",
    domain: "Measurement & instrumentation",
    status: "not_started",
    knowledgeRefs: ["mi-l1", "mi-l2", "mi-l3", "tel-l10"],
    simulatedSources: [],
    requiresVerifiedPerformance: false,
  },
  {
    id: "C5.2",
    name: "Measure voltage, current, resistance and continuity correctly, with safe probe placement.",
    domain: "Measurement & instrumentation",
    status: "not_started",
    knowledgeRefs: ["ef-l5", "ef-l6", "mi-l4", "mi-l5"],
    simulatedSources: ["lamp-12v-open-fuse"],
    requiresVerifiedPerformance: false,
  },
  {
    id: "C5.3",
    name: "Interpret measurement results, accounting for loading, lead resistance, range and basic uncertainty.",
    domain: "Measurement & instrumentation",
    status: "not_started",
    knowledgeRefs: ["ef-l5", "mi-l6", "cmp-l13", "mcu-l9", "tel-l4", "tel-l9", "tel-l10"],
    simulatedSources: [],
    requiresVerifiedPerformance: false,
  },
  {
    id: "C5.4",
    name: "Use signal tracing, clamp or current measurement and test-point selection to localise faults.",
    domain: "Measurement & instrumentation",
    status: "not_started",
    knowledgeRefs: ["mi-l7", "mi-l8"],
    simulatedSources: [],
    requiresVerifiedPerformance: false,
  },
  {
    id: "C5.5",
    name: "Explain calibration, verification, instrument limitations and the difference between calibration and adjustment.",
    domain: "Measurement & instrumentation",
    status: "not_started",
    knowledgeRefs: ["mi-l9"],
    simulatedSources: [],
    requiresVerifiedPerformance: false,
  },
  {
    id: "C6.1",
    name: "Apply a systematic fault-finding method: gather symptoms, form hypotheses, select tests, record evidence and conclude.",
    domain: "Fault diagnosis & repair",
    status: "not_started",
    knowledgeRefs: ["ef-l8", "ef-l9", "dc2-l8", "pv-pilot-l3", "mcu-l11", "tel-l8"],
    simulatedSources: ["lamp-12v-open-fuse"],
    requiresVerifiedPerformance: false,
  },
  {
    id: "C6.2",
    name: "Diagnose open-circuit, short-circuit and earth-fault conditions using measurement evidence.",
    domain: "Fault diagnosis & repair",
    status: "not_started",
    knowledgeRefs: ["ef-l10", "dc2-l9", "cmp-l6", "mcu-l11", "tel-l9"],
    simulatedSources: ["lamp-12v-open-fuse"],
    requiresVerifiedPerformance: false,
  },
  {
    id: "C6.5",
    name: "Diagnose intermittent and multiple-fault conditions using structured evidence and repeat testing.",
    domain: "Fault diagnosis & repair",
    status: "not_started",
    knowledgeRefs: ["pv-pilot-l3"],
    simulatedSources: [],
    requiresVerifiedPerformance: false,
  },
  {
    id: "C6.6",
    name: "Perform a repair or replacement, retest the system and verify restoration of function.",
    domain: "Fault diagnosis & repair",
    status: "not_started",
    knowledgeRefs: ["ef-l8", "ef-l9"],
    simulatedSources: ["lamp-12v-open-fuse"],
    requiresVerifiedPerformance: true,
  },
  {
    id: "C6.8",
    name: "Apply safe isolation and risk control throughout diagnosis, repair and verification.",
    domain: "Fault diagnosis & repair",
    status: "not_started",
    knowledgeRefs: ["ef-l7", "sp-l8", "dc2-l12"],
    simulatedSources: [],
    requiresVerifiedPerformance: true,
  },
  {
    id: "C8.2",
    name: "Communicate technical findings clearly in writing and verbally to technical and non-technical audiences.",
    domain: "Professional practice",
    status: "not_started",
    knowledgeRefs: ["cmp-l13", "na-l8", "mcu-l6", "mcu-l13", "tel-l10", "tel-l11"],
    simulatedSources: [],
    requiresVerifiedPerformance: false,
  },
  {
    id: "C1.3",
    name: "Explain AC fundamentals (frequency, phase, RMS/peak, reactance, impedance) and the basic structure of three-phase systems.",
    domain: "Electrical science & analysis",
    status: "not_started",
    knowledgeRefs: ["pv-ac-fundamentals"],
    simulatedSources: [],
    requiresVerifiedPerformance: false,
  },
  {
    id: "C1.5",
    name: "Interpret electrical schematics, symbols, reference designators, terminal numbers and revision information.",
    domain: "Electrical science & analysis",
    status: "not_started",
    knowledgeRefs: ["pv-electrical-drawings"],
    simulatedSources: [],
    requiresVerifiedPerformance: false,
  },
  {
    id: "C2.1",
    name: "Identify conductors, cables, insulation types and terminations, and explain current-carrying capacity and derating.",
    domain: "Components & equipment",
    status: "not_started",
    knowledgeRefs: ["pv-cable-protection-design", "pv-dc-installation"],
    simulatedSources: [],
    requiresVerifiedPerformance: false,
  },
  {
    id: "C2.8",
    name: "Select enclosures and industrial connectors appropriate to environmental conditions, IP rating and hazardous-area awareness.",
    domain: "Components & equipment",
    status: "not_started",
    knowledgeRefs: ["pv-components-selection", "pv-protection-components", "pv-dc-installation"],
    simulatedSources: [],
    requiresVerifiedPerformance: false,
  },
  {
    id: "C4.2",
    name: "Explain earthing, bonding and protective-conductor arrangements and their role in fault protection.",
    domain: "Installation & distribution",
    status: "not_started",
    knowledgeRefs: ["pv-ac-fundamentals", "pv-dc-installation"],
    simulatedSources: [],
    requiresVerifiedPerformance: true,
  },
  {
    id: "C4.3",
    name: "Explain distribution-board, switchgear and assembly construction, scheduling and inspection.",
    domain: "Installation & distribution",
    status: "not_started",
    knowledgeRefs: ["pv-protection-components", "pv-electrical-drawings"],
    simulatedSources: [],
    requiresVerifiedPerformance: false,
  },
  {
    id: "C4.5",
    name: "Apply inspection principles and complete basic verification checks for an industrial installation.",
    domain: "Installation & distribution",
    status: "not_started",
    knowledgeRefs: ["pv-site-assessment", "pv-testing-commissioning"],
    simulatedSources: [],
    requiresVerifiedPerformance: true,
  },
  {
    id: "C6.7",
    name: "Document the fault, evidence, root cause, corrective action and preventive action.",
    domain: "Fault diagnosis & repair",
    status: "not_started",
    knowledgeRefs: ["pv-system-faults"],
    simulatedSources: [],
    requiresVerifiedPerformance: false,
  },
  {
    id: "C8.1",
    name: "Plan work safely, including permits, isolation, sequence, resources and stop criteria.",
    domain: "Professional practice",
    status: "not_started",
    knowledgeRefs: ["pv-site-assessment", "pv-mechanical-installation"],
    simulatedSources: [],
    requiresVerifiedPerformance: true,
  },
  {
    id: "C8.3",
    name: "Maintain accurate records, reports and asset history.",
    domain: "Professional practice",
    status: "not_started",
    knowledgeRefs: ["pv-capstone-assessment"],
    simulatedSources: [],
    requiresVerifiedPerformance: false,
  },
  {
    id: "C8.4",
    name: "Work ethically within scope of competence, escalate appropriately and refuse unsafe work.",
    domain: "Professional practice",
    status: "not_started",
    knowledgeRefs: ["pv-capstone-assessment"],
    simulatedSources: [],
    requiresVerifiedPerformance: true,
  },
  {
    id: "C8.6",
    name: "Use asset history and failure evidence to propose reliability and continuous-improvement actions.",
    domain: "Professional practice",
    status: "not_started",
    knowledgeRefs: ["pv-maintenance"],
    simulatedSources: [],
    requiresVerifiedPerformance: false,
  },
];

/** The competency ids addressed by each course, for cross-checking coverage. */
export function courseCompetencyIds(courseId: string): string[] {
  const course = courses.find((c) => c.id === courseId);
  return course ? course.vector.competencyIds : [];
}

/* ---------------------------------------------------------------------------
 * Technical resources
 * ------------------------------------------------------------------------- */

export interface TechnicalResource {
  id: string;
  title: string;
  type: "Specification" | "Reference" | "Standard" | "Lesson";
  source: string;
  detail: string;
  updated: string;
}

export const technicalResources: TechnicalResource[] = [
  {
    id: "r1",
    title: "DC circuit fundamentals",
    type: "Reference",
    source: "Vector Course Content",
    detail: "Voltage, current, resistance and power relationships.",
    updated: "2026-11-12",
  },
  {
    id: "r2",
    title: "Multimeter safe-use procedure",
    type: "Standard",
    source: "Vector Safety Curriculum",
    detail: "Voltage before isolation; isolation before resistance/continuity.",
    updated: "2026-11-12",
  },
  {
    id: "r3",
    title: "Fuse protection principles",
    type: "Specification",
    source: "Vector Scenario Library",
    detail: "Open-fuse symptom, expected observations and repair path.",
    updated: "2026-11-12",
  },
  {
    id: "r4",
    title: "VECTOR curriculum blueprint and competency framework",
    type: "Reference",
    source: "research/VECTOR_CURRICULUM_BLUEPRINT.md, research/VECTOR_COMPETENCY_FRAMEWORK.md",
    detail: "Level architecture, strands, module map, competency statements and evidence levels.",
    updated: "2026-11-12",
  },
  {
    id: "r5",
    title: "VECTOR source library register",
    type: "Specification",
    source: "content/subjects/vector-subjects.json",
    detail: "Every subject in the source library with document, page and extraction counts.",
    updated: "2026-11-12",
  },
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
  {
    id: "pv-design-studio",
    title: "Solar PV Design Studio",
    route: "#/lab-pv-design",
    difficulty: "Advanced" as const,
    minutes: 45,
    objectives: [
      "Size an array from a daily energy demand and stated performance ratio",
      "Size a battery bank from autonomy, depth of discharge and efficiency",
      "Find the feasible string-length window from cold Voc and hot Vmp",
      "Check DC voltage drop and solar pumping energy",
    ],
  },
];
