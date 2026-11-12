// src/data/projects.ts
// Engineering projects for the Solar PV programme (Projects A-F).
//
// Projects are structured evidence-capture exercises, not reading tasks. Each
// project provides:
//   - an engineering brief and context,
//   - clearly identified ILLUSTRATIVE data (never presented as measured data),
//   - tasks that require calculation, interpretation, design or justification,
//   - a rubric the learner self-assesses against,
//   - required deliverables.
//
// All learner work is stored locally and exported as a technical report.

export type ProjectEvidenceType =
  | "calculation"
  | "interpretation"
  | "design"
  | "justification"
  | "inspection"
  | "report";

export interface ProjectTask {
  id: string;
  title: string;
  prompt: string;
  guidance: string[];
  evidenceType: ProjectEvidenceType;
  required: boolean;
}

export interface ProjectRubricCriterion {
  id: string;
  title: string;
  description: string;
}

export interface EngineeringProject {
  id: string;
  code: string;
  title: string;
  brief: string;
  level: "foundation" | "intermediate" | "advanced";
  context: string;
  data: { label: string; value: string }[];
  tasks: ProjectTask[];
  rubric: ProjectRubricCriterion[];
  deliverables: string[];
  relatedLessonIds: string[];
}

export const engineeringProjects: EngineeringProject[] = [
  {
    id: "project-a-module",
    code: "A",
    title: "Understand a Solar Module",
    level: "foundation",
    brief:
      "Interpret a module datasheet and explain its electrical characteristics. Use the datasheet values to justify what the module can and cannot do in an installation.",
    context:
      "You have been given a datasheet extract for a 60-cell crystalline silicon module. All values are illustrative and are not manufacturer data. Your technical manager needs a written interpretation that a junior technician can act on.",
    data: [
      { label: "Cell technology", value: "Monocrystalline silicon, 60 cells" },
      { label: "Voc (STC)", value: "41.0 V" },
      { label: "Isc (STC)", value: "9.5 A" },
      { label: "Vmp (STC)", value: "34.0 V" },
      { label: "Imp (STC)", value: "9.0 A" },
      { label: "Pmp (STC)", value: "306 W" },
      { label: "Temperature coefficient β (Voc)", value: "-0.29 %/°C" },
      { label: "Temperature coefficient α (Isc)", value: "+0.05 %/°C" },
      { label: "Max system voltage", value: "1000 V DC" },
      { label: "Max series fuse", value: "20 A" },
      { label: "NOCT", value: "45 °C" },
    ],
    tasks: [
      {
        id: "a1",
        title: "Calculate the fill factor",
        prompt: "Using Voc, Isc and Pmp, calculate the fill factor FF. State what FF indicates about the shape of the I-V curve.",
        guidance: [
          "FF = Pmp / (Voc × Isc).",
          "Compare your result with typical crystalline silicon modules (0.70-0.85).",
          "Explain what a low FF would indicate about the cell's reverse-bias behaviour.",
        ],
        evidenceType: "calculation",
        required: true,
      },
      {
        id: "a2",
        title: "Interpret the temperature coefficients",
        prompt:
          "Using β = -0.29 %/°C, calculate the module Voc at -10 °C and at +70 °C. Explain why this matters for an inverter's input window.",
        guidance: [
          "Voc(T) = Voc_STC × (1 + β/100 × (T - 25)).",
          "Calculate the cold case first — it produces the highest voltage.",
          "A cold-morning string voltage above the inverter maximum is a common design fault.",
        ],
        evidenceType: "calculation",
        required: true,
      },
      {
        id: "a3",
        title: "Interpret a fault symptom",
        prompt:
          "A string of 10 modules measures 402 V open circuit at 25 °C. The expected value is 410 V. Identify the most likely causes and state what evidence would confirm each.",
        guidance: [
          "Compare against the expected Voc for 10 modules at the measured temperature.",
          "Consider: one module bypassed by its diode, a disconnected connector, a cracked cell, or a genuine measurement error.",
          "For each hypothesis state the specific measurement that would confirm or eliminate it.",
        ],
        evidenceType: "interpretation",
        required: true,
      },
      {
        id: "a4",
        title: "State the operating assumptions",
        prompt:
          "List every assumption you made when interpreting the datasheet (irradiance, temperature, mounting, tolerance, measurement accuracy) and state which assumption would most change your conclusions.",
        guidance: [
          "Datasheet values are STC values; actual operation differs.",
          "Consider irradiance, cell temperature versus ambient, and the NOCT relationship.",
          "State which assumption dominates the sensitivity of your answer.",
        ],
        evidenceType: "justification",
        required: true,
      },
    ],
    rubric: [
      { id: "r1", title: "Correct calculation", description: "FF and temperature-adjusted Voc are calculated correctly with units shown." },
      { id: "r2", title: "Physical interpretation", description: "Results are explained in terms of cell behaviour, not just stated." },
      { id: "r3", title: "Hypothesis discipline", description: "Multiple hypotheses are listed and each is tied to a confirming measurement." },
      { id: "r4", title: "Assumptions stated", description: "Assumptions and their effect on the conclusion are explicitly stated." },
    ],
    deliverables: ["Datasheet interpretation note (1 page)", "Calculation sheet showing FF and Voc(T)"],
    relatedLessonIds: ["pv-pilot-l3", "pv-pilot-l4"],
  },
  {
    id: "project-b-array",
    code: "B",
    title: "Configure a PV Array",
    level: "foundation",
    brief:
      "Develop a series/parallel configuration for a target array size and calculate its electrical characteristics. Justify the configuration against inverter and protection limits.",
    context:
      "An installer must deliver 4.2 kWp. Each module is the illustrative 306 W module from Project A. The inverter accepts 200-600 V DC and 20 A maximum.",
    data: [
      { label: "Target array size", value: "4.2 kWp" },
      { label: "Module rating", value: "306 W (illustrative, see Project A)" },
      { label: "Inverter DC window", value: "200-600 V, 20 A max" },
      { label: "Site minimum / maximum ambient", value: "-10 °C / +35 °C" },
      { label: "Module β (Voc)", value: "-0.29 %/°C" },
    ],
    tasks: [
      {
        id: "b1",
        title: "Size the array",
        prompt: "Calculate the number of modules required for 4.2 kWp and propose a series/parallel configuration.",
        guidance: [
          "Modules = target kWp / module kW, then round up.",
          "Series increases voltage; parallel increases current.",
          "Check both resulting voltage and current against the inverter window.",
        ],
        evidenceType: "calculation",
        required: true,
      },
      {
        id: "b2",
        title: "Verify the configuration against limits",
        prompt:
          "Verify your configuration at the worst-case temperatures: string Voc at -10 °C must not exceed 600 V, and string Vmp at +70 °C cell temperature must not fall below 200 V. Show the working.",
        guidance: [
          "Estimate cell temperature from ambient and irradiance using the NOCT relationship.",
          "Cold increases Voc, hot decreases Vmp — check both extremes.",
          "If the window cannot be satisfied, say so and propose an alternative (e.g. more strings in parallel).",
        ],
        evidenceType: "calculation",
        required: true,
      },
      {
        id: "b3",
        title: "Justify the configuration",
        prompt:
          "Compare at least two configurations (for example 14×1, 7×2) and justify which you would specify, considering shading, current, cable cost and future expansion.",
        guidance: [
          "More parallel strings means more current and thinner cable per string.",
          "Fewer modules per string means less exposure to partial shading losses.",
          "State which criterion dominated your decision and why.",
        ],
        evidenceType: "justification",
        required: true,
      },
    ],
    rubric: [
      { id: "r1", title: "Arithmetic", description: "Module count, string voltage and string current are correct." },
      { id: "r2", title: "Worst case", description: "Both cold-Voc and hot-Vmp limits are checked, not just STC." },
      { id: "r3", title: "Alternatives", description: "At least two configurations are compared against stated criteria." },
      { id: "r4", title: "Engineering judgement", description: "The final recommendation names the dominant criterion and its consequence." },
    ],
    deliverables: ["Array configuration drawing (series/parallel layout)", "Calculation sheet with worst-case checks"],
    relatedLessonIds: ["pv-pilot-l2", "pv-pilot-l4"],
  },
  {
    id: "project-c-offgrid",
    code: "C",
    title: "Design a Small Off-Grid System",
    level: "intermediate",
    brief:
      "Size an off-grid solar system for a defined load: energy requirement, solar resource, array size, battery bank and autonomy.",
    context:
      "A remote monitoring station runs from a battery bank with no grid supply. Loads are listed below. All resource and load figures are illustrative.",
    data: [
      { label: "Continuous load", value: "35 W (24 h)" },
      { label: "Peak load (5 min, 4×/day)", value: "120 W" },
      { label: "Average daily energy (illustrative)", value: "1.4 kWh/day" },
      { label: "Peak sun hours (site, illustrative)", value: "3.6 kWh/m²/day" },
      { label: "System voltage", value: "48 V nominal" },
      { label: "Required autonomy", value: "3 days" },
      { label: "Battery usable depth of discharge", value: "50% (lead-acid)" },
      { label: "Target battery end voltage", value: "44 V" },
    ],
    tasks: [
      {
        id: "c1",
        title: "Size the array",
        prompt: "Calculate the required array kWp and the number of modules, including a first-principles energy argument.",
        guidance: [
          "Energy balance: array energy ≥ daily load energy / system efficiency.",
          "State the system efficiency you assume and why.",
          "Cross-check the result with peak sun hours and module kWp.",
        ],
        evidenceType: "calculation",
        required: true,
      },
      {
        id: "c2",
        title: "Size the battery bank",
        prompt: "Calculate the battery bank capacity in Ah for the required autonomy, and convert to a nominal energy figure.",
        guidance: [
          "Autonomy energy = daily load × autonomy days.",
          "Usable energy = nominal energy × usable DoD.",
          "Ah = usable energy / (system voltage × allowable discharge rate) — check units carefully.",
          "Note that Peukert's law means capacity falls at higher discharge rates.",
        ],
        evidenceType: "calculation",
        required: true,
      },
      {
        id: "c3",
        title: "Justify the design against real constraints",
        prompt:
          "State the three assumptions in your sizing that you are least confident about, and describe how you would verify each on site.",
        guidance: [
          "Consider resource variability, battery ageing and temperature.",
          "Describe a verification method for each assumption (for example a shaded winter day test).",
        ],
        evidenceType: "justification",
        required: true,
      },
    ],
    rubric: [
      { id: "r1", title: "Energy reasoning", description: "Energy balance is used, not just a rule of thumb." },
      { id: "r2", title: "Correct unit handling", description: "Ah, Wh and V are used consistently and the discharge-rate assumption is stated." },
      { id: "r3", title: "Uncertainty", description: "Weak assumptions are named and a verification method is given for each." },
    ],
    deliverables: ["System design calculation sheet", "Single-line diagram description", "Assumptions and verification plan"],
    relatedLessonIds: ["dc2-l10", "pv-pilot-l4"],
  },
  {
    id: "project-d-hybrid",
    code: "D",
    title: "Design a Hybrid Solar Installation",
    level: "advanced",
    brief:
      "Evaluate a hybrid installation with grid backup: array, inverter, storage, protection and operating constraints. Identify the interactions that make hybrid systems harder to design.",
    context:
      "A small commercial site wants solar with grid backup. The grid may be unavailable for up to 12 hours. All figures are illustrative.",
    data: [
      { label: "Peak demand (illustrative)", value: "18 kW" },
      { label: "Daily energy", value: "120 kWh/day" },
      { label: "Grid outage limit", value: "12 hours" },
      { label: "PV target", value: "20 kWp" },
      { label: "Storage", value: "120 kWh usable, 48 V" },
      { label: "Critical load", value: "6 kW must remain live" },
    ],
    tasks: [
      {
        id: "d1",
        title: "Assess the hybrid design",
        prompt: "Assess whether the stated PV and storage can meet the critical load during a 12-hour outage in winter. Show the energy and power reasoning separately.",
        guidance: [
          "Energy adequacy and power adequacy are different questions.",
          "Consider a winter insolation figure (illustrative 1.2 kWh/m²/day) rather than the annual average.",
          "Check inverter surge capability against the critical load inrush.",
        ],
        evidenceType: "calculation",
        required: true,
      },
      {
        id: "d2",
        title: "Specify protection",
        prompt: "Specify the protection arrangement for the DC side, the battery and the AC side, with device types and the reason for each.",
        guidance: [
          "DC side: string fuses and a DC disconnect/isolator with a defined breaking capacity.",
          "Battery: DC-rated breaker sized for the prospective battery fault current, plus isolation for maintenance.",
          "AC side: RCD/RCBO, overcurrent and the earthing arrangement.",
        ],
        evidenceType: "design",
        required: true,
      },
      {
        id: "d3",
        title: "Identify the design risks",
        prompt:
          "Identify three risks in this design that would only appear in real operation, and state the control you would put in place for each.",
        guidance: [
          "Consider grid outage during high PV export, battery thermal limits, and commissioning sequence errors.",
          "For each risk state a control and how it would be verified.",
        ],
        evidenceType: "justification",
        required: true,
      },
    ],
    rubric: [
      { id: "r1", title: "Power vs energy", description: "Power adequacy and energy adequacy are assessed separately." },
      { id: "r2", title: "Protection reasoning", description: "Each device is justified against a specific fault or risk." },
      { id: "r3", title: "Operational realism", description: "Risks are real-operational rather than textbook, with controls." },
    ],
    deliverables: ["Hybrid design review note", "Protection schedule", "Risk register with controls"],
    relatedLessonIds: ["sp-l3", "sp-l4", "sp-l5", "dc2-l12"],
  },
  {
    id: "project-e-commission",
    code: "E",
    title: "Install and Commission",
    level: "advanced",
    brief:
      "Work through installation planning, safe procedures, inspection, testing and commissioning documentation for a small installation.",
    context:
      "You are supervising the commissioning of a small array. This is a documentation and procedure exercise: no live electrical work is simulated and no physical skill is implied by completing it.",
    data: [
      { label: "Installation voltage", value: "48 V DC battery, 230 V AC" },
      { label: "Array configuration", value: "2 strings × 7 modules" },
      { label: "Test instruments required", value: "CAT III multimeter, insulation tester, clamp meter" },
    ],
    tasks: [
      {
        id: "e1",
        title: "Produce a safe system of work",
        prompt:
          "Write the safe system of work for the commissioning activity: identification, isolation, proving dead, testing, restoration, and the role of each person.",
        guidance: [
          "Sequence the steps so no one is working on an energised circuit.",
          "Include lockout/tagout and the proving-dead instrument check.",
          "State who holds the isolator key and who authorises restoration.",
        ],
        evidenceType: "report",
        required: true,
      },
      {
        id: "e2",
        title: "Write the commissioning test schedule",
        prompt:
          "Produce a commissioning test schedule: test, instrument, acceptance criterion and recording format for at least six checks.",
        guidance: [
          "Include continuity/polarity of strings, insulation resistance, string Voc comparison, earthing checks and functional tests.",
          "State an acceptance criterion with a numeric threshold, not 'pass'.",
          "State the reference standard used for comparison.",
        ],
        evidenceType: "inspection",
        required: true,
      },
      {
        id: "e3",
        title: "Prepare the handover documentation",
        prompt: "List the handover pack contents and explain what each document enables the owner or next engineer to do.",
        guidance: [
          "Include as-built drawings, test results, certificates, the warranty position and the safe-operation instructions.",
          "Consider what the owner must be able to do safely after handover.",
        ],
        evidenceType: "report",
        required: true,
      },
    ],
    rubric: [
      { id: "r1", title: "Safe sequence", description: "Isolation and proving dead precede any testing; restoration is controlled." },
      { id: "r2", title: "Measurable criteria", description: "Every acceptance criterion has a numeric threshold and instrument." },
      { id: "r3", title: "Usable documentation", description: "Handover documents are justified by what they let the owner or engineer do." },
    ],
    deliverables: ["Safe system of work", "Commissioning test schedule with acceptance criteria", "Handover pack index"],
    relatedLessonIds: ["sp-l4", "sp-l5", "sp-l6", "sp-l10"],
  },
  {
    id: "project-f-fault",
    code: "F",
    title: "Investigate a Fault",
    level: "advanced",
    brief:
      "Diagnose a system with unexpected energy production, an inverter alarm, or battery performance problems — using evidence, not assumption.",
    context:
      "A site reports intermittent underproduction and recurring inverter fault codes. Your task is to produce a defensible diagnosis and a justified repair. All data is illustrative.",
    data: [
      { label: "Reported symptom", value: "Production 40% below expectation on clear days" },
      { label: "Inverter fault code", value: "ISO fault (insulation) at 07:20, twice" },
      { label: "String Voc at 08:00", value: "String A 236 V, String B 196 V" },
      { label: "Array", value: "2 strings × 7 modules, 48 V nominal" },
      { label: "Recent works", value: "Cable re-termination on String A during last week's rain" },
    ],
    tasks: [
      {
        id: "f1",
        title: "Form hypotheses",
        prompt:
          "List at least four candidate causes for the symptoms. For each, state the expected observation and the test that would discriminate it.",
        guidance: [
          "A measurement that distinguishes two hypotheses is worth more than two that do not.",
          "Consider: partial shading or soiling, a bypassed module, a degraded connector, moisture ingress, and a partially failed module.",
          "Rank the hypotheses by consequence, not just likelihood.",
        ],
        evidenceType: "interpretation",
        required: true,
      },
      {
        id: "f2",
        title: "Design the discriminating test sequence",
        prompt:
          "Design the order of testing. Explain why you chose that order and what safety controls apply to each step.",
        guidance: [
          "Begin with non-invasive measurements before isolating anything.",
          "State which steps require isolation and proving dead.",
          "Explain how you would preserve evidence before dismantling a suspect joint.",
        ],
        evidenceType: "design",
        required: true,
      },
      {
        id: "f3",
        title: "Justify the conclusion and repair",
        prompt:
          "State your leading diagnosis, the evidence that supports it, the evidence that would refute it, and the repair you would carry out. Explain how you would verify the repair.",
        guidance: [
          "A defensible diagnosis names the evidence and its limits.",
          "Include a post-repair verification measurement and an observation period.",
          "State what you would do if the verification failed.",
        ],
        evidenceType: "justification",
        required: true,
      },
    ],
    rubric: [
      { id: "r1", title: "Multiple hypotheses", description: "At least four candidates with discriminating tests." },
      { id: "r2", title: "Safe sequencing", description: "Isolation and proving dead precede intrusive work; evidence is preserved." },
      { id: "r3", title: "Defensible conclusion", description: "The diagnosis is tied to evidence, states its limits and has a verification plan." },
    ],
    deliverables: ["Fault investigation report", "Test sequence with safety controls", "Repair and verification record"],
    relatedLessonIds: ["ef-l7", "ef-l10", "sp-l4"],
  },
];

export function projectById(id: string): EngineeringProject | null {
  return engineeringProjects.find((p) => p.id === id) ?? null;
}
