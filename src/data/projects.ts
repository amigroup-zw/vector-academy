// src/data/projects.ts
// Engineering projects for the Solar PV programme (Projects A-F).
//
// Six progressive engineering projects covering standalone, residential hybrid,
// grid-connected residential, commercial, agricultural pumping and industrial
// applications. Each project requires a complete deliverable set including a
// bill of quantities, drawings and a commissioning plan.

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
    id: "project-a-standalone",
    code: "A",
    title: "Small Standalone System",
    level: "foundation",
    brief:
      "Design a small standalone PV system for a single household with no grid connection. Produce a complete design package from load assessment to handover.",
    context:
      "A rural household with no grid access requires a standalone system for lighting, phone charging, a radio and a small refrigerator. All site data is illustrative and must be confirmed before construction.",
    data: [
      { label: "Location", value: "Illustrative rural site, Zimbabwe" },
      { label: "Worst-month PSH", value: "4.5 h/day (illustrative)" },
      { label: "Daily design energy", value: "1.2 kWh/day (illustrative)" },
      { label: "Autonomy", value: "2 days" },
      { label: "Battery", value: "12 V (illustrative)" },
      { label: "Roof", value: "Corrugated iron, 6 m × 4 m, pitch 15° north (illustrative)" },
    ],
    tasks: [
      { id: "a1", title: "Load schedule", prompt: "Build the load schedule and compute the daily design energy with a stated margin.", guidance: ["List every appliance with power and hours.", "State the design margin."], evidenceType: "calculation", required: true },
      { id: "a2", title: "Array sizing", prompt: "Size the array from the design energy, a stated PR and the PSH, and check it against the roof area.", guidance: ["Show the loss schedule.", "State the module count."], evidenceType: "calculation", required: true },
      { id: "a3", title: "Battery sizing", prompt: "Size the battery for the autonomy, DOD and efficiency, and configure the bank.", guidance: ["State DOD and efficiency.", "Show series/parallel counts."], evidenceType: "calculation", required: true },
      { id: "a4", title: "Charge controller and protection", prompt: "Size the charge controller and select the string fuse and DC isolator.", guidance: ["Apply the 1.25 factor.", "State the ratings."], evidenceType: "calculation", required: true },
      { id: "a5", title: "Cable sizing", prompt: "Size the DC cable for ampacity and voltage drop.", guidance: ["Show the coordination chain.", "Calculate the drop in percent."], evidenceType: "calculation", required: true },
      { id: "a6", title: "Drawings", prompt: "Produce a single-line diagram and a cable and protection schedule.", guidance: ["Separate DC clearly.", "Annotate every device."], evidenceType: "design", required: true },
      { id: "a7", title: "Installation and commissioning", prompt: "Write an installation plan, a commissioning plan and a handover pack list.", guidance: ["Include safety controls.", "Include acceptance criteria."], evidenceType: "report", required: true },
      { id: "a8", title: "Bill of quantities", prompt: "Produce a bill of quantities with quantities, units and a stated basis.", guidance: ["Include modules, battery, controller, cable, protection, mounting.", "State the date and currency."], evidenceType: "report", required: true },
    ],
    rubric: [
      { id: "r1", title: "Calculation", description: "Calculations shown, correct and traceable." },
      { id: "r2", title: "Standards awareness", description: "Standards referenced honestly." },
      { id: "r3", title: "Safety", description: "Safety controls included." },
      { id: "r4", title: "Documentation", description: "Complete and consistent package." },
      { id: "r5", title: "Engineering judgement", description: "Assumptions and limits stated." },
    ],
    deliverables: ["Load schedule", "Array and battery sizing calculations", "Cable and protection schedule", "Single-line diagram", "Installation plan", "Commissioning plan", "Handover pack list", "Bill of quantities"],
    relatedLessonIds: ["pv-l10", "pv-l11", "pv-l12", "pv-l13", "pv-l14", "pv-l15", "pv-l16", "pv-l17", "pv-l18", "pv-l19", "pv-l22"],
  },
  {
    id: "project-b-hybrid",
    code: "B",
    title: "Residential Hybrid System",
    level: "intermediate",
    brief:
      "Design a residential hybrid system with battery backup for critical loads during grid outages.",
    context:
      "A suburban household with an unreliable grid requires a hybrid system: grid-tied with battery backup for critical loads. All site data is illustrative.",
    data: [
      { label: "Location", value: "Illustrative suburban site, Harare" },
      { label: "Worst-month PSH", value: "5.0 h/day (illustrative)" },
      { label: "Critical load", value: "2 kW average, 5 kW peak (illustrative)" },
      { label: "Non-critical load", value: "4 kW average (illustrative)" },
      { label: "Backup requirement", value: "6 hours of critical load (illustrative)" },
      { label: "Roof", value: "Tile, 15 m × 10 m, pitch 20° north (illustrative)" },
    ],
    tasks: [
      { id: "b1", title: "Load analysis", prompt: "Build the load schedule separating critical and non-critical loads and compute design energy and peak demand.", guidance: ["State diversity factor.", "State design margin."], evidenceType: "calculation", required: true },
      { id: "b2", title: "Architecture selection", prompt: "Justify the hybrid architecture and the DC/AC coupling choice.", guidance: ["Compare options.", "State efficiency implications."], evidenceType: "justification", required: true },
      { id: "b3", title: "Array sizing", prompt: "Size the array and check the roof area.", guidance: ["Show the loss schedule.", "State module count."], evidenceType: "calculation", required: true },
      { id: "b4", title: "Battery sizing", prompt: "Size the battery for the critical load and backup requirement.", guidance: ["State DOD and efficiency.", "Show configuration."], evidenceType: "calculation", required: true },
      { id: "b5", title: "String and cable design", prompt: "Size the strings, cables and protection.", guidance: ["Check the voltage window.", "Coordinate protection."], evidenceType: "calculation", required: true },
      { id: "b6", title: "Drawings", prompt: "Produce an SLD and cable and protection schedules.", guidance: ["Separate DC and AC.", "Annotate ratings."], evidenceType: "design", required: true },
      { id: "b7", title: "Installation and commissioning", prompt: "Write installation, commissioning and handover plans.", guidance: ["Include safety controls.", "Include acceptance criteria."], evidenceType: "report", required: true },
      { id: "b8", title: "Fault diagnosis scenario", prompt: "Diagnose a reported fault: no backup during an outage with the grid present.", guidance: ["Form hypotheses.", "State discriminating tests."], evidenceType: "justification", required: true },
      { id: "b9", title: "Bill of quantities", prompt: "Produce a bill of quantities with a stated basis.", guidance: ["Include all major items.", "State date and currency."], evidenceType: "report", required: true },
    ],
    rubric: [
      { id: "r1", title: "Calculation", description: "Calculations shown and correct." },
      { id: "r2", title: "Standards awareness", description: "Standards referenced honestly." },
      { id: "r3", title: "Safety", description: "Safety controls included." },
      { id: "r4", title: "Documentation", description: "Complete and consistent package." },
      { id: "r5", title: "Engineering judgement", description: "Assumptions and limits stated." },
    ],
    deliverables: ["Load schedule", "Array and battery sizing", "Cable and protection schedules", "SLD", "Installation plan", "Commissioning plan", "Handover pack", "Fault diagnosis note", "Bill of quantities"],
    relatedLessonIds: ["pv-l7", "pv-l8", "pv-l9", "pv-l12", "pv-l13", "pv-l14", "pv-l15", "pv-l16", "pv-l19", "pv-l21", "pv-l22"],
  },
  {
    id: "project-c-grid",
    code: "C",
    title: "Grid-Connected Residential System",
    level: "intermediate",
    brief:
      "Design a grid-connected residential system with no battery, sized for export within the supply authority's limits.",
    context:
      "A grid-connected household wishes to reduce its electricity bill by exporting surplus. All site data is illustrative; ZETDC requirements must be confirmed.",
    data: [
      { label: "Location", value: "Illustrative suburban site, Bulawayo" },
      { label: "Worst-month PSH", value: "5.2 h/day (illustrative)" },
      { label: "Annual consumption", value: "6 000 kWh/yr (illustrative)" },
      { label: "Roof", value: "Concrete tile, 20 m × 12 m, pitch 22° north (illustrative)" },
      { label: "Grid", value: "230/400 V, 50 Hz" },
    ],
    tasks: [
      { id: "c1", title: "Load and export analysis", prompt: "Analyse the consumption profile and define the design energy and export strategy.", guidance: ["State the design case.", "Note ZETDC confirmation items."], evidenceType: "calculation", required: true },
      { id: "c2", title: "Array sizing", prompt: "Size the array for self-consumption and export.", guidance: ["Show the loss schedule.", "State module count."], evidenceType: "calculation", required: true },
      { id: "c3", title: "Inverter selection", prompt: "Select the inverter and check the DC/AC ratio.", guidance: ["State the MPPT window.", "Check input current."], evidenceType: "calculation", required: true },
      { id: "c4", title: "Protection and cable", prompt: "Size the protection and cables including the AC side.", guidance: ["Coordinate protection.", "Calculate AC voltage drop."], evidenceType: "calculation", required: true },
      { id: "c5", title: "Anti-islanding and grid connection", prompt: "Explain the anti-islanding requirement and the grid connection boundary.", guidance: ["State what must be confirmed with ZETDC.", "Do not assert a limit."], evidenceType: "justification", required: true },
      { id: "c6", title: "Drawings", prompt: "Produce an SLD and schedules.", guidance: ["Show the PCC.", "Annotate ratings."], evidenceType: "design", required: true },
      { id: "c7", title: "Commissioning", prompt: "Write a commissioning plan including grid interaction verification.", guidance: ["Include anti-islanding verification.", "Include documentation."], evidenceType: "report", required: true },
      { id: "c8", title: "Bill of quantities", prompt: "Produce a bill of quantities.", guidance: ["Include all major items.", "State date and currency."], evidenceType: "report", required: true },
    ],
    rubric: [
      { id: "r1", title: "Calculation", description: "Calculations shown and correct." },
      { id: "r2", title: "Standards awareness", description: "Standards and ZETDC items referenced honestly." },
      { id: "r3", title: "Safety", description: "Safety controls included." },
      { id: "r4", title: "Documentation", description: "Complete and consistent package." },
      { id: "r5", title: "Engineering judgement", description: "Assumptions and limits stated." },
    ],
    deliverables: ["Load and export analysis", "Array sizing", "Inverter selection", "Cable and protection schedules", "SLD", "Commissioning plan", "Handover pack", "Bill of quantities"],
    relatedLessonIds: ["pv-l7", "pv-l8", "pv-l9", "pv-l12", "pv-l14", "pv-l15", "pv-l16", "pv-l19", "pv-l22"],
  },
  {
    id: "project-d-commercial",
    code: "D",
    title: "Commercial System",
    level: "advanced",
    brief:
      "Design a commercial-scale PV system, including string sizing at 1000 V or 1500 V and a commercial monitoring plan.",
    context:
      "A commercial building owner wants a large rooftop array. All site data is illustrative.",
    data: [
      { label: "Location", value: "Illustrative commercial site, Harare" },
      { label: "Worst-month PSH", value: "5.0 h/day (illustrative)" },
      { label: "Annual consumption", value: "120 000 kWh/yr (illustrative)" },
      { label: "Roof", value: "Flat concrete, 60 m × 40 m (illustrative)" },
      { label: "System voltage", value: "1 000 V or 1 500 V DC (to be selected)" },
    ],
    tasks: [
      { id: "d1", title: "Load and energy analysis", prompt: "Analyse the commercial load and define the design energy and peak demand.", guidance: ["State diversity factor.", "Note seasonal variation."], evidenceType: "calculation", required: true },
      { id: "d2", title: "Array sizing", prompt: "Size the array and check the roof area and structural constraints.", guidance: ["Show the loss schedule.", "State module count."], evidenceType: "calculation", required: true },
      { id: "d3", title: "String sizing", prompt: "Size the strings at the selected system voltage and check the inverter window.", guidance: ["Check cold Voc and hot Vmp.", "State the series count."], evidenceType: "calculation", required: true },
      { id: "d4", title: "Cable and protection", prompt: "Size the cables and protection for the larger array.", guidance: ["Coordinate protection.", "Calculate voltage drop."], evidenceType: "calculation", required: true },
      { id: "d5", title: "Monitoring plan", prompt: "Define a monitoring and performance verification plan.", guidance: ["Reference IEC 61724-1.", "State the KPIs."], evidenceType: "report", required: true },
      { id: "d6", title: "Drawings", prompt: "Produce an SLD and schedules.", guidance: ["Annotate ratings.", "Show isolation points."], evidenceType: "design", required: true },
      { id: "d7", title: "Commissioning", prompt: "Write a commissioning plan.", guidance: ["Include testing categories.", "Include documentation."], evidenceType: "report", required: true },
      { id: "d8", title: "Bill of quantities", prompt: "Produce a bill of quantities.", guidance: ["Include all major items.", "State date and currency."], evidenceType: "report", required: true },
    ],
    rubric: [
      { id: "r1", title: "Calculation", description: "Calculations shown and correct." },
      { id: "r2", title: "Standards awareness", description: "Standards referenced honestly." },
      { id: "r3", title: "Safety", description: "Safety controls included." },
      { id: "r4", title: "Documentation", description: "Complete and consistent package." },
      { id: "r5", title: "Engineering judgement", description: "Assumptions and limits stated." },
    ],
    deliverables: ["Load and energy analysis", "Array and string sizing", "Cable and protection schedules", "SLD", "Monitoring plan", "Commissioning plan", "Handover pack", "Bill of quantities"],
    relatedLessonIds: ["pv-l6", "pv-l8", "pv-l9", "pv-l11", "pv-l12", "pv-l14", "pv-l15", "pv-l16", "pv-l19", "pv-l22"],
  },
  {
    id: "project-e-pumping",
    code: "E",
    title: "Agricultural Pumping System",
    level: "intermediate",
    brief:
      "Design a solar water pumping system for an agricultural application.",
    context:
      "A farm requires a solar pumping system for irrigation. All site data is illustrative.",
    data: [
      { label: "Location", value: "Illustrative farm site, Zimbabwe" },
      { label: "Worst-month PSH", value: "5.5 h/day (illustrative)" },
      { label: "Water requirement", value: "20 m³/day (illustrative)" },
      { label: "Static head", value: "15 m (illustrative)" },
      { label: "Pump efficiency", value: "0.45 (illustrative)" },
    ],
    tasks: [
      { id: "e1", title: "Hydraulic energy", prompt: "Calculate the hydraulic energy requirement from head and volume.", guidance: ["Use the pumping equation.", "State the total head including friction."], evidenceType: "calculation", required: true },
      { id: "e2", title: "Array sizing", prompt: "Size the array for the pumping load.", guidance: ["Show the efficiency.", "State the array rating."], evidenceType: "calculation", required: true },
      { id: "e3", title: "Pump and controller selection", prompt: "Select the pump and controller and check compatibility.", guidance: ["Check voltage and current.", "State the ratings."], evidenceType: "calculation", required: true },
      { id: "e4", title: "Protection", prompt: "Size the protection and cables.", guidance: ["Coordinate protection.", "Calculate voltage drop."], evidenceType: "calculation", required: true },
      { id: "e5", title: "Installation", prompt: "Write an installation plan including the pump and array.", guidance: ["Include safety controls.", "Include commissioning."], evidenceType: "report", required: true },
      { id: "e6", title: "Bill of quantities", prompt: "Produce a bill of quantities.", guidance: ["Include pump, array, controller, cable, protection.", "State date and currency."], evidenceType: "report", required: true },
    ],
    rubric: [
      { id: "r1", title: "Calculation", description: "Calculations shown and correct." },
      { id: "r2", title: "Standards awareness", description: "Standards referenced honestly." },
      { id: "r3", title: "Safety", description: "Safety controls included." },
      { id: "r4", title: "Documentation", description: "Complete and consistent package." },
      { id: "r5", title: "Engineering judgement", description: "Assumptions and limits stated." },
    ],
    deliverables: ["Hydraulic energy calculation", "Array sizing", "Pump and controller selection", "Cable and protection schedule", "Installation plan", "Commissioning plan", "Bill of quantities"],
    relatedLessonIds: ["pv-l11", "pv-l12", "pv-l15", "pv-l17", "pv-l18", "pv-l19", "pv-l22"],
  },
  {
    id: "project-f-industrial",
    code: "F",
    title: "Industrial System",
    level: "advanced",
    brief:
      "Design an industrial PV system with monitoring, a fault scenario and a maintenance plan.",
    context:
      "An industrial facility wants a large PV system with monitoring and a maintenance programme. All site data is illustrative.",
    data: [
      { label: "Location", value: "Illustrative industrial site, Zimbabwe" },
      { label: "Worst-month PSH", value: "5.0 h/day (illustrative)" },
      { label: "Annual consumption", value: "500 000 kWh/yr (illustrative)" },
      { label: "Roof/ground", value: "Mixed roof and ground mount (illustrative)" },
      { label: "Grid", value: "11 kV (illustrative)" },
    ],
    tasks: [
      { id: "f1", title: "Load and energy analysis", prompt: "Analyse the industrial load and define the design energy.", guidance: ["State diversity factor.", "Note demand charges."], evidenceType: "calculation", required: true },
      { id: "f2", title: "Array and string sizing", prompt: "Size the array and strings at the selected voltage.", guidance: ["Show the loss schedule.", "State module count."], evidenceType: "calculation", required: true },
      { id: "f3", title: "Protection and cable", prompt: "Size the protection and cables.", guidance: ["Coordinate protection.", "Calculate voltage drop."], evidenceType: "calculation", required: true },
      { id: "f4", title: "Monitoring plan", prompt: "Define a monitoring and performance verification plan.", guidance: ["Reference IEC 61724-1.", "State KPIs."], evidenceType: "report", required: true },
      { id: "f5", title: "Fault scenario", prompt: "Diagnose a reported underperformance using evidence.", guidance: ["Form hypotheses.", "State discriminating tests."], evidenceType: "justification", required: true },
      { id: "f6", title: "Maintenance plan", prompt: "Write a preventive maintenance and inspection plan.", guidance: ["State intervals.", "Include thermal inspection."], evidenceType: "report", required: true },
      { id: "f7", title: "Drawings", prompt: "Produce an SLD and schedules.", guidance: ["Annotate ratings.", "Show isolation points."], evidenceType: "design", required: true },
      { id: "f8", title: "Commissioning", prompt: "Write a commissioning plan.", guidance: ["Include testing categories.", "Include documentation."], evidenceType: "report", required: true },
      { id: "f9", title: "Bill of quantities", prompt: "Produce a bill of quantities.", guidance: ["Include all major items.", "State date and currency."], evidenceType: "report", required: true },
    ],
    rubric: [
      { id: "r1", title: "Calculation", description: "Calculations shown and correct." },
      { id: "r2", title: "Standards awareness", description: "Standards referenced honestly." },
      { id: "r3", title: "Safety", description: "Safety controls included." },
      { id: "r4", title: "Documentation", description: "Complete and consistent package." },
      { id: "r5", title: "Engineering judgement", description: "Assumptions and limits stated." },
    ],
    deliverables: ["Load and energy analysis", "Array and string sizing", "Cable and protection schedules", "SLD", "Monitoring plan", "Fault diagnosis note", "Maintenance plan", "Commissioning plan", "Handover pack", "Bill of quantities"],
    relatedLessonIds: ["pv-l5", "pv-l6", "pv-l8", "pv-l9", "pv-l11", "pv-l12", "pv-l15", "pv-l16", "pv-l19", "pv-l21", "pv-l22"],
  },
];

export function projectById(id: string): EngineeringProject | null {
  return engineeringProjects.find((p) => p.id === id) ?? null;
}
