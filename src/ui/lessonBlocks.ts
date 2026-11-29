// src/ui/lessonBlocks.ts
// Presentation layer for structured technical lesson content.
//
// Content is data (schemas/content.ts). This module renders blocks and wires
// their interactions. It contains no course-specific content.

import {
  ILLUSTRATIVE_PV_MODULE,
  calibrateModule,
  operatingPointParams,
  maximumPowerPoint,
} from "../../engine/pv";
import type { CodePlaygroundBlock, ContentBlock, LessonContentDocument } from "../../schemas/content";
import { virtualLabs } from "../data/program";
import { canSee } from "../data/visibility";
import { renderCircuitBlock, activateCircuitBlock } from "./circuitBlock";
import { renderSchematic, activateSchematic } from "./schematic";
import { pvFigureSvg } from "./pvFigures";
import { typesetDisplay, typesetInline, asciiToLatex, richText } from "./math";
import {
  buildWebSrcDoc,
  filesForBlock,
  PLAYGROUND_MESSAGE_SOURCE,
  runInterpreter,
} from "./codePlaygroundRunner";
import type { ConsoleLine, PlaygroundFiles } from "./codePlaygroundRunner";

/**
 * Resolves a laboratory identifier to the route that opens it.
 *
 * A block that names a laboratory must link to that laboratory. Linking every
 * block to the photovoltaic lab regardless of the identifier sends the learner
 * to the wrong place.
 */
export function labHref(labId: string): string {
  const virtual = virtualLabs.find((l) => l.id === labId);
  return virtual ? virtual.route : `#/lab?id=${labId}`;
}

type DiagramBlock = Extract<ContentBlock, { type: "diagram" }>;
type ExperimentBlock = Extract<ContentBlock, { type: "experiment" }>;
type SimulationBlock = Extract<ContentBlock, { type: "simulation" }>;
type GuidedCalculationBlock = Extract<ContentBlock, { type: "guidedCalculation" }>;
type QuestionSetBlock = Extract<ContentBlock, { type: "questionSet" }>;
type OpenResponseBlock = Extract<ContentBlock, { type: "openResponse" }>;
type ScenarioBlock = Extract<ContentBlock, { type: "scenario" }>;
type SchematicBlock = Extract<ContentBlock, { type: "schematic" }>;

const PLAYGROUND_LANGUAGE_LABELS: Record<string, string> = {
  web: "HTML · CSS · JavaScript",
  javascript: "JavaScript",
  python: "Python",
  java: "Java",
};

export interface LessonBlockHandlers {
  /** Called when an assessment demonstrates one or more learning objectives. */
  onObjectivesDemonstrated(objectiveIds: string[], evidence: string): void;
  /** Called when a learner records experiment observations. */
  onExperimentRecorded(blockId: string, payload: Record<string, unknown>): void;
  /** Called when an open response is saved. */
  onOpenResponseSaved(blockId: string, text: string): void;
}

export function escapeText(value: unknown): string {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// ---------------------------------------------------------------------------
// Diagrams
// ---------------------------------------------------------------------------

// Diagram kinds that are first-class engineering schematics: they render
// through the canonical schematic model (engine/schematic.ts) instead of a
// decorative placeholder drawing.
function diagramSvg(block: DiagramBlock): string {
  // PV engineering figures are drawn by the dedicated figure library so that a
  // scheme, a protection arrangement or a characteristic curve is a real
  // labelled engineering drawing rather than a placeholder.
  const pvFigure = pvFigureSvg(block.kind);
  if (pvFigure) return pvFigure;
  switch (block.kind) {
    case "solar-spectrum":
      return `
        <svg viewBox="0 0 640 260" role="img" aria-label="Schematic of the solar spectrum and the silicon band gap">
          <defs>
            <linearGradient id="spec" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0%" stop-color="#3b1d5e" />
              <stop offset="18%" stop-color="#2b4fb8" />
              <stop offset="34%" stop-color="#2f9fd6" />
              <stop offset="52%" stop-color="#16a34a" />
              <stop offset="70%" stop-color="#e0c23c" />
              <stop offset="86%" stop-color="#e07a2a" />
              <stop offset="100%" stop-color="#a8322a" />
            </linearGradient>
          </defs>
          <rect x="60" y="30" width="520" height="26" fill="url(#spec)" rx="4" />
          <line x1="60" y1="56" x2="580" y2="56" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1" />
          <text x="60" y="76" fill="var(--slate-400)" font-size="11">shorter wavelength</text>
          <text x="580" y="76" text-anchor="end" fill="var(--slate-400)" font-size="11">longer wavelength</text>
          <line x1="300" y1="110" x2="300" y2="215" stroke="var(--signal-amber)" stroke-width="2" stroke-dasharray="5 4" />
          <text x="300" y="232" text-anchor="middle" fill="var(--signal-amber)" font-size="12">silicon band gap cut-off (E ≥ 1.12 eV)</text>
          <rect x="60" y="110" width="240" height="90" fill="rgba(0,166,199,0.10)" stroke="var(--cyan)" rx="4" />
          <text x="180" y="150" text-anchor="middle" fill="#172331" font-size="12">usable band</text>
          <text x="180" y="168" text-anchor="middle" fill="var(--slate-400)" font-size="11">photons above the gap</text>
          <text x="180" y="184" text-anchor="middle" fill="var(--slate-400)" font-size="11">create electron–hole pairs</text>
          <rect x="330" y="110" width="250" height="90" fill="rgba(242,169,0,0.08)" stroke="var(--signal-amber)" rx="4" />
          <text x="455" y="150" text-anchor="middle" fill="#78350f" font-size="12">long-wave tail</text>
          <text x="455" y="168" text-anchor="middle" fill="var(--slate-400)" font-size="11">below the gap: reflected or</text>
          <text x="455" y="184" text-anchor="middle" fill="var(--slate-400)" font-size="11">transmitted, no useful pair</text>
        </svg>`;
    case "atmospheric-attenuation":
      return `
        <svg viewBox="0 0 640 260" role="img" aria-label="Schematic of solar radiation passing through the atmosphere">
          <circle cx="80" cy="130" r="42" fill="var(--signal-amber)" opacity="0.9" />
          <text x="80" y="196" text-anchor="middle" fill="var(--slate-400)" font-size="12">Sun</text>
          <path d="M40 70 Q 320 20 600 70 L 600 190 Q 320 240 40 190 Z" fill="rgba(0,166,199,0.08)" stroke="var(--cyan)" stroke-dasharray="4 4" />
          <text x="320" y="34" text-anchor="middle" fill="var(--slate-400)" font-size="11">atmosphere</text>
          <g stroke="var(--slate-400)" stroke-width="1.5">
            <line x1="124" y1="108" x2="560" y2="96" />
            <line x1="124" y1="122" x2="560" y2="118" />
            <line x1="124" y1="136" x2="560" y2="140" />
            <line x1="124" y1="150" x2="560" y2="160" />
          </g>
          <text x="330" y="88" fill="#172331" font-size="11">short wavelengths: Rayleigh scattering (blue sky)</text>
          <text x="330" y="178" fill="#172331" font-size="11">longer wavelengths: water vapour and aerosol absorption</text>
          <line x1="300" y1="215" x2="560" y2="215" stroke="var(--schematic-wire, #93a3b8)" stroke-width="3" />
          <text x="430" y="236" text-anchor="middle" fill="var(--slate-400)" font-size="11">ground</text>
        </svg>`;
    case "solar-geometry":
      return `
        <svg viewBox="0 0 640 300" role="img" aria-label="Solar geometry on a tilted photovoltaic surface">
          <line x1="60" y1="240" x2="600" y2="240" stroke="var(--schematic-wire, #93a3b8)" stroke-width="3" />
          <text x="580" y="258" text-anchor="end" fill="var(--slate-400)" font-size="11">horizontal</text>
          <g transform="rotate(-30 300 240)">
            <line x1="120" y1="262" x2="480" y2="218" stroke="var(--cyan)" stroke-width="5" />
          </g>
          <text x="120" y="285" fill="var(--cyan)" font-size="12">module surface (tilt β)</text>
          <circle cx="500" cy="70" r="28" fill="var(--signal-amber)" opacity="0.9" />
          <text x="500" y="34" text-anchor="middle" fill="var(--slate-400)" font-size="11">Sun</text>
          <g stroke="var(--signal-amber)" stroke-width="1.6">
            <line x1="480" y1="88" x2="300" y2="196" />
            <line x1="498" y1="96" x2="330" y2="192" />
          </g>
          <path d="M 250 240 A 60 60 0 0 0 268 190" fill="none" stroke="var(--slate-400)" stroke-width="1.5" />
          <text x="196" y="222" fill="var(--slate-400)" font-size="12">α (altitude)</text>
          <path d="M 300 240 L 300 196" stroke="var(--slate-400)" stroke-width="1.5" stroke-dasharray="4 3" />
          <path d="M 300 196 A 34 34 0 0 0 282 217" fill="none" stroke="var(--cyan)" stroke-width="1.8" />
          <text x="322" y="232" fill="var(--cyan)" font-size="12">θ (incidence)</text>
          <path d="M 330 240 A 50 50 0 0 0 302 207" fill="none" stroke="var(--slate-400)" stroke-width="1.4" />
          <text x="352" y="252" fill="var(--slate-400)" font-size="12">β (tilt)</text>
          <text x="120" y="40" fill="var(--slate-400)" font-size="11">Sun rays: beam irradiance normal to the rays</text>
          <text x="120" y="58" fill="var(--slate-400)" font-size="11">Surface irradiance = beam × cos θ + diffuse + reflected</text>
        </svg>`;
    case "pv-energy-chain":
      return `
        <svg viewBox="0 0 720 220" role="img" aria-label="Energy chain from incident irradiance to delivered AC energy">
          ${[
            ["G × A", "Incident power", "var(--signal-amber)"],
            ["η", "Cell + module", "var(--cyan)"],
            ["f_T", "Temperature", "var(--schematic-wire, #93a3b8)"],
            ["f_m", "Soiling / mismatch", "var(--schematic-wire, #93a3b8)"],
            ["η_inv", "Inverter", "var(--cyan)"],
          ]
            .map((box, i) => {
              const x = 20 + i * 140;
              return `<rect x="${x}" y="60" width="118" height="66" rx="6" fill="var(--surface-inset)" stroke="${box[2]}"/>
                <text x="${x + 59}" y="88" text-anchor="middle" fill="${box[2]}" font-size="14" font-weight="600">${box[0]}</text>
                <text x="${x + 59}" y="108" text-anchor="middle" fill="var(--slate-400)" font-size="10">${box[1]}</text>
                ${i < 4 ? `<path d="M ${x + 118} 93 L ${x + 138} 93" stroke="var(--slate-600)" stroke-width="2" marker-end="none"/>` : ""}`;
            })
            .join("")}
          <text x="360" y="26" text-anchor="middle" fill="#172331" font-size="12">Every box is a loss with its own physics</text>
          <text x="360" y="168" text-anchor="middle" fill="var(--slate-400)" font-size="11">clipping, availability, grid constraints and temperature also bound the delivered energy</text>
          <text x="360" y="192" text-anchor="middle" fill="var(--slate-400)" font-size="11">a defensible estimate states the loss schedule and the resource data source</text>
        </svg>`;
        case "voltage-potential-difference":
      return `
        <svg viewBox="0 0 640 280" role="img" aria-label="Voltage as energy per charge: two points at different potential, with a charge moving between them">
          <defs>
            <marker id="arrow-amber" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
              <polygon points="0 0, 8 3, 0 6" fill="var(--signal-amber)" />
            </marker>
            <marker id="arrow-green" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
              <polygon points="0 0, 8 3, 0 6" fill="#16a34a" />
            </marker>
          </defs>

          <!-- LEFT: High potential point (+) -->
          <circle cx="120" cy="80" r="36" fill="rgba(242,169,0,0.12)" stroke="var(--signal-amber)" stroke-width="2" />
          <text x="120" y="72" text-anchor="middle" fill="var(--signal-amber)" font-size="14" font-weight="600">+</text>
          <text x="120" y="92" text-anchor="middle" fill="var(--signal-amber)" font-size="11">High potential</text>
          <text x="120" y="108" text-anchor="middle" fill="var(--slate-400)" font-size="10">12 V</text>

          <!-- RIGHT: Low potential point (-) -->
          <circle cx="520" cy="80" r="36" fill="rgba(0,166,199,0.12)" stroke="var(--cyan)" stroke-width="2" />
          <text x="520" y="72" text-anchor="middle" fill="var(--cyan)" font-size="14" font-weight="600">−</text>
          <text x="520" y="92" text-anchor="middle" fill="var(--cyan)" font-size="11">Low potential</text>
          <text x="520" y="108" text-anchor="middle" fill="var(--slate-400)" font-size="10">0 V</text>

          <!-- Charge moving from high to low potential -->
          <path d="M156 80 L484 80" stroke="var(--slate-500)" stroke-width="2" stroke-dasharray="6,4" />
          <circle cx="320" cy="80" r="12" fill="rgba(63,191,122,0.2)" stroke="#16a34a" stroke-width="2" />
          <text x="320" y="84" text-anchor="middle" fill="#15803d" font-size="11" font-weight="600">q</text>
          <path d="M156 80 L484 80" stroke="#16a34a" stroke-width="2" marker-end="url(#arrow-green)" fill="none" />

          <!-- Energy transfer label -->
          <text x="320" y="60" text-anchor="middle" fill="#15803d" font-size="11" font-weight="600">Energy transferred: W = q × V</text>
          <text x="320" y="130" text-anchor="middle" fill="var(--slate-400)" font-size="10">Charge q moves from high to low potential, transferring energy W</text>

          <!-- Voltage as difference -->
          <line x1="120" y1="130" x2="120" y2="180" stroke="var(--signal-amber)" stroke-width="1.5" stroke-dasharray="4,3" />
          <line x1="520" y1="130" x2="520" y2="180" stroke="var(--cyan)" stroke-width="1.5" stroke-dasharray="4,3" />
          <line x1="120" y1="180" x2="520" y2="180" stroke="var(--slate-500)" stroke-width="1.5" />
          <text x="320" y="196" text-anchor="middle" fill="var(--schematic-label, #e2e8f0)" font-size="12" font-weight="600">Voltage V = 12 V − 0 V = 12 V</text>
          <text x="320" y="212" text-anchor="middle" fill="var(--slate-400)" font-size="10">Voltage is the difference in potential between two points</text>

          <!-- Bottom explanation -->
          <text x="320" y="240" text-anchor="middle" fill="var(--slate-400)" font-size="10">Voltage is not a substance that flows. It is the energy per unit charge (J/C) available</text>
          <text x="320" y="254" text-anchor="middle" fill="var(--slate-400)" font-size="10">to move charge between two points. Current is the flow of charge; voltage is what drives it.</text>
          <text x="320" y="272" text-anchor="middle" fill="#b91c1c" font-size="10" font-weight="600">Conventional current (positive charge flow) points from + to −, opposite to electron drift.</text>
        </svg>`;

    case "superposition-network":
      return `
        <svg viewBox="0 0 640 340" role="img" aria-label="Superposition: original circuit (left), V2 deactivated (centre), V1 deactivated (right)">
          <defs>
            <marker id="arrow-grn" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
              <polygon points="0 0, 8 3, 0 6" fill="#16a34a" />
            </marker>
            <marker id="arrow-gry" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
              <polygon points="0 0, 8 3, 0 6" fill="#475569" />
            </marker>
          </defs>

          <!-- PANEL 1: Original circuit (both sources active) -->
          <text x="107" y="20" text-anchor="middle" fill="var(--schematic-label, #e2e8f0)" font-size="12" font-weight="600">Original: both sources active</text>

          <!-- V1 (left) -->
          <rect x="30" y="60" width="30" height="40" rx="4" fill="var(--surface-inset)" stroke="var(--signal-amber)" stroke-width="2" />
          <text x="45" y="78" text-anchor="middle" fill="var(--signal-amber)" font-size="10" font-weight="600">+</text>
          <text x="45" y="95" text-anchor="middle" fill="var(--signal-amber)" font-size="10" font-weight="600">−</text>
          <text x="45" y="52" text-anchor="middle" fill="var(--slate-400)" font-size="9">V1 = 12 V</text>

          <!-- R1 (top left) -->
          <line x1="60" y1="60" x2="60" y2="45" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />
          <line x1="60" y1="45" x2="100" y2="45" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />
          <polyline points="100,45 112,38 124,52 136,38 148,52 160,45" fill="none" stroke="var(--cyan)" stroke-width="2" />
          <text x="130" y="32" text-anchor="middle" fill="var(--cyan)" font-size="9">R1 = 3 Ω</text>
          <line x1="160" y1="45" x2="160" y2="60" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />

          <!-- Node A -->
          <circle cx="160" cy="75" r="4" fill="var(--schematic-wire, #93a3b8)" />
          <text x="172" y="72" fill="var(--slate-400)" font-size="9">A</text>

          <!-- R2 (middle, to ground) -->
          <line x1="160" y1="79" x2="160" y2="100" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />
          <polyline points="160,100 153,112 167,124 153,136 167,148 160,160" fill="none" stroke="var(--cyan)" stroke-width="2" />
          <text x="175" y="130" fill="var(--cyan)" font-size="9">R2 = 6 Ω</text>
          <line x1="160" y1="160" x2="160" y2="180" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />
          <line x1="150" y1="180" x2="170" y2="180" stroke="var(--schematic-wire, #93a3b8)" stroke-width="2" />
          <line x1="153" y1="184" x2="167" y2="184" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />
          <line x1="156" y1="188" x2="164" y2="188" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1" />

          <!-- R3 (top right) -->
          <line x1="160" y1="60" x2="160" y2="45" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />
          <line x1="160" y1="45" x2="200" y2="45" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />
          <polyline points="200,45 212,38 224,52 236,38 248,52 260,45" fill="none" stroke="var(--cyan)" stroke-width="2" />
          <text x="230" y="32" text-anchor="middle" fill="var(--cyan)" font-size="9">R3 = 3 Ω</text>
          <line x1="260" y1="45" x2="260" y2="60" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />

          <!-- V2 (right) -->
          <line x1="260" y1="60" x2="260" y2="70" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />
          <rect x="250" y="70" width="20" height="20" rx="2" fill="var(--surface-inset)" stroke="var(--signal-amber)" stroke-width="1.5" />
          <text x="260" y="78" text-anchor="middle" fill="var(--signal-amber)" font-size="9" font-weight="600">+</text>
          <text x="260" y="88" text-anchor="middle" fill="var(--signal-amber)" font-size="9" font-weight="600">−</text>
          <text x="260" y="62" text-anchor="middle" fill="var(--slate-400)" font-size="9">V2 = 6 V</text>
          <line x1="260" y1="90" x2="260" y2="100" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />
          <line x1="260" y1="100" x2="260" y2="180" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />
          <line x1="260" y1="180" x2="170" y2="180" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />

          <!-- Left return wire -->
          <line x1="45" y1="100" x2="45" y2="180" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />
          <line x1="45" y1="180" x2="150" y2="180" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />

          <!-- Current arrow (R2, downward) -->
          <path d="M160 105 L160 140" stroke="#16a34a" stroke-width="2" marker-end="url(#arrow-grn)" />
          <text x="145" y="125" fill="#15803d" font-size="9" font-weight="600">I_R2</text>

          <!-- DIVIDER -->
          <line x1="320" y1="15" x2="320" y2="330" stroke="var(--border)" stroke-width="1" stroke-dasharray="4,4" />

          <!-- PANEL 2: V2 deactivated (shorted) -->
          <text x="480" y="20" text-anchor="middle" fill="var(--schematic-label, #e2e8f0)" font-size="12" font-weight="600">V2 deactivated (shorted)</text>
          <text x="480" y="34" text-anchor="middle" fill="var(--slate-400)" font-size="9">Contribution from V1 = 12 V</text>

          <!-- V1 (left) -->
          <rect x="350" y="60" width="30" height="40" rx="4" fill="var(--surface-inset)" stroke="var(--signal-amber)" stroke-width="2" />
          <text x="365" y="78" text-anchor="middle" fill="var(--signal-amber)" font-size="10" font-weight="600">+</text>
          <text x="365" y="95" text-anchor="middle" fill="var(--signal-amber)" font-size="10" font-weight="600">−</text>
          <text x="365" y="52" text-anchor="middle" fill="var(--slate-400)" font-size="9">V1 = 12 V</text>

          <!-- R1 (top left) -->
          <line x1="380" y1="60" x2="380" y2="45" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />
          <line x1="380" y1="45" x2="420" y2="45" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />
          <polyline points="420,45 432,38 444,52 456,38 468,52 480,45" fill="none" stroke="var(--cyan)" stroke-width="2" />
          <text x="450" y="32" text-anchor="middle" fill="var(--cyan)" font-size="9">R1 = 3 Ω</text>
          <line x1="480" y1="45" x2="480" y2="60" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />

          <!-- Node A -->
          <circle cx="480" cy="75" r="4" fill="var(--schematic-wire, #93a3b8)" />
          <text x="492" y="72" fill="var(--slate-400)" font-size="9">A</text>

          <!-- R2 (middle, to ground) -->
          <line x1="480" y1="79" x2="480" y2="100" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />
          <polyline points="480,100 473,112 487,124 473,136 487,148 480,160" fill="none" stroke="var(--cyan)" stroke-width="2" />
          <text x="495" y="130" fill="var(--cyan)" font-size="9">R2 = 6 Ω</text>
          <line x1="480" y1="160" x2="480" y2="180" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />
          <line x1="470" y1="180" x2="490" y2="180" stroke="var(--schematic-wire, #93a3b8)" stroke-width="2" />
          <line x1="473" y1="184" x2="487" y2="184" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />
          <line x1="476" y1="188" x2="484" y2="188" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1" />

          <!-- R3 (top right, connected to shorted V2) -->
          <line x1="480" y1="60" x2="480" y2="45" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />
          <line x1="480" y1="45" x2="520" y2="45" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />
          <polyline points="520,45 532,38 544,52 556,38 568,52 580,45" fill="none" stroke="var(--cyan)" stroke-width="2" />
          <text x="550" y="32" text-anchor="middle" fill="var(--cyan)" font-size="9">R3 = 3 Ω</text>
          <line x1="580" y1="45" x2="580" y2="60" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />

          <!-- V2 shorted (replaced by wire) -->
          <line x1="580" y1="60" x2="580" y2="70" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />
          <line x1="575" y1="70" x2="585" y2="70" stroke="#16a34a" stroke-width="3" />
          <line x1="570" y1="75" x2="590" y2="75" stroke="#16a34a" stroke-width="3" />
          <text x="580" y="92" text-anchor="middle" fill="#15803d" font-size="9">V2 → short</text>
          <line x1="580" y1="95" x2="580" y2="180" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />
          <line x1="580" y1="180" x2="490" y2="180" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />

          <!-- Left return wire -->
          <line x1="365" y1="100" x2="365" y2="180" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />
          <line x1="365" y1="180" x2="470" y2="180" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />

          <!-- Current arrow (R2, downward) -->
          <path d="M480 105 L480 140" stroke="#16a34a" stroke-width="2" marker-end="url(#arrow-grn)" />
          <text x="465" y="125" fill="#15803d" font-size="9" font-weight="600">0.8 A</text>

          <!-- Result label -->
          <text x="480" y="210" text-anchor="middle" fill="#15803d" font-size="10" font-weight="600">I_R2(V1) = 0.8 A</text>
          <text x="480" y="224" text-anchor="middle" fill="var(--slate-400)" font-size="9">R2 || R3 = 2 Ω; total = 5 Ω; I = 2.4 A; divider → 0.8 A</text>

          <!-- PANEL 3: V1 deactivated (shorted) -->
          <text x="480" y="250" text-anchor="middle" fill="var(--schematic-label, #e2e8f0)" font-size="12" font-weight="600">V1 deactivated (shorted)</text>
          <text x="480" y="264" text-anchor="middle" fill="var(--slate-400)" font-size="9">Contribution from V2 = 6 V</text>

          <!-- V1 shorted (replaced by wire) -->
          <rect x="350" y="275" width="30" height="20" rx="2" fill="var(--surface-inset)" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />
          <line x1="360" y1="285" x2="370" y2="285" stroke="#16a34a" stroke-width="3" />
          <line x1="355" y1="290" x2="375" y2="290" stroke="#16a34a" stroke-width="3" />
          <text x="365" y="310" text-anchor="middle" fill="#15803d" font-size="9">V1 → short</text>

          <!-- R1 (top left, connected to shorted V1) -->
          <line x1="380" y1="275" x2="380" y2="260" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />
          <line x1="380" y1="260" x2="420" y2="260" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />
          <polyline points="420,260 432,253 444,267 456,253 468,267 480,260" fill="none" stroke="var(--cyan)" stroke-width="2" />
          <text x="450" y="247" text-anchor="middle" fill="var(--cyan)" font-size="9">R1 = 3 Ω</text>
          <line x1="480" y1="260" x2="480" y2="275" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />

          <!-- Node A -->
          <circle cx="480" cy="290" r="4" fill="var(--schematic-wire, #93a3b8)" />
          <text x="492" y="287" fill="var(--slate-400)" font-size="9">A</text>

          <!-- R2 (middle, to ground) -->
          <line x1="480" y1="294" x2="480" y2="315" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />
          <polyline points="480,315 473,327 487,339 473,351 487,363 480,375" fill="none" stroke="var(--cyan)" stroke-width="2" />
          <text x="495" y="345" fill="var(--cyan)" font-size="9">R2 = 6 Ω</text>
          <line x1="480" y1="375" x2="480" y2="395" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />
          <line x1="470" y1="395" x2="490" y2="395" stroke="var(--schematic-wire, #93a3b8)" stroke-width="2" />
          <line x1="473" y1="399" x2="487" y2="399" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />
          <line x1="476" y1="403" x2="484" y2="403" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1" />

          <!-- R3 (top right, connected to V2) -->
          <line x1="480" y1="275" x2="480" y2="260" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />
          <line x1="480" y1="260" x2="520" y2="260" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />
          <polyline points="520,260 532,253 544,267 556,253 568,267 580,260" fill="none" stroke="var(--cyan)" stroke-width="2" />
          <text x="550" y="247" text-anchor="middle" fill="var(--cyan)" font-size="9">R3 = 3 Ω</text>
          <line x1="580" y1="260" x2="580" y2="275" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />

          <!-- V2 (right, active) -->
          <line x1="580" y1="275" x2="580" y2="285" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />
          <rect x="570" y="285" width="20" height="20" rx="2" fill="var(--surface-inset)" stroke="var(--signal-amber)" stroke-width="1.5" />
          <text x="580" y="293" text-anchor="middle" fill="var(--signal-amber)" font-size="9" font-weight="600">+</text>
          <text x="580" y="303" text-anchor="middle" fill="var(--signal-amber)" font-size="9" font-weight="600">−</text>
          <text x="580" y="277" text-anchor="middle" fill="var(--slate-400)" font-size="9">V2 = 6 V</text>
          <line x1="580" y1="305" x2="580" y2="395" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />
          <line x1="580" y1="395" x2="490" y2="395" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />

          <!-- Left return wire -->
          <line x1="365" y1="395" x2="470" y2="395" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />
          <line x1="365" y1="285" x2="365" y2="395" stroke="var(--schematic-wire, #93a3b8)" stroke-width="1.5" />

          <!-- Current arrow (R2, downward) -->
          <path d="M480 320 L480 355" stroke="#16a34a" stroke-width="2" marker-end="url(#arrow-grn)" />
          <text x="465" y="340" fill="#15803d" font-size="9" font-weight="600">0.4 A</text>

          <!-- Result label -->
          <text x="480" y="415" text-anchor="middle" fill="#15803d" font-size="10" font-weight="600">I_R2(V2) = 0.4 A</text>
          <text x="480" y="429" text-anchor="middle" fill="var(--slate-400)" font-size="9">R2 || R1 = 2 Ω; total = 5 Ω; I = 1.2 A; divider → 0.4 A</text>

          <!-- Superposition result -->
          <text x="320" y="300" text-anchor="middle" fill="var(--schematic-label, #e2e8f0)" font-size="12" font-weight="600">Superposition: I_R2 = 0.8 + 0.4 = 1.2 A</text>
          <text x="320" y="316" text-anchor="middle" fill="var(--slate-400)" font-size="10">Independent check (nodal): KCL at A: (12-V_A)/3 + (6-V_A)/3 = V_A/6</text>
          <text x="320" y="330" text-anchor="middle" fill="#15803d" font-size="10" font-weight="600">Solving: 36 - 4V_A = V_A, so V_A = 7.2 V, I_R2 = 7.2/6 = 1.2 A. Verified.</text>
        </svg>`;

    case "safe-isolation-sequence":
      return `
        <svg viewBox="0 0 640 420" role="img" aria-label="Safe isolation sequence: identify, isolate, secure, verify">
          <defs>
            <marker id="arrow-down" markerWidth="8" markerHeight="6" refX="4" refY="6" orient="auto">
              <polygon points="0 0, 8 0, 4 6" fill="var(--slate-500)" />
            </marker>
          </defs>

          <!-- Title -->
          <text x="320" y="24" text-anchor="middle" fill="var(--schematic-label, #e2e8f0)" font-size="14" font-weight="600">Safe isolation sequence</text>
          <text x="320" y="40" text-anchor="middle" fill="var(--slate-400)" font-size="10">Each step must be completed before proceeding to the next. Verification is the decisive step.</text>

          <!-- Step 1: Identify -->
          <rect x="220" y="55" width="200" height="45" rx="8" fill="rgba(0,166,199,0.12)" stroke="var(--cyan)" stroke-width="2" />
          <text x="320" y="75" text-anchor="middle" fill="var(--cyan)" font-size="12" font-weight="600">1. IDENTIFY</text>
          <text x="320" y="92" text-anchor="middle" fill="var(--slate-400)" font-size="9">Identify the supply, equipment and work area</text>
          <path d="M320 100 L320 115" stroke="var(--slate-500)" stroke-width="2" marker-end="url(#arrow-down)" />

          <!-- Step 2: Isolate -->
          <rect x="220" y="115" width="200" height="45" rx="8" fill="rgba(242,169,0,0.12)" stroke="var(--signal-amber)" stroke-width="2" />
          <text x="320" y="135" text-anchor="middle" fill="var(--signal-amber)" font-size="12" font-weight="600">2. ISOLATE</text>
          <text x="320" y="152" text-anchor="middle" fill="var(--slate-400)" font-size="9">Open the switch / disconnect the supply</text>
          <path d="M320 160 L320 175" stroke="var(--slate-500)" stroke-width="2" marker-end="url(#arrow-down)" />

          <!-- Step 3: Secure -->
          <rect x="220" y="175" width="200" height="45" rx="8" fill="rgba(63,191,122,0.12)" stroke="#16a34a" stroke-width="2" />
          <text x="320" y="195" text-anchor="middle" fill="#15803d" font-size="12" font-weight="600">3. SECURE</text>
          <text x="320" y="212" text-anchor="middle" fill="var(--slate-400)" font-size="9">Lock, tag, or otherwise secure the isolation</text>
          <path d="M320 220 L320 235" stroke="var(--slate-500)" stroke-width="2" marker-end="url(#arrow-down)" />

          <!-- Step 4: Verify (highlighted) -->
          <rect x="200" y="235" width="240" height="55" rx="8" fill="rgba(220,38,38,0.12)" stroke="var(--error, #dc2626)" stroke-width="3" />
          <text x="320" y="258" text-anchor="middle" fill="#b91c1c" font-size="13" font-weight="700">4. VERIFY</text>
          <text x="320" y="275" text-anchor="middle" fill="var(--slate-400)" font-size="9">Prove-test-prove: test tester, test circuit, test tester</text>
          <text x="320" y="287" text-anchor="middle" fill="#b91c1c" font-size="9" font-weight="600">THE DECISIVE STEP</text>
          <path d="M320 290 L320 305" stroke="var(--slate-500)" stroke-width="2" marker-end="url(#arrow-down)" />

          <!-- Step 5: Work -->
          <rect x="220" y="305" width="200" height="45" rx="8" fill="rgba(0,166,199,0.12)" stroke="var(--cyan)" stroke-width="2" />
          <text x="320" y="325" text-anchor="middle" fill="var(--cyan)" font-size="12" font-weight="600">5. WORK</text>
          <text x="320" y="342" text-anchor="middle" fill="var(--slate-400)" font-size="9">Perform the task (resistance/continuity testing)</text>
          <path d="M320 350 L320 365" stroke="var(--slate-500)" stroke-width="2" marker-end="url(#arrow-down)" />

          <!-- Step 6: Restore -->
          <rect x="220" y="365" width="200" height="45" rx="8" fill="rgba(63,191,122,0.12)" stroke="#16a34a" stroke-width="2" />
          <text x="320" y="385" text-anchor="middle" fill="#15803d" font-size="12" font-weight="600">6. RESTORE</text>
          <text x="320" y="402" text-anchor="middle" fill="var(--slate-400)" font-size="9">Re-energise only after work is complete and safe</text>

          <!-- Left side notes -->
          <text x="100" y="78" text-anchor="middle" fill="var(--slate-400)" font-size="9">Know the supply</text>
          <text x="100" y="92" text-anchor="middle" fill="var(--slate-400)" font-size="9">and equipment</text>
          <text x="100" y="138" text-anchor="middle" fill="var(--slate-400)" font-size="9">Open switch /</text>
          <text x="100" y="152" text-anchor="middle" fill="var(--slate-400)" font-size="9">disconnect</text>
          <text x="100" y="198" text-anchor="middle" fill="var(--slate-400)" font-size="9">Lock / tag /</text>
          <text x="100" y="212" text-anchor="middle" fill="var(--slate-400)" font-size="9">secure</text>
          <text x="100" y="260" text-anchor="middle" fill="#b91c1c" font-size="9" font-weight="600">Prove tester</text>
          <text x="100" y="274" text-anchor="middle" fill="#b91c1c" font-size="9" font-weight="600">Test circuit</text>
          <text x="100" y="288" text-anchor="middle" fill="#b91c1c" font-size="9" font-weight="600">Prove tester</text>
          <text x="100" y="328" text-anchor="middle" fill="var(--slate-400)" font-size="9">Resistance/</text>
          <text x="100" y="342" text-anchor="middle" fill="var(--slate-400)" font-size="9">continuity work</text>
          <text x="100" y="388" text-anchor="middle" fill="var(--slate-400)" font-size="9">Controlled</text>
          <text x="100" y="402" text-anchor="middle" fill="var(--slate-400)" font-size="9">restoration</text>

          <!-- Right side notes -->
          <text x="540" y="78" text-anchor="middle" fill="var(--slate-400)" font-size="9">Know all sources</text>
          <text x="540" y="92" text-anchor="middle" fill="var(--slate-400)" font-size="9">including auxiliaries</text>
          <text x="540" y="138" text-anchor="middle" fill="var(--slate-400)" font-size="9">Switch position</text>
          <text x="540" y="152" text-anchor="middle" fill="var(--slate-400)" font-size="9">is not proof</text>
          <text x="540" y="198" text-anchor="middle" fill="var(--slate-400)" font-size="9">Prevent</text>
          <text x="540" y="212" text-anchor="middle" fill="var(--slate-400)" font-size="9">re-energisation</text>
          <text x="540" y="260" text-anchor="middle" fill="#b91c1c" font-size="9" font-weight="600">Tester could</text>
          <text x="540" y="274" text-anchor="middle" fill="#b91c1c" font-size="9" font-weight="600">be faulty</text>
          <text x="540" y="328" text-anchor="middle" fill="var(--slate-400)" font-size="9">Only after</text>
          <text x="540" y="342" text-anchor="middle" fill="var(--slate-400)" font-size="9">verification</text>
          <text x="540" y="388" text-anchor="middle" fill="var(--slate-400)" font-size="9">Handover and</text>
          <text x="540" y="402" text-anchor="middle" fill="var(--slate-400)" font-size="9">documentation</text>
        </svg>`;

    case "resistance-conductor":
      return `
        <svg viewBox="0 0 640 260" role="img" aria-label="Resistance of a uniform conductor: R = rho times L divided by A">
          <defs>
            <marker id="arrow-amber2" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
              <polygon points="0 0, 8 3, 0 6" fill="var(--signal-amber)" />
            </marker>
          </defs>

          <!-- Title -->
          <text x="320" y="22" text-anchor="middle" fill="var(--schematic-label, #e2e8f0)" font-size="13" font-weight="600">Resistance of a uniform conductor</text>
          <text x="320" y="38" text-anchor="middle" fill="var(--slate-400)" font-size="10">R = ρ × L / A</text>

          <!-- Conductor (cylinder) -->
          <rect x="120" y="70" width="400" height="60" rx="30" fill="rgba(0,166,199,0.12)" stroke="var(--cyan)" stroke-width="2" />
          <!-- Cross-section circle (left end) -->
          <ellipse cx="120" cy="100" rx="12" ry="30" fill="rgba(0,166,199,0.2)" stroke="var(--cyan)" stroke-width="2" />
          <!-- Cross-section circle (right end) -->
          <ellipse cx="520" cy="100" rx="12" ry="30" fill="rgba(0,166,199,0.08)" stroke="var(--cyan)" stroke-width="1.5" stroke-dasharray="4,3" />

          <!-- Length arrow -->
          <line x1="120" y1="145" x2="520" y2="145" stroke="var(--signal-amber)" stroke-width="2" marker-end="url(#arrow-amber2)" />
          <text x="320" y="165" text-anchor="middle" fill="var(--signal-amber)" font-size="12" font-weight="600">L (length)</text>

          <!-- Area label -->
          <text x="95" y="100" text-anchor="middle" fill="var(--cyan)" font-size="11" font-weight="600">A</text>
          <text x="95" y="115" text-anchor="middle" fill="var(--slate-400)" font-size="9">(area)</text>

          <!-- Resistivity label -->
          <text x="320" y="95" text-anchor="middle" fill="var(--schematic-label, #e2e8f0)" font-size="11" font-weight="600">ρ (resistivity)</text>
          <text x="320" y="110" text-anchor="middle" fill="var(--slate-400)" font-size="9">material property</text>

          <!-- Explanation text -->
          <text x="320" y="195" text-anchor="middle" fill="var(--slate-400)" font-size="10">Resistance grows with length: a longer conductor has more collisions.</text>
          <text x="320" y="210" text-anchor="middle" fill="var(--slate-400)" font-size="10">Resistance falls with area: a thicker conductor offers more paths for current.</text>
          <text x="320" y="225" text-anchor="middle" fill="var(--slate-400)" font-size="10">Resistivity ρ is the material property: copper ≈ 1.724 × 10⁻⁸ Ω·m; nichrome ≈ 1.1 × 10⁻⁶ Ω·m.</text>
          <text x="320" y="245" text-anchor="middle" fill="#15803d" font-size="10" font-weight="600">R = ρ × L / A: long and thin means high resistance; short and thick means low resistance.</text>
        </svg>`;

    case "power-energy":
      return `
        <svg viewBox="0 0 640 300" role="img" aria-label="Power as rate of energy transfer and energy as total">
          <defs>
            <marker id="arrow-amber3" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
              <polygon points="0 0, 8 3, 0 6" fill="var(--signal-amber)" />
            </marker>
          </defs>

          <!-- Title -->
          <text x="320" y="22" text-anchor="middle" fill="var(--text)" font-size="13" font-weight="600">Power and energy in a DC circuit</text>
          <text x="320" y="38" text-anchor="middle" fill="var(--slate-400)" font-size="10">Power is a rate (W = J/s). Energy is the total (J = W x s).</text>

          <!-- Power triangle (left) -->
          <text x="160" y="62" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="600">Power triangle</text>
          <rect x="80" y="75" width="160" height="100" rx="8" fill="rgba(0,166,199,0.08)" stroke="var(--cyan)" stroke-width="1.5" />
          <text x="160" y="100" text-anchor="middle" fill="var(--cyan)" font-size="16" font-weight="700">P</text>
          <text x="160" y="118" text-anchor="middle" fill="var(--slate-400)" font-size="10">watts (W)</text>
          <text x="160" y="140" text-anchor="middle" fill="var(--text)" font-size="11">P = V × I</text>
          <text x="160" y="155" text-anchor="middle" fill="var(--text)" font-size="11">P = I² × R</text>
          <text x="160" y="170" text-anchor="middle" fill="var(--text)" font-size="11">P = V² / R</text>

          <!-- Energy bar (right) -->
          <text x="480" y="62" text-anchor="middle" fill="var(--text)" font-size="12" font-weight="600">Energy over time</text>
          <rect x="400" y="75" width="160" height="100" rx="8" fill="rgba(63,191,122,0.08)" stroke="#3fbf7a" stroke-width="1.5" />
          <text x="480" y="100" text-anchor="middle" fill="#9fe3b8" font-size="16" font-weight="700">E</text>
          <text x="480" y="118" text-anchor="middle" fill="var(--slate-400)" font-size="10">joules (J) or Wh</text>
          <text x="480" y="140" text-anchor="middle" fill="var(--text)" font-size="11">E = P × t</text>
          <text x="480" y="155" text-anchor="middle" fill="var(--text)" font-size="11">E = V × I × t</text>
          <text x="480" y="170" text-anchor="middle" fill="var(--text)" font-size="11">1 Wh = 3600 J</text>

          <!-- Arrow from power to energy -->
          <path d="M240 125 L400 125" stroke="var(--slate-500)" stroke-width="2" marker-end="url(#arrow-amber3)" />
          <text x="320" y="118" text-anchor="middle" fill="var(--slate-400)" font-size="9">multiply by time</text>

          <!-- Key insight: heating scales with I^2 -->
          <rect x="80" y="195" width="480" height="50" rx="8" fill="rgba(220,38,38,0.08)" stroke="#fca5a5" stroke-width="1.5" />
          <text x="320" y="215" text-anchor="middle" fill="#fca5a5" font-size="11" font-weight="600">Heating scales with I²: doubling current quadruples power dissipation</text>
          <text x="320" y="232" text-anchor="middle" fill="var(--slate-400)" font-size="10">P = I² × R: a 2 A current through 4 Ω gives 16 W; a 4 A current gives 64 W. Overloads overheat quickly.</text>

          <!-- Bottom: capacity vs dissipation -->
          <text x="160" y="270" text-anchor="middle" fill="var(--text)" font-size="11" font-weight="600">Power rating = capacity</text>
          <text x="160" y="285" text-anchor="middle" fill="var(--slate-400)" font-size="9">Maximum the part can dissipate safely</text>
          <text x="480" y="270" text-anchor="middle" fill="var(--text)" font-size="11" font-weight="600">Power dissipation = actual</text>
          <text x="480" y="285" text-anchor="middle" fill="var(--slate-400)" font-size="9">Set by the circuit: P = V × I</text>
        </svg>`;

case "ohms-law-analogy":
      return `
        <svg viewBox="0 0 640 220" role="img" aria-label="Analogy for voltage, current and resistance">
          <rect x="40" y="90" width="120" height="50" rx="6" fill="rgba(242,169,0,0.15)" stroke="var(--signal-amber)" />
          <text x="100" y="112" text-anchor="middle" fill="#b45309" font-size="13">Voltage</text>
          <text x="100" y="130" text-anchor="middle" fill="var(--slate-400)" font-size="11">push (potential)</text>
          <path d="M160 115 L260 115" stroke="var(--slate-500)" stroke-width="3" marker-end="url(#arrow)" />
          <rect x="260" y="70" width="120" height="90" rx="8" fill="rgba(0,166,199,0.12)" stroke="var(--cyan)" />
          <text x="320" y="102" text-anchor="middle" fill="#0369a1" font-size="13">Resistance</text>
          <text x="320" y="120" text-anchor="middle" fill="var(--slate-400)" font-size="11">opposition</text>
          <text x="320" y="148" text-anchor="middle" fill="var(--slate-400)" font-size="10">narrows/eases flow</text>
          <path d="M380 115 L480 115" stroke="var(--slate-500)" stroke-width="3" />
          <rect x="480" y="90" width="120" height="50" rx="6" fill="rgba(63,191,122,0.15)" stroke="#16a34a" />
          <text x="540" y="112" text-anchor="middle" fill="#15803d" font-size="13">Current</text>
          <text x="540" y="130" text-anchor="middle" fill="var(--slate-400)" font-size="11">resulting flow</text>
          <text x="320" y="190" text-anchor="middle" fill="var(--slate-400)" font-size="11">More push or less opposition → more flow. I = V / R, P = V × I.</text>
        </svg>`;
    case "ohms-law-circuit":
      return `
        <svg viewBox="0 0 640 300" role="img" aria-label="DC circuit: closed (left) and open (right)">
          <defs>
            <marker id="arrow-green" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
              <polygon points="0 0, 8 3, 0 6" fill="#16a34a" />
            </marker>
            <marker id="arrow-grey" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
              <polygon points="0 0, 8 3, 0 6" fill="#475569" />
            </marker>
          </defs>

          <!-- LEFT PANEL: Closed circuit -->
          <text x="160" y="24" text-anchor="middle" fill="var(--schematic-label, #e2e8f0)" font-size="13" font-weight="600">Closed circuit — current flows</text>

          <!-- Battery (left) -->
          <rect x="40" y="90" width="36" height="60" rx="4" fill="var(--surface-inset)" stroke="var(--signal-amber)" stroke-width="2" />
          <text x="58" y="112" text-anchor="middle" fill="var(--signal-amber)" font-size="11" font-weight="600">+</text>
          <text x="58" y="142" text-anchor="middle" fill="var(--signal-amber)" font-size="11" font-weight="600">−</text>
          <text x="58" y="80" text-anchor="middle" fill="var(--slate-400)" font-size="10">V = 12 V</text>

          <!-- Top wire with ammeter and resistor -->
          <line x1="76" y1="90" x2="76" y2="50" stroke="var(--schematic-wire, #93a3b8)" stroke-width="2" />
          <line x1="76" y1="50" x2="120" y2="50" stroke="var(--schematic-wire, #93a3b8)" stroke-width="2" />
          <!-- Ammeter -->
          <circle cx="140" cy="50" r="14" fill="var(--surface)" stroke="var(--cyan)" stroke-width="2" />
          <text x="140" y="54" text-anchor="middle" fill="var(--cyan)" font-size="11" font-weight="600">A</text>
          <line x1="154" y1="50" x2="200" y2="50" stroke="var(--schematic-wire, #93a3b8)" stroke-width="2" />
          <!-- Switch (closed) -->
          <circle cx="205" cy="50" r="3" fill="var(--schematic-wire, #93a3b8)" />
          <circle cx="225" cy="50" r="3" fill="var(--schematic-wire, #93a3b8)" />
          <line x1="205" y1="50" x2="225" y2="50" stroke="var(--schematic-wire, #93a3b8)" stroke-width="2" />
          <text x="215" y="40" text-anchor="middle" fill="var(--slate-400)" font-size="9">switch closed</text>
          <line x1="228" y1="50" x2="250" y2="50" stroke="var(--schematic-wire, #93a3b8)" stroke-width="2" />
          <!-- Resistor (lamp) -->
          <polyline points="250,50 270,40 290,60 310,40 330,60 350,40 370,60 390,50" fill="none" stroke="var(--cyan)" stroke-width="3" />
          <text x="320" y="78" text-anchor="middle" fill="var(--cyan)" font-size="11">R (lamp)</text>
          <line x1="390" y1="50" x2="390" y2="90" stroke="var(--schematic-wire, #93a3b8)" stroke-width="2" />

          <!-- Bottom wire with current arrow -->
          <line x1="390" y1="150" x2="76" y2="150" stroke="#16a34a" stroke-width="2" marker-end="url(#arrow-green)" />
          <text x="233" y="170" text-anchor="middle" fill="#15803d" font-size="10">I = V/R (conventional current)</text>

          <!-- Right wire -->
          <line x1="390" y1="90" x2="390" y2="150" stroke="var(--schematic-wire, #93a3b8)" stroke-width="2" />
          <!-- Left wire (bottom) -->
          <line x1="76" y1="150" x2="76" y2="130" stroke="var(--schematic-wire, #93a3b8)" stroke-width="2" />

          <!-- Conventional current label -->
          <text x="160" y="210" text-anchor="middle" fill="var(--slate-400)" font-size="10">Conventional current: positive charge flows</text>
          <text x="160" y="224" text-anchor="middle" fill="var(--slate-400)" font-size="10">from + to − (opposite to electron drift)</text>
          <text x="160" y="245" text-anchor="middle" fill="#15803d" font-size="11" font-weight="600">Ammeter in series: reads the loop current</text>

          <!-- RIGHT PANEL: Open circuit -->
          <text x="480" y="24" text-anchor="middle" fill="var(--schematic-label, #e2e8f0)" font-size="13" font-weight="600">Open circuit — no current</text>

          <!-- Battery (left) -->
          <rect x="360" y="90" width="36" height="60" rx="4" fill="var(--surface-inset)" stroke="var(--signal-amber)" stroke-width="2" />
          <text x="378" y="112" text-anchor="middle" fill="var(--signal-amber)" font-size="11" font-weight="600">+</text>
          <text x="378" y="142" text-anchor="middle" fill="var(--signal-amber)" font-size="11" font-weight="600">−</text>
          <text x="378" y="80" text-anchor="middle" fill="var(--slate-400)" font-size="10">V = 12 V</text>

          <!-- Top wire with ammeter and resistor -->
          <line x1="396" y1="90" x2="396" y2="50" stroke="var(--schematic-wire, #93a3b8)" stroke-width="2" />
          <line x1="396" y1="50" x2="440" y2="50" stroke="var(--schematic-wire, #93a3b8)" stroke-width="2" />
          <!-- Ammeter -->
          <circle cx="460" cy="50" r="14" fill="var(--surface)" stroke="var(--cyan)" stroke-width="2" />
          <text x="460" y="54" text-anchor="middle" fill="var(--cyan)" font-size="11" font-weight="600">A</text>
          <line x1="474" y1="50" x2="500" y2="50" stroke="var(--schematic-wire, #93a3b8)" stroke-width="2" />
          <!-- Switch (open) -->
          <circle cx="505" cy="50" r="3" fill="var(--schematic-wire, #93a3b8)" />
          <circle cx="525" cy="50" r="3" fill="var(--schematic-wire, #93a3b8)" />
          <line x1="505" y1="50" x2="520" y2="35" stroke="var(--schematic-wire, #93a3b8)" stroke-width="2" />
          <text x="515" y="28" text-anchor="middle" fill="#b91c1c" font-size="9">switch open</text>
          <line x1="528" y1="50" x2="550" y2="50" stroke="var(--schematic-wire, #93a3b8)" stroke-width="2" />
          <!-- Resistor (lamp) -->
          <polyline points="550,50 570,40 590,60 610,40 630,60 630,50" fill="none" stroke="var(--slate-500)" stroke-width="2" stroke-dasharray="4,3" />
          <text x="590" y="78" text-anchor="middle" fill="var(--slate-400)" font-size="11">R (lamp)</text>
          <line x1="630" y1="50" x2="630" y2="90" stroke="var(--schematic-wire, #93a3b8)" stroke-width="2" />

          <!-- Bottom wire (no current) -->
          <line x1="630" y1="150" x2="396" y2="150" stroke="var(--slate-500)" stroke-width="2" stroke-dasharray="4,3" />
          <text x="513" y="170" text-anchor="middle" fill="#475569" font-size="10">I = 0 A (no complete path)</text>

          <!-- Right wire -->
          <line x1="630" y1="90" x2="630" y2="150" stroke="var(--schematic-wire, #93a3b8)" stroke-width="2" />
          <!-- Left wire (bottom) -->
          <line x1="396" y1="150" x2="396" y2="130" stroke="var(--schematic-wire, #93a3b8)" stroke-width="2" />

          <text x="480" y="210" text-anchor="middle" fill="var(--slate-400)" font-size="10">Open path: no charge can flow.</text>
          <text x="480" y="224" text-anchor="middle" fill="var(--slate-400)" font-size="10">Voltage still exists across the source.</text>
          <text x="480" y="245" text-anchor="middle" fill="#b91c1c" font-size="11" font-weight="600">Ammeter reads 0 A; lamp is dark</text>

          <!-- Divider -->
          <line x1="320" y1="30" x2="320" y2="260" stroke="var(--border)" stroke-width="1" stroke-dasharray="4,4" />
        </svg>`;
    case "irradiance-profile":
      return `
        <svg viewBox="0 0 640 240" role="img" aria-label="Daily irradiance profile showing the area under the curve equals daily irradiation">
          <path d="M 60 200 C 150 190, 200 60, 320 50 C 440 60, 490 190, 580 200 L 580 200 L 60 200 Z" fill="rgba(0,166,199,0.12)" stroke="none" />
          <path d="M 60 200 C 150 190, 200 60, 320 50 C 440 60, 490 190, 580 200" fill="none" stroke="var(--cyan)" stroke-width="2" />
          <line x1="60" y1="200" x2="580" y2="200" stroke="var(--schematic-wire, #93a3b8)" stroke-width="2" />
          <line x1="60" y1="50" x2="60" y2="200" stroke="var(--schematic-wire, #93a3b8)" stroke-width="2" />
          <text x="320" y="226" text-anchor="middle" fill="var(--slate-400)" font-size="11">time of day</text>
          <text x="34" y="130" fill="var(--slate-400)" font-size="11">G (W/m²)</text>
          <text x="330" y="92" fill="#172331" font-size="12">area under the curve = irradiation (Wh/m²)</text>
          <text x="320" y="24" text-anchor="middle" fill="var(--slate-400)" font-size="11">A measured profile integrates to daily energy; a single peak value does not.</text>
        </svg>`;
    case "nodal-circuit":
      return `
        <svg viewBox="0 0 640 320" role="img" aria-label="Nodal analysis: two-source network with node X and KCL">
          <defs>
            <marker id="arrow-cyan" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="var(--cyan)" /></marker>
          </defs>
          <text x="320" y="22" text-anchor="middle" fill="var(--text)" font-size="13" font-weight="600">Nodal analysis — two-source network</text>
          <text x="320" y="40" text-anchor="middle" fill="var(--slate-400)" font-size="10">Reference node (ground) = 0 V; unknown node voltage V_X</text>
          <!-- wires -->
          <line x1="120" y1="90" x2="120" y2="250" stroke="var(--graphite-700)" stroke-width="2"/>
          <line x1="120" y1="90" x2="260" y2="90" stroke="var(--graphite-700)" stroke-width="2"/>
          <line x1="260" y1="90" x2="260" y2="160" stroke="var(--graphite-700)" stroke-width="2"/>
          <line x1="260" y1="160" x2="260" y2="250" stroke="var(--graphite-700)" stroke-width="2"/>
          <line x1="260" y1="90" x2="400" y2="90" stroke="var(--graphite-700)" stroke-width="2"/>
          <line x1="400" y1="90" x2="400" y2="250" stroke="var(--graphite-700)" stroke-width="2"/>
          <line x1="260" y1="250" x2="120" y2="250" stroke="var(--graphite-700)" stroke-width="2"/>
          <line x1="400" y1="250" x2="260" y2="250" stroke="var(--graphite-700)" stroke-width="2"/>
          <!-- sources -->
          <rect x="100" y="150" width="40" height="60" rx="4" fill="var(--surface-inset)" stroke="var(--signal-amber)" stroke-width="2"/>
          <text x="120" y="172" text-anchor="middle" fill="var(--signal-amber)" font-size="11" font-weight="600">+</text>
          <text x="120" y="202" text-anchor="middle" fill="var(--signal-amber)" font-size="11" font-weight="600">−</text>
          <text x="120" y="140" text-anchor="middle" fill="var(--slate-400)" font-size="10">V1 = 12 V</text>
          <!-- R1 -->
          <polyline points="120,90 150,80 180,100 210,80 240,100 260,90" fill="none" stroke="var(--cyan)" stroke-width="2.5"/>
          <text x="190" y="72" text-anchor="middle" fill="var(--cyan)" font-size="10">R1 = 3 Ω</text>
          <!-- R2 -->
          <polyline points="260,160 250,180 270,200 250,220 270,240 260,250" fill="none" stroke="var(--cyan)" stroke-width="2.5"/>
          <text x="282" y="205" fill="var(--cyan)" font-size="10">R2 = 6 Ω</text>
          <!-- R3 -->
          <polyline points="260,90 290,80 320,100 350,80 380,100 400,90" fill="none" stroke="var(--cyan)" stroke-width="2.5"/>
          <text x="330" y="72" text-anchor="middle" fill="var(--cyan)" font-size="10">R3 = 3 Ω</text>
          <!-- source V2 on right -->
          <rect x="380" y="150" width="40" height="60" rx="4" fill="var(--surface-inset)" stroke="var(--signal-amber)" stroke-width="2"/>
          <text x="400" y="172" text-anchor="middle" fill="var(--signal-amber)" font-size="11" font-weight="600">+</text>
          <text x="400" y="202" text-anchor="middle" fill="var(--signal-amber)" font-size="11" font-weight="600">−</text>
          <text x="400" y="140" text-anchor="middle" fill="var(--slate-400)" font-size="10">V2 = 6 V</text>
          <!-- node X -->
          <circle cx="260" cy="90" r="5" fill="var(--cyan)"/>
          <text x="272" y="86" fill="var(--cyan)" font-size="11" font-weight="600">X  V_X = 7.2 V</text>
          <!-- ground -->
          <line x1="120" y1="250" x2="120" y2="262" stroke="var(--graphite-700)" stroke-width="2"/>
          <line x1="110" y1="262" x2="130" y2="262" stroke="var(--graphite-700)" stroke-width="2"/>
          <line x1="113" y1="266" x2="127" y2="266" stroke="var(--graphite-700)" stroke-width="1.5"/>
          <line x1="116" y1="270" x2="124" y2="270" stroke="var(--graphite-700)" stroke-width="1"/>
          <text x="120" y="286" text-anchor="middle" fill="var(--slate-400)" font-size="10">0 V reference</text>
          <!-- KCL annotation -->
          <text x="320" y="302" text-anchor="middle" fill="var(--slate-400)" font-size="10">KCL at X: (V_X−12)/3 + V_X/6 + (V_X−6)/3 = 0  →  V_X = 7.2 V</text>
        </svg>`;
    case "mesh-circuit":
      return `
        <svg viewBox="0 0 640 320" role="img" aria-label="Mesh analysis: two meshes with shared resistor R2">
          <text x="320" y="22" text-anchor="middle" fill="var(--text)" font-size="13" font-weight="600">Mesh analysis — two independent meshes</text>
          <text x="320" y="40" text-anchor="middle" fill="var(--slate-400)" font-size="10">i1 clockwise in left mesh; i2 clockwise in right mesh; shared branch R2 carries i1 − i2</text>
          <!-- same network geometry -->
          <line x1="120" y1="90" x2="120" y2="250" stroke="var(--graphite-700)" stroke-width="2"/>
          <line x1="120" y1="90" x2="260" y2="90" stroke="var(--graphite-700)" stroke-width="2"/>
          <line x1="260" y1="90" x2="260" y2="160" stroke="var(--graphite-700)" stroke-width="2"/>
          <line x1="260" y1="160" x2="260" y2="250" stroke="var(--graphite-700)" stroke-width="2"/>
          <line x1="260" y1="90" x2="400" y2="90" stroke="var(--graphite-700)" stroke-width="2"/>
          <line x1="400" y1="90" x2="400" y2="250" stroke="var(--graphite-700)" stroke-width="2"/>
          <line x1="260" y1="250" x2="120" y2="250" stroke="var(--graphite-700)" stroke-width="2"/>
          <line x1="400" y1="250" x2="260" y2="250" stroke="var(--graphite-700)" stroke-width="2"/>
          <!-- source V1 -->
          <rect x="100" y="150" width="40" height="60" rx="4" fill="var(--surface-inset)" stroke="var(--signal-amber)" stroke-width="2"/>
          <text x="120" y="172" text-anchor="middle" fill="var(--signal-amber)" font-size="11" font-weight="600">+</text>
          <text x="120" y="202" text-anchor="middle" fill="var(--signal-amber)" font-size="11" font-weight="600">−</text>
          <text x="120" y="140" text-anchor="middle" fill="var(--slate-400)" font-size="10">V1 = 12 V</text>
          <!-- R1 -->
          <polyline points="120,90 150,80 180,100 210,80 240,100 260,90" fill="none" stroke="var(--cyan)" stroke-width="2.5"/>
          <text x="190" y="72" text-anchor="middle" fill="var(--cyan)" font-size="10">R1 = 3 Ω</text>
          <!-- R2 shared -->
          <polyline points="260,160 250,180 270,200 250,220 270,240 260,250" fill="none" stroke="var(--signal-amber)" stroke-width="2.5"/>
          <text x="282" y="205" fill="var(--signal-amber)" font-size="10">R2 = 6 Ω</text>
          <!-- R3 -->
          <polyline points="260,90 290,80 320,100 350,80 380,100 400,90" fill="none" stroke="var(--cyan)" stroke-width="2.5"/>
          <text x="330" y="72" text-anchor="middle" fill="var(--cyan)" font-size="10">R3 = 3 Ω</text>
          <!-- source V2 -->
          <rect x="380" y="150" width="40" height="60" rx="4" fill="var(--surface-inset)" stroke="var(--signal-amber)" stroke-width="2"/>
          <text x="400" y="172" text-anchor="middle" fill="var(--signal-amber)" font-size="11" font-weight="600">+</text>
          <text x="400" y="202" text-anchor="middle" fill="var(--signal-amber)" font-size="11" font-weight="600">−</text>
          <text x="400" y="140" text-anchor="middle" fill="var(--slate-400)" font-size="10">V2 = 6 V</text>
          <!-- mesh loop arrows -->
          <path d="M 180 120 A 40 40 0 1 1 220 160" fill="none" stroke="#3fbf7a" stroke-width="2" marker-end="url(#arrow-cyan)"/>
          <text x="175" y="170" fill="#3fbf7a" font-size="11" font-weight="600">i1 = 1.6 A</text>
          <path d="M 340 120 A 40 40 0 1 0 300 160" fill="none" stroke="#3fbf7a" stroke-width="2" marker-end="url(#arrow-cyan)"/>
          <text x="345" y="170" fill="#3fbf7a" font-size="11" font-weight="600">i2 = 0.4 A</text>
          <!-- ground -->
          <line x1="120" y1="250" x2="120" y2="262" stroke="var(--graphite-700)" stroke-width="2"/>
          <line x1="110" y1="262" x2="130" y2="262" stroke="var(--graphite-700)" stroke-width="2"/>
          <text x="120" y="286" text-anchor="middle" fill="var(--slate-400)" font-size="10">ground</text>
          <text x="320" y="302" text-anchor="middle" fill="var(--slate-400)" font-size="10">I_R2 = i1 − i2 = 1.2 A  (matches nodal result)</text>
        </svg>`;
    case "thevenin-circuit":
      return `
        <svg viewBox="0 0 640 300" role="img" aria-label="Thevenin equivalent of a divider network">
          <text x="320" y="22" text-anchor="middle" fill="var(--text)" font-size="13" font-weight="600">Thevenin's theorem — original network and equivalent</text>
          <!-- Original divider (left) -->
          <text x="160" y="46" text-anchor="middle" fill="var(--slate-400)" font-size="11">Original network</text>
          <rect x="60" y="70" width="40" height="60" rx="4" fill="var(--surface-inset)" stroke="var(--signal-amber)" stroke-width="2"/>
          <text x="80" y="92" text-anchor="middle" fill="var(--signal-amber)" font-size="10" font-weight="600">+</text>
          <text x="80" y="122" text-anchor="middle" fill="var(--signal-amber)" font-size="10" font-weight="600">−</text>
          <text x="80" y="60" text-anchor="middle" fill="var(--slate-400)" font-size="10">12 V</text>
          <line x1="80" y1="70" x2="80" y2="50" stroke="var(--graphite-700)" stroke-width="2"/>
          <line x1="80" y1="50" x2="220" y2="50" stroke="var(--graphite-700)" stroke-width="2"/>
          <line x1="80" y1="130" x2="80" y2="230" stroke="var(--graphite-700)" stroke-width="2"/>
          <line x1="80" y1="230" x2="220" y2="230" stroke="var(--graphite-700)" stroke-width="2"/>
          <polyline points="220,50 220,90 210,110 230,130 210,150 230,170 220,190 220,230" fill="none" stroke="var(--cyan)" stroke-width="2.5"/>
          <text x="245" y="120" fill="var(--cyan)" font-size="10">R1 = 2 Ω</text>
          <polyline points="220,190 210,200 230,210 220,220" fill="none" stroke="var(--cyan)" stroke-width="2.5"/>
          <text x="245" y="205" fill="var(--cyan)" font-size="10">R2 = 4 Ω</text>
          <circle cx="220" cy="190" r="4" fill="var(--signal-amber)"/>
          <text x="232" y="186" fill="var(--signal-amber)" font-size="10">a</text>
          <circle cx="220" cy="230" r="4" fill="var(--signal-amber)"/>
          <text x="232" y="234" fill="var(--signal-amber)" font-size="10">b</text>
          <text x="160" y="260" text-anchor="middle" fill="var(--slate-400)" font-size="10">terminals a–b across R2</text>
          <!-- Arrow -->
          <path d="M 270 150 L 310 150" stroke="var(--slate-500)" stroke-width="2" marker-end="url(#arrow-cyan)"/>
          <text x="290" y="140" text-anchor="middle" fill="var(--slate-400)" font-size="10">equiv.</text>
          <!-- Equivalent (right) -->
          <text x="480" y="46" text-anchor="middle" fill="var(--slate-400)" font-size="11">Thevenin equivalent</text>
          <rect x="400" y="70" width="40" height="60" rx="4" fill="var(--surface-inset)" stroke="var(--signal-amber)" stroke-width="2"/>
          <text x="420" y="92" text-anchor="middle" fill="var(--signal-amber)" font-size="10" font-weight="600">+</text>
          <text x="420" y="122" text-anchor="middle" fill="var(--signal-amber)" font-size="10" font-weight="600">−</text>
          <text x="420" y="60" text-anchor="middle" fill="var(--slate-400)" font-size="10">V_TH = 8 V</text>
          <line x1="420" y1="70" x2="420" y2="50" stroke="var(--graphite-700)" stroke-width="2"/>
          <line x1="420" y1="50" x2="540" y2="50" stroke="var(--graphite-700)" stroke-width="2"/>
          <polyline points="540,50 540,110 530,120 550,130 530,140 550,150 540,160 540,190" fill="none" stroke="var(--cyan)" stroke-width="2.5"/>
          <text x="565" y="125" fill="var(--cyan)" font-size="10">R_TH = 1.33 Ω</text>
          <line x1="540" y1="190" x2="420" y2="190" stroke="var(--graphite-700)" stroke-width="2"/>
          <line x1="420" y1="190" x2="420" y2="130" stroke="var(--graphite-700)" stroke-width="2"/>
          <circle cx="540" cy="190" r="4" fill="var(--signal-amber)"/>
          <text x="552" y="194" fill="var(--signal-amber)" font-size="10">b</text>
          <circle cx="540" cy="50" r="4" fill="var(--signal-amber)"/>
          <text x="552" y="46" fill="var(--signal-amber)" font-size="10">a</text>
          <text x="480" y="260" text-anchor="middle" fill="var(--slate-400)" font-size="10">V_TH in series with R_TH; load current = V_TH/(R_TH+R_L)</text>
        </svg>`;
    case "equivalent-circuit":
      return `
        <svg viewBox="0 0 640 220" role="img" aria-label="Equivalent circuit with load">
          <text x="320" y="22" text-anchor="middle" fill="var(--text)" font-size="13" font-weight="600">Equivalent circuit with a load</text>
          <rect x="80" y="70" width="40" height="60" rx="4" fill="var(--surface-inset)" stroke="var(--signal-amber)" stroke-width="2"/>
          <text x="100" y="92" text-anchor="middle" fill="var(--signal-amber)" font-size="10" font-weight="600">+</text>
          <text x="100" y="122" text-anchor="middle" fill="var(--signal-amber)" font-size="10" font-weight="600">−</text>
          <text x="100" y="60" text-anchor="middle" fill="var(--slate-400)" font-size="10">V_TH</text>
          <line x1="100" y1="70" x2="100" y2="50" stroke="var(--graphite-700)" stroke-width="2"/>
          <line x1="100" y1="50" x2="220" y2="50" stroke="var(--graphite-700)" stroke-width="2"/>
          <polyline points="220,50 220,90 210,100 230,110 210,120 230,130 220,140 220,160" fill="none" stroke="var(--cyan)" stroke-width="2.5"/>
          <text x="245" y="100" fill="var(--cyan)" font-size="10">R_TH</text>
          <line x1="220" y1="160" x2="360" y2="160" stroke="var(--graphite-700)" stroke-width="2"/>
          <line x1="220" y1="50" x2="360" y2="50" stroke="var(--graphite-700)" stroke-width="2"/>
          <polyline points="360,50 360,90 350,100 370,110 350,120 370,130 360,140 360,160" fill="none" stroke="var(--signal-amber)" stroke-width="2.5"/>
          <text x="385" y="100" fill="var(--signal-amber)" font-size="10">R_L</text>
          <line x1="360" y1="160" x2="100" y2="160" stroke="var(--graphite-700)" stroke-width="2"/>
          <line x1="100" y1="160" x2="100" y2="130" stroke="var(--graphite-700)" stroke-width="2"/>
          <text x="320" y="195" text-anchor="middle" fill="var(--slate-400)" font-size="10">I_L = V_TH / (R_TH + R_L)</text>
        </svg>`;
    case "phasor-diagram":
      return `
        <svg viewBox="0 0 320 300" role="img" aria-label="Phasor diagram">
          <line x1="40" y1="260" x2="280" y2="260" stroke="var(--graphite-700)" stroke-width="2"/>
          <line x1="40" y1="40" x2="40" y2="260" stroke="var(--graphite-700)" stroke-width="2"/>
          <line x1="40" y1="260" x2="230" y2="120" stroke="var(--cyan)" stroke-width="3"/>
          <circle cx="230" cy="120" r="4" fill="var(--cyan)"/>
          <text x="238" y="116" fill="var(--cyan)" font-size="11">V</text>
          <line x1="40" y1="260" x2="150" y2="180" stroke="var(--signal-amber)" stroke-width="3"/>
          <circle cx="150" cy="180" r="4" fill="var(--signal-amber)"/>
          <text x="158" y="176" fill="var(--signal-amber)" font-size="11">I</text>
          <text x="160" y="285" text-anchor="middle" fill="var(--slate-400)" font-size="10">Phasor representation (magnitude and phase)</text>
        </svg>`;
    case "waveform":
      return `
        <svg viewBox="0 0 640 220" role="img" aria-label="Waveform">
          <line x1="40" y1="110" x2="600" y2="110" stroke="var(--graphite-700)" stroke-width="2"/>
          <path d="M 40 110 Q 100 30, 160 110 T 280 110 T 400 110 T 520 110 T 600 110" fill="none" stroke="var(--cyan)" stroke-width="3"/>
          <text x="320" y="195" text-anchor="middle" fill="var(--slate-400)" font-size="10">Sinusoidal waveform: amplitude, period and phase</text>
        </svg>`;
    case "timing-diagram":
      return `
        <svg viewBox="0 0 640 200" role="img" aria-label="Timing diagram">
          <text x="40" y="40" fill="var(--text)" font-size="11" font-weight="600">CLK</text>
          <path d="M 80 30 L 80 50 L 160 50 L 160 30 L 240 30 L 240 50 L 320 50 L 320 30" fill="none" stroke="var(--cyan)" stroke-width="2"/>
          <text x="40" y="90" fill="var(--text)" font-size="11" font-weight="600">DATA</text>
          <path d="M 80 80 L 200 80 L 200 100 L 320 100" fill="none" stroke="var(--signal-amber)" stroke-width="2"/>
          <text x="320" y="160" text-anchor="middle" fill="var(--slate-400)" font-size="10">Timing relationship between clock and data</text>
        </svg>`;
    case "block-diagram":
      return `
        <svg viewBox="0 0 640 200" role="img" aria-label="Block diagram">
          <rect x="60" y="70" width="120" height="60" rx="6" fill="var(--surface-inset)" stroke="var(--cyan)" stroke-width="2"/>
          <text x="120" y="105" text-anchor="middle" fill="var(--cyan)" font-size="11">Input</text>
          <line x1="180" y1="100" x2="260" y2="100" stroke="var(--graphite-700)" stroke-width="2"/>
          <rect x="260" y="70" width="120" height="60" rx="6" fill="var(--surface-inset)" stroke="var(--signal-amber)" stroke-width="2"/>
          <text x="320" y="105" text-anchor="middle" fill="var(--signal-amber)" font-size="11">Process</text>
          <line x1="380" y1="100" x2="460" y2="100" stroke="var(--graphite-700)" stroke-width="2"/>
          <rect x="460" y="70" width="120" height="60" rx="6" fill="var(--surface-inset)" stroke="#3fbf7a" stroke-width="2"/>
          <text x="520" y="105" text-anchor="middle" fill="#9fe3b8" font-size="11">Output</text>
          <text x="320" y="170" text-anchor="middle" fill="var(--slate-400)" font-size="10">Block-level system view</text>
        </svg>`;
    case "system-architecture":
      return `
        <svg viewBox="0 0 640 240" role="img" aria-label="System architecture">
          <rect x="40" y="40" width="560" height="40" rx="6" fill="var(--surface-inset)" stroke="var(--cyan)" stroke-width="2"/>
          <text x="320" y="65" text-anchor="middle" fill="var(--cyan)" font-size="11">Presentation layer</text>
          <rect x="40" y="100" width="560" height="40" rx="6" fill="var(--surface-inset)" stroke="var(--signal-amber)" stroke-width="2"/>
          <text x="320" y="125" text-anchor="middle" fill="var(--signal-amber)" font-size="11">Application / engine layer</text>
          <rect x="40" y="160" width="560" height="40" rx="6" fill="var(--surface-inset)" stroke="#3fbf7a" stroke-width="2"/>
          <text x="320" y="185" text-anchor="middle" fill="#9fe3b8" font-size="11">Data / storage layer</text>
          <text x="320" y="225" text-anchor="middle" fill="var(--slate-400)" font-size="10">Layered system architecture</text>
        </svg>`;
    case "electrical-network":
      return `
        <svg viewBox="0 0 640 260" role="img" aria-label="Generic electrical network">
          <rect x="40" y="40" width="560" height="180" rx="8" fill="none" stroke="var(--graphite-700)" stroke-width="2" stroke-dasharray="6 4"/>
          <text x="320" y="130" text-anchor="middle" fill="var(--slate-400)" font-size="12">Electrical network (see annotations)</text>
          <text x="320" y="245" text-anchor="middle" fill="var(--slate-400)" font-size="10">Components, nodes and branches as labelled</text>
        </svg>`;
    default:
      return `<svg viewBox="0 0 640 200" role="img" aria-label="Diagram"><text x="320" y="100" text-anchor="middle" fill="var(--slate-400)" font-size="12">Diagram</text></svg>`;
  }
}

// ---------------------------------------------------------------------------
// Block renderers
// ---------------------------------------------------------------------------

function renderDiagram(block: DiagramBlock): string {
  const stateLabel = block.state ? `<span class="lesson-figure-state">${escapeText(block.state)}</span>` : "";
  const annotations = block.annotations && block.annotations.length
    ? `<ul class="lesson-figure-annotations">${block.annotations.map((a) => `<li>${escapeText(a)}</li>`).join("")}</ul>`
    : "";
  const interactive = block.interactive ? `<span class="lesson-figure-interactive">Interactive</span>` : "";
  return `<figure class="lesson-figure" data-diagram-state="${escapeText(block.state ?? "")}">
    <div class="lesson-figure-canvas">${diagramSvg(block)}${stateLabel}${interactive}</div>
    <figcaption><strong>${escapeText(block.caption)}</strong>${block.description ? `<span>${escapeText(block.description)}</span>` : ""}</figcaption>
    ${annotations}
  </figure>`;
}

function renderExplanation(block: Extract<ContentBlock, { type: "explanation" }>): string {
  return `<section class="lesson-section" data-block="${block.id}">
    ${block.heading ? `<h2>${escapeText(block.heading)}</h2>` : ""}
    ${block.paragraphs.map((p) => `<p>${richText(p)}</p>`).join("")}
    ${block.keyPoints.length ? `<ul class="key-points">${block.keyPoints.map((k) => `<li>${richText(k)}</li>`).join("")}</ul>` : ""}
    ${block.note ? `<p class="lesson-note">${richText(block.note)}</p>` : ""}
  </section>`;
}

function renderTerminology(block: Extract<ContentBlock, { type: "terminology" }>): string {
  return `<section class="lesson-section" data-block="${block.id}">
    ${block.heading ? `<h2>${escapeText(block.heading)}</h2>` : ""}
    <div class="table-wrap"><table class="table">
      <thead><tr><th>Term</th><th>Symbol</th><th>Unit</th><th>Meaning</th></tr></thead>
      <tbody>${block.terms
        .map((t) => `<tr><td data-label="Term"><strong>${richText(t.term)}</strong></td><td data-label="Symbol" class="mono">${t.symbol ? typesetInline(asciiToLatex(t.symbol)) : "—"}</td><td data-label="Unit" class="mono">${escapeText(t.unit ?? "—")}</td><td data-label="Meaning">${richText(t.meaning)}</td></tr>`)
        .join("")}</tbody>
    </table></div>
  </section>`;
}

function renderEquation(block: Extract<ContentBlock, { type: "equation" }>): string {
  // The relationship is the single source of truth; `latex` is a typesetting
  // override. Without an override the ASCII expression is converted to LaTeX.
  const latex = block.latex ?? asciiToLatex(block.expression);
  const variables = block.variables;
  const related = block.related ?? [];

  // "Where:" list — authored variable definitions, or a legacy fallback from
  // the comma-separated symbol/unit fields when no structured list exists.
  let where = "";
  if (variables && variables.length) {
    where = `<div class="equation-variables">
      <p class="equation-variables-title">Where:</p>
      <dl class="equation-vars">${variables
        .map(
          (v) => `<div><dt><span class="math-inline">${typesetInline(v.symbol)}</span></dt><dd>${richText(v.name)}${v.unit ? ` <span class="equation-var-unit">(${escapeText(v.unit)})</span>` : ""}</dd></div>`,
        )
        .join("")}</dl>
    </div>`;
  } else {
    const symbols = block.symbol.split(",").map((s) => s.trim()).filter(Boolean);
    const units = (block.unit ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    if (symbols.length) {
      where = `<p class="equation-symbols small muted">Symbols: ${symbols.map((s) => `<span class="math-inline">${typesetInline(asciiToLatex(s))}</span>`).join(", ")}${units.length ? ` &nbsp;·&nbsp; Units: ${units.map((u) => escapeText(u)).join(", ")}` : ""}</p>`;
    }
  }

  const relatedHtml = related.length
    ? `<div class="equation-related">${related
        .map(
          (r, i) =>
            `<div class="equation-related-item"><span class="equation-related-label">${i === 0 ? "Equivalently:" : "and:"}</span><span class="math-display-inline">${typesetDisplay(r)}</span></div>`,
        )
        .join("")}</div>`
    : "";

  return `<section class="lesson-section" data-block="${block.id}">
    ${block.heading ? `<h2>${escapeText(block.heading)}</h2>` : ""}
    ${block.description ? `<p class="equation-description">${richText(block.description)}</p>` : ""}
    <div class="equation" data-kind="${block.kind}">
      <div class="equation-display">${typesetDisplay(latex)}</div>
      ${where}
      ${relatedHtml}
    </div>
    ${block.steps && block.steps.length ? `<details class="derivation"><summary class="small"><strong>Derivation (step by step)</strong></summary><ol class="small">${block.steps.map((s) => `<li>${richText(s)}</li>`).join("")}</ol></details>` : ""}
    ${block.assumptions.length ? `<div class="assumption-box"><p class="small"><strong>Assumptions</strong></p><ul class="small">${block.assumptions.map((a) => `<li>${richText(a)}</li>`).join("")}</ul></div>` : ""}
  </section>`;
}

function renderWorkedExample(block: Extract<ContentBlock, { type: "workedExample" }>): string {
  return `<section class="lesson-section" data-block="${block.id}">
    ${block.heading ? `<h2>${escapeText(block.heading)}</h2>` : ""}
    <div class="worked-example">
      <div class="we-given">
        <p class="small"><strong>Given</strong></p>
        <ul class="small">${block.given.map((g) => `<li><span class="mono">${richText(g.value)}</span> — ${richText(g.label)}</li>`).join("")}</ul>
        <p class="small"><strong>Find</strong></p>
        <p class="small">${richText(block.unknown)}</p>
      </div>
      <div class="we-method">
        <p class="small"><strong>Method</strong></p>
        <ol class="small">${block.method.map((m) => `<li>${richText(m)}</li>`).join("")}</ol>
        ${block.result ? `<p class="we-result"><strong>Result:</strong> ${richText(block.result)}</p>` : ""}
        ${block.unitCheck ? `<p class="small"><strong>Unit check:</strong> ${richText(block.unitCheck)}</p>` : ""}
      </div>
    </div>
    ${block.assumptions.length ? `<div class="assumption-box"><p class="small"><strong>Assumptions</strong></p><ul class="small">${block.assumptions.map((a) => `<li>${richText(a)}</li>`).join("")}</ul></div>` : ""}
    ${block.limitations.length ? `<div class="limitation-box"><p class="small"><strong>Limitations of this method</strong></p><ul class="small">${block.limitations.map((a) => `<li>${richText(a)}</li>`).join("")}</ul></div>` : ""}
    ${block.stages ? `<p class="small muted">Instructional stage: ${escapeText(block.stages)}</p>` : ""}
    ${block.selfExplanationPrompt ? `<div class="self-explain"><p class="small"><strong>Explain to yourself:</strong> ${richText(block.selfExplanationPrompt)}</p></div>` : ""}
  </section>`;
}

function renderTable(block: Extract<ContentBlock, { type: "table" }>): string {
  return `<section class="lesson-section" data-block="${block.id}">
    ${block.heading ? `<h2>${escapeText(block.heading)}</h2>` : ""}
    <div class="table-wrap"><table class="table">
      ${block.caption ? `<caption>${escapeText(block.caption)}</caption>` : ""}
      <thead><tr>${block.columns.map((c) => `<th>${escapeText(c)}</th>`).join("")}</tr></thead>
      <tbody>${block.rows.map((r) => `<tr>${r.map((c, i) => `<td data-label="${escapeText(block.columns[i] ?? `Column ${i + 1}`)}">${escapeText(c)}</td>`).join("")}</tr>`).join("")}</tbody>
    </table></div>
    ${block.illustrative ? `<p class="lesson-note"><strong>Illustrative data</strong> — magnitudes for teaching, not measured values for any site.</p>` : ""}
    ${block.source ? `<p class="small muted">${escapeText(block.source)}</p>` : ""}
  </section>`;
}

function renderDatasheet(block: Extract<ContentBlock, { type: "datasheet" }>): string {
  return `<section class="lesson-section" data-block="${block.id}">
    ${block.heading ? `<h2>${escapeText(block.heading)}</h2>` : ""}
    <div class="datasheet">
      <p class="datasheet-caption">${escapeText(block.caption)}</p>
      <dl class="dl">
        ${block.rows.map((r) => `<div><dt>${escapeText(r.label)}</dt><dd class="mono">${escapeText(r.value)}${r.note ? ` <span class="muted">${escapeText(r.note)}</span>` : ""}</dd></div>`).join("")}
      </dl>
      ${block.illustrative ? `<p class="lesson-note"><strong>Illustrative extract</strong> — not a manufacturer datasheet.</p>` : ""}
      ${block.source ? `<p class="small muted">${escapeText(block.source)}</p>` : ""}
      ${block.note ? `<p class="small muted">${escapeText(block.note)}</p>` : ""}
    </div>
  </section>`;
}

function renderExperiment(block: ExperimentBlock): string {
  return `<section class="lesson-section" data-block="${block.id}">
    ${block.heading ? `<h2>${escapeText(block.heading)}</h2>` : ""}
    <div class="experiment" data-experiment="${block.id}" data-kind="${block.kind}">
      <p>${escapeText(block.prompt)}</p>
      <ol class="small">${block.instructions.map((i) => `<li>${escapeText(i)}</li>`).join("")}</ol>
      <div class="experiment-controls">
        <label class="field"><span class="label">Irradiance <span class="mono" data-exp="irr">1000 W/m²</span></span>
          <input class="pv-range" type="range" data-exp-input="irradiance" min="50" max="1200" step="10" value="1000" /></label>
        <label class="field"><span class="label">Cell temperature <span class="mono" data-exp="temp">25 °C</span></span>
          <input class="pv-range" type="range" data-exp-input="temperature" min="-10" max="85" step="1" value="25" /></label>
      </div>
      <div class="experiment-readouts">
        <div class="exp-readout"><span class="small muted">Voc</span><strong class="mono" data-exp-out="voc">—</strong></div>
        <div class="exp-readout"><span class="small muted">Isc</span><strong class="mono" data-exp-out="isc">—</strong></div>
        <div class="exp-readout"><span class="small muted">Pmax</span><strong class="mono" data-exp-out="pmp">—</strong></div>
        <div class="exp-readout"><span class="small muted">P / P(STC)</span><strong class="mono" data-exp-out="ratio">—</strong></div>
      </div>
      <p class="small"><strong>Explain what you observe:</strong></p>
      <ul class="small observation-prompts">${block.observationPrompts.map((o) => `<li>${escapeText(o)}</li>`).join("")}</ul>
      <textarea class="textarea" data-exp-notes="${block.id}" rows="3" placeholder="Record your observations: what changed, what proportion, and what explains it."></textarea>
      <div class="row"><button class="action" data-exp-save="${block.id}" type="button">Record observation</button>
      ${block.labId ? `<a class="action secondary" href="${labHref(block.labId)}">Open the virtual laboratory</a>` : ""}</div>
      <div class="kc-result" data-exp-result="${block.id}"></div>
    </div>
  </section>`;
}

function renderSimulation(block: SimulationBlock): string {
  const controls = block.parameters
    .map(
      (p) => `<label class="field"><span class="label">${escapeText(p.label)} <span class="mono" data-sim-label="${escapeText(p.key)}">${p.initial} ${escapeText(p.unit)}</span></span>
          <input class="pv-range" type="range" data-sim-input="${escapeText(p.key)}" min="${p.min}" max="${p.max}" step="${p.step}" value="${p.initial}" /></label>`,
    )
    .join("");
  return `<section class="lesson-section" data-block="${block.id}">
    ${block.heading ? `<h2>${escapeText(block.heading)}</h2>` : ""}
    <div class="experiment simulation" data-simulation="${block.id}" data-kind="${block.kind}">
      <p>${escapeText(block.prompt)}</p>
      ${block.instructions.length ? `<ol class="small">${block.instructions.map((i) => `<li>${escapeText(i)}</li>`).join("")}</ol>` : ""}
      <div class="experiment-controls simulation-controls">${controls}</div>
      <div class="experiment-readouts simulation-readouts">
        <div class="exp-readout"><span class="small muted">Current (I)</span><strong class="mono" data-sim-out="current">—</strong></div>
        <div class="exp-readout"><span class="small muted">Power (P)</span><strong class="mono" data-sim-out="power">—</strong></div>
        <div class="exp-readout"><span class="small muted">Relationship</span><strong class="mono" data-sim-out="relation">—</strong></div>
      </div>
      ${block.observationPrompts.length ? `<p class="small"><strong>Investigate and explain:</strong></p><ul class="small observation-prompts">${block.observationPrompts.map((o) => `<li>${escapeText(o)}</li>`).join("")}</ul>` : ""}
      <textarea class="textarea" data-sim-notes="${block.id}" rows="3" placeholder="Record what you varied, what changed, and why (use V, I, R, P)."></textarea>
      <div class="row"><button class="action" data-sim-save="${block.id}" type="button">Record investigation</button>
      ${block.labId ? `<a class="action secondary" href="${labHref(block.labId)}">Open the laboratory</a>` : ""}</div>
      <div class="kc-result" data-sim-result="${block.id}"></div>
    </div>
  </section>`;
}

function renderGuidedCalculation(block: GuidedCalculationBlock): string {
  return `<section class="lesson-section" data-block="${block.id}">
    ${block.heading ? `<h2>${escapeText(block.heading)}</h2>` : ""}
    <div class="guided-calculation" data-guided="${block.id}">
      <p>${escapeText(block.prompt)}</p>
      <div class="calc-inputs">
        ${block.inputs
          .map(
            (i) => `<label class="field"><span class="label">${escapeText(i.label)} <span class="mono">${escapeText(i.unit)}</span></span>
              <input class="input" type="number" step="any" data-calc-input="${escapeText(i.key)}" value="${i.value}" /></label>`,
          )
          .join("")}
      </div>
      <details class="calc-steps"><summary>Show the method</summary><ol class="small">${block.steps.map((s) => `<li>${escapeText(s)}</li>`).join("")}</ol></details>
      <label class="field"><span class="label">Your answer ${block.answerUnit ? `<span class="mono">${escapeText(block.answerUnit)}</span>` : ""}</span>
        <input class="input" type="number" step="any" data-calc-answer="${block.id}" /></label>
      <div class="row"><button class="action" data-calc-check="${block.id}" type="button">Check my answer</button></div>
      <div class="kc-result" data-calc-result="${block.id}"></div>
      <details class="calc-solution"><summary>Model answer and assumptions</summary><p class="small">${escapeText(block.answer)}</p>${block.tolerance ? `<p class="small muted">${escapeText(block.tolerance)}</p>` : ""}</details>
    </div>
  </section>`;
}

function renderQuestionSet(block: QuestionSetBlock): string {
  return `<section class="lesson-section" data-block="${block.id}">
    ${block.heading ? `<h2>${escapeText(block.heading)}</h2>` : ""}
    <div class="stack">
      ${block.questions
        .map(
          (q) => `<div class="knowledge-check" data-kc="${escapeText(q.id)}" data-assesses="${escapeText(q.assesses.join(","))}">
            <p><strong>${escapeText(q.question)}</strong></p>
            ${q.secondTier ? `<p class="small muted"><strong>Why?</strong> ${escapeText(q.secondTier)}</p>` : ""}
            <div class="options">
              ${q.options.map((o, i) => `<label><input type="radio" name="${escapeText(q.id)}" value="${i}">${escapeText(o)}</label>`).join("")}
            </div>
            <div class="row">
              <button class="btn btn-sm" type="button" data-kc-check="${escapeText(q.id)}">Check answer</button>
              ${q.hints.length ? `<button class="btn btn-secondary btn-sm" type="button" data-kc-hint="${escapeText(q.id)}">Show hint</button>` : ""}
            </div>
            <div class="kc-hints" data-kc-hints="${escapeText(q.id)}"></div>
            <div class="kc-result" data-kc-result="${escapeText(q.id)}"></div>
          </div>`,
        )
        .join("")}
    </div>
  </section>`;
}

function renderOpenResponse(block: OpenResponseBlock): string {
  return `<section class="lesson-section" data-block="${block.id}">
    ${block.heading ? `<h2>${escapeText(block.heading)}</h2>` : ""}
    <div class="open-response" data-open="${block.id}" data-assesses="${escapeText(block.assesses.join(","))}">
      <p>${escapeText(block.prompt)}</p>
      <details class="calc-steps"><summary>What a strong answer covers</summary><ul class="small">${block.criteria.map((c) => `<li>${escapeText(c)}</li>`).join("")}</ul></details>
      <textarea class="textarea" data-open-text="${block.id}" rows="8" placeholder="Write your technical response. Show your reasoning and state your assumptions."></textarea>
      <div class="row"><button class="action" data-open-save="${block.id}" type="button">Save response</button></div>
      <div class="kc-result" data-open-result="${block.id}"></div>
    </div>
  </section>`;
}

function renderScenario(block: ScenarioBlock): string {
  return `<section class="lesson-section" data-block="${block.id}">
    ${block.heading ? `<h2>${escapeText(block.heading)}</h2>` : ""}
    <div class="scenario" data-scenario="${block.id}">
      <h3>${escapeText(block.title)}</h3>
      <p>${escapeText(block.context)}</p>
      ${block.data.length ? `<div class="table-wrap"><table class="table"><thead><tr><th>Given</th><th>Value</th></tr></thead><tbody>${block.data.map((d) => `<tr><td data-label="Given">${escapeText(d.label)}</td><td data-label="Value" class="mono">${escapeText(d.value)}</td></tr>`).join("")}</tbody></table></div>` : ""}
      <div class="stack">
        ${block.tasks
          .map(
            (t) => `<div class="scenario-task" data-task="${escapeText(t.id)}" data-assesses="${escapeText(t.assesses.join(","))}">
              <p><strong>${escapeText(t.prompt)}</strong></p>
              <textarea class="textarea" data-scenario-answer="${escapeText(t.id)}" rows="4" placeholder="Your engineering response: reasoning, calculation, assumptions, conclusion."></textarea>
              ${t.guidance.length ? `<details class="calc-steps"><summary>Show guidance</summary><ul class="small">${t.guidance.map((g) => `<li>${escapeText(g)}</li>`).join("")}</ul></details>` : ""}
              <div class="row"><button class="action btn-sm" data-scenario-check="${escapeText(t.id)}" type="button">Check my response</button></div>
              <div class="kc-result" data-scenario-result="${escapeText(t.id)}"></div>
            </div>`,
          )
          .join("")}
      </div>
    </div>
  </section>`;
}

function renderPractical(block: Extract<ContentBlock, { type: "practical" }>): string {
  return `<section class="lesson-section" data-block="${block.id}">
    ${block.heading ? `<h2>${escapeText(block.heading)}</h2>` : ""}
    <div class="practical">
      <p><strong>Objective:</strong> ${escapeText(block.objective)}</p>
      <ol class="small">${block.steps.map((s) => `<li>${escapeText(s)}</li>`).join("")}</ol>
      ${block.safety.length ? `<div class="safety-box"><p class="small"><strong>Safety</strong></p><ul class="small">${block.safety.map((s) => `<li>${escapeText(s)}</li>`).join("")}</ul></div>` : ""}
      ${block.evidence.length ? `<div class="assumption-box"><p class="small"><strong>Evidence to record</strong></p><ul class="small">${block.evidence.map((s) => `<li>${escapeText(s)}</li>`).join("")}</ul></div>` : ""}
      ${block.predictions && block.predictions.length ? `<div class="assumption-box"><p class="small"><strong>Predict before measuring</strong></p><ul class="small">${block.predictions.map((s) => `<li>${escapeText(s)}</li>`).join("")}</ul></div>` : ""}
      ${block.acceptanceCriteria && block.acceptanceCriteria.length ? `<div class="assumption-box"><p class="small"><strong>Acceptance criteria (pass)</strong></p><ul class="small">${block.acceptanceCriteria.map((s) => `<li>${escapeText(s)}</li>`).join("")}</ul></div>` : ""}
      ${block.labId ? `<div class="row"><a class="btn" href="${labHref(block.labId)}">Open the virtual laboratory</a></div>` : ""}
    </div>
  </section>`;
}

function renderMisconceptions(block: Extract<ContentBlock, { type: "misconceptions" }>): string {
  return `<section class="lesson-section" data-block="${block.id}">
    ${block.heading ? `<h2>${escapeText(block.heading)}</h2>` : ""}
    <div class="stack">
      ${block.items
        .map(
          (m) => `<div class="misconception">
            <p class="misconception-claim"><strong>Claim:</strong> ${escapeText(m.claim)}</p>
            <p class="misconception-fix"><strong>Correction:</strong> ${escapeText(m.correction)}</p>
          </div>`,
        )
        .join("")}
    </div>
  </section>`;
}

function renderReferences(block: Extract<ContentBlock, { type: "references" }>): string {
  return `<section class="lesson-section" data-block="${block.id}">
    ${block.heading ? `<h2>${escapeText(block.heading)}</h2>` : ""}
    <ol class="reference-list">
      ${block.items
        .map(
          (r) => `<li>
            <span class="ref-main">${r.author ? `${escapeText(r.author)}. ` : ""}${escapeText(r.title)}${r.edition ? `, ${escapeText(r.edition)}` : ""}${r.publisher ? `. ${escapeText(r.publisher)}` : ""}${r.year ? `, ${escapeText(r.year)}` : ""}${canSee("provenance-identifiers") && r.identifier ? `. ${escapeText(r.identifier)}` : ""}${r.doi ? `. doi:${escapeText(r.doi)}` : ""}${r.isbn ? `. ISBN ${escapeText(r.isbn)}` : ""}</span>
            <span class="ref-meta mono">${escapeText(r.sourceType ?? "reference")} · ${escapeText(r.access ?? "—")} · ${escapeText(r.verified)}${r.pagesOrSections ? ` · ${escapeText(r.pagesOrSections)}` : ""}${r.accessed ? ` · accessed ${escapeText(r.accessed)}` : ""}${r.url ? ` · <a href="${escapeText(r.url)}" target="_blank" rel="noopener noreferrer">link</a>` : ""}${r.supports ? ` · supports: ${escapeText(r.supports)}` : ""}${r.note ? ` · ${escapeText(r.note)}` : ""}</span>
          </li>`,
        )
        .join("")}
    </ol>
  </section>`;
}

function renderProvenanceReport(block: Extract<ContentBlock, { type: "provenanceReport" }>): string {
  const list = (items: string[]) => (items.length ? `<ul class="small">${items.map((i) => `<li>${escapeText(i)}</li>`).join("")}</ul>` : `<p class="small muted">None recorded.</p>`);
  const materials = block.suppliedMaterials
    .map((m) => `<li><strong>${escapeText(m.source)}</strong>${m.documentId ? ` <span class="mono">(${escapeText(m.documentId)})</span>` : ""}${m.pagesOrSections ? ` — ${escapeText(m.pagesOrSections)}` : ""}${m.sha256 ? ` <span class="mono small muted">sha256 ${escapeText(m.sha256.slice(0, 16))}…</span>` : ""}<br><span class="small">${escapeText(m.contribution)}</span></li>`)
    .join("");
  const externals = block.externalSources
    .map((s) => `<li><strong>${escapeText(s.source)}</strong>${s.identifier ? ` <span class="mono">(${escapeText(s.identifier)})</span>` : ""}${s.url ? ` — <a href="${escapeText(s.url)}" target="_blank" rel="noopener noreferrer">link</a>` : ""}${s.accessed ? ` <span class="small muted">(accessed ${escapeText(s.accessed)})</span>` : ""}${s.verification ? ` <span class="badge badge-neutral">${escapeText(s.verification)}</span>` : ""}<br><span class="small">${escapeText(s.contribution)}</span></li>`)
    .join("");
  return `<section class="lesson-section provenance-report" data-block="${block.id}">
    ${block.heading ? `<h2>${escapeText(block.heading)}</h2>` : "<h2>Source provenance and traceability</h2>"}
    <div class="provenance-grid">
      <div><h3>Supplied materials consulted</h3>${block.suppliedMaterials.length ? `<ul class="small">${materials}</ul>` : `<p class="small muted">None recorded.</p>`}</div>
      <div><h3>External sources consulted</h3>${block.externalSources.length ? `<ul class="small">${externals}</ul>` : `<p class="small muted">No external sources consulted or retrieval unavailable; see gap/verification notes.</p>`}</div>
    </div>
    <h3>Original Vector synthesis</h3>${list(block.synthesisNotes)}
    <h3>Claims requiring further verification</h3>${list(block.claimsRequiringVerification)}
    ${block.gapAnalysis ? `<h3>Gap analysis note</h3><p class="small">${escapeText(block.gapAnalysis)}</p>` : ""}
  </section>`;
}

function renderRubric(block: Extract<ContentBlock, { type: "rubric" }>): string {
  return `<section class="lesson-section" data-block="${block.id}">
    ${block.heading ? `<h2>${escapeText(block.heading)}</h2>` : ""}
    <div class="table-wrap"><table class="table rubric-table">
      <thead><tr><th>Criterion</th><th>Description</th><th>Levels</th></tr></thead>
      <tbody>${block.criteria
        .map(
          (c) => `<tr>
            <td data-label="Criterion"><strong>${escapeText(c.title)}</strong></td>
            <td data-label="Description">${escapeText(c.description)}</td>
            <td data-label="Levels">${c.levels.map((l) => `<div class="rubric-level"><span class="mono">${escapeText(l.level)}</span> — ${escapeText(l.descriptor)}</div>`).join("")}</td>
          </tr>`,
        )
        .join("")}</tbody>
    </table></div>
  </section>`;
}

function renderSummary(block: Extract<ContentBlock, { type: "summary" }>): string {
  return `<section class="lesson-section" data-block="${block.id}">
    ${block.heading ? `<h2>${escapeText(block.heading)}</h2>` : ""}
    <ul class="key-points">${block.points.map((p) => `<li>${richText(p)}</li>`).join("")}</ul>
    ${block.nextSteps.length ? `<p class="small"><strong>Next</strong></p><ul class="small">${block.nextSteps.map((n) => `<li>${richText(n)}</li>`).join("")}</ul>` : ""}
  </section>`;
}

function renderCompetencyEvidence(block: Extract<ContentBlock, { type: "competencyEvidence" }>): string {
  return `<section class="lesson-section" data-block="${block.id}">
    ${block.heading ? `<h2>${escapeText(block.heading)}</h2>` : ""}
    <div class="table-wrap"><table class="table">
      <thead><tr><th>Competency</th><th>Objectives</th><th>Evidence type</th><th>Note</th></tr></thead>
      <tbody>${block.items
        .map(
          (i) => `<tr>
            <td data-label="Competency" class="mono">${escapeText(i.competencyId)}</td>
            <td data-label="Objectives" class="mono small">${escapeText(i.objectiveIds.join(", "))}</td>
            <td data-label="Evidence type">${escapeText(i.evidenceType)}</td>
            <td data-label="Note" class="small">${escapeText(i.note ?? "")}</td>
          </tr>`,
        )
        .join("")}</tbody>
    </table></div>
  </section>`;
}

/**
 * A W3Schools-style practice editor: short instruction, editable starter code,
 * Run/Reset controls and an immediate preview or console. Learner code never
 * enters this document; the browser languages run in a sandboxed iframe and
 * the other languages use the teaching interpreters.
 */
function renderCodePlayground(block: CodePlaygroundBlock): string {
  const language = block.language;
  const rows = Math.min(30, Math.max(4, block.editorRows));
  const editor = (key: string, label: string, value: string): string => `
    <label class="code-playground__field">
      <span>${escapeText(label)}</span>
      <textarea class="textarea code-playground__editor" data-cp-editor="${escapeText(block.id)}-${key}"
        rows="${rows}" spellcheck="false" autocapitalize="off" autocomplete="off">${escapeText(value)}</textarea>
    </label>`;

  const editors =
    language === "web"
      ? [
          editor("html", "HTML", block.starterHtml),
          editor("css", "CSS", block.starterCss),
          editor("javascript", "JavaScript", block.starterJavaScript),
        ].join("")
      : language === "javascript"
        ? editor("javascript", "JavaScript", block.starterJavaScript)
        : language === "python"
          ? editor("python", "Python", block.starterPython)
          : editor("java", "Java", block.starterJava);

  const wantsPreview = block.showPreview && (language === "web" || language === "javascript");
  const preview = wantsPreview
    ? `<div class="code-playground__preview-wrap">
        <span class="code-playground__output-label">Result</span>
        <iframe class="code-playground__preview" data-cp-preview="${escapeText(block.id)}"
          title="Result of ${escapeText(block.heading ?? "code playground")}"
          sandbox="allow-scripts"></iframe>
      </div>`
    : "";
  const consolePanel = block.showConsole
    ? `<div class="code-playground__console-wrap">
        <span class="code-playground__output-label">Console</span>
        <pre class="code-playground__console" data-cp-console="${escapeText(block.id)}" aria-live="polite"></pre>
      </div>`
    : "";

  const hintButtons = block.hints.length
    ? `<button type="button" class="btn btn-secondary btn-small" data-cp-hint="${escapeText(block.id)}">Hint</button>`
    : "";
  const checkButton = block.expectedOutput
    ? `<button type="button" class="btn btn-secondary btn-small" data-cp-check="${escapeText(block.id)}">Check result</button>`
    : "";

  return `<section class="lesson-section" data-block="${escapeText(block.id)}">
    <div class="lesson-section-head">
      <span class="eyebrow">Code playground · ${escapeText(PLAYGROUND_LANGUAGE_LABELS[language] ?? language)}</span>
      ${block.heading ? `<h3>${escapeText(block.heading)}</h3>` : ""}
    </div>
    <p>${escapeText(block.prompt)}</p>
    ${block.task ? `<p class="lesson-note"><strong>Try this:</strong> ${escapeText(block.task)}</p>` : ""}
    <div class="code-playground" data-code-playground="${escapeText(block.id)}" data-language="${escapeText(language)}">
      <div class="code-playground__toolbar">
        <button type="button" class="btn btn-small" data-cp-run="${escapeText(block.id)}">▶ Run</button>
        <button type="button" class="btn btn-secondary btn-small" data-cp-reset="${escapeText(block.id)}">Reset</button>
        ${hintButtons}${checkButton}
      </div>
      <div class="code-playground__grid">
        <div class="code-playground__editors">${editors}</div>
        <div class="code-playground__outputs">${preview}${consolePanel}</div>
      </div>
      ${block.hints.length ? `<div class="code-playground__hint" data-cp-hintbox="${escapeText(block.id)}" hidden></div>` : ""}
      ${block.expectedOutput ? `<div class="code-playground__check" data-cp-checkbox="${escapeText(block.id)}" hidden></div>` : ""}
      <p class="code-playground__foot small muted">Runs in your browser. No installation or external account needed.</p>
    </div>
  </section>`;
}

export function renderBlock(block: ContentBlock): string {
  switch (block.type) {
    case "explanation": return renderExplanation(block);
    case "terminology": return renderTerminology(block);
    case "equation": return renderEquation(block);
    case "diagram": return renderDiagram(block);
    case "workedExample": return renderWorkedExample(block);
    case "table": return renderTable(block);
    case "datasheet": return renderDatasheet(block);
    case "experiment": return renderExperiment(block);
    case "simulation": return renderSimulation(block);
    case "circuit": return renderCircuitBlock(block as Extract<ContentBlock, { type: "circuit" }>);
    case "schematic": return renderSchematic(block as SchematicBlock);
    case "guidedCalculation": return renderGuidedCalculation(block);
    case "questionSet": return renderQuestionSet(block);
    case "openResponse": return renderOpenResponse(block);
    case "scenario": return renderScenario(block);
    case "practical": return renderPractical(block);
    case "misconceptions": return renderMisconceptions(block);
    case "references": return renderReferences(block);
    case "rubric": return renderRubric(block);
    case "summary": return renderSummary(block);
    case "competencyEvidence": return renderCompetencyEvidence(block);
    case "provenanceReport": return renderProvenanceReport(block);
    case "codePlayground": return renderCodePlayground(block);
    default: return "";
  }
}

export function renderBlocks(blocks: ContentBlock[]): string {
  return blocks.map(renderBlock).join("");
}

// ---------------------------------------------------------------------------
// Interaction
// ---------------------------------------------------------------------------

const CAL = calibrateModule(ILLUSTRATIVE_PV_MODULE);

/**
 * Evaluates the reference expression of a guided calculation against the
 * learner's own inputs.
 *
 * The expression is content, not user input, but it is still restricted to a
 * numeric arithmetic grammar and evaluated with no scope other than the input
 * values themselves, so nothing outside the calculation can be reached.
 */
const RECOMPUTE_ALLOWED = /^[0-9A-Za-z_+\-*/().,\s]*$/;

export function recomputeReference(
  block: Extract<ContentBlock, { type: "guidedCalculation" }>,
  inputs: Record<string, number>,
): number | undefined {
  if (!block.recompute) return undefined;
  if (!RECOMPUTE_ALLOWED.test(block.recompute)) return undefined;

  const names = block.inputs.map((i) => i.key);
  for (const name of names) {
    if (!new RegExp(`\\b${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(block.recompute)) continue;
    const value = inputs[name];
    if (value === undefined || !Number.isFinite(value)) return undefined;
  }

  try {
    // Provide common math helpers for content-authored expressions while keeping
    // scope limited to numeric inputs and pure math functions.
    // eslint-disable-next-line no-new-func
    const fn = new Function(
      ...names,
      "log",
      "exp",
      "sqrt",
      "pow",
      "abs",
      "min",
      "max",
      `"use strict"; return (${block.recompute});`,
    );
    const result = fn(
      ...names.map((n) => inputs[n] ?? 0),
      Math.log,
      Math.exp,
      Math.sqrt,
      Math.pow,
      Math.abs,
      Math.min,
      Math.max,
    );
    return typeof result === "number" && Number.isFinite(result) ? result : undefined;
  } catch {
    return undefined;
  }
}

/* --------------------------------------------------------------------------
 * Code playground interaction
 *
 * A single parent-level message listener handles every iframe. Each run has a
 * unique token so a late message from an earlier run cannot pollute the
 * current console, and no listener is added when a lesson is re-rendered.
 * ------------------------------------------------------------------------ */

interface PlaygroundRun {
  consoleEl: HTMLElement | null;
  frame: Window | null;
}

const playgroundRuns = new Map<string, PlaygroundRun>();
const playgroundActive = new WeakMap<HTMLElement, string>();
let playgroundListenerInstalled = false;
let playgroundSequence = 0;

function playgroundToken(): string {
  playgroundSequence += 1;
  const suffix =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2);
  return `cp-${playgroundSequence}-${suffix}`;
}

function installPlaygroundListener(): void {
  if (playgroundListenerInstalled || typeof window === "undefined") return;
  window.addEventListener("message", (event: MessageEvent) => {
    const data = event.data as {
      source?: string;
      token?: string;
      stream?: string;
      text?: string;
    } | null;
    if (!data || data.source !== PLAYGROUND_MESSAGE_SOURCE || !data.token) return;
    const run = playgroundRuns.get(data.token);
    if (!run || !run.consoleEl || !run.frame || event.source !== run.frame) return;
    const stream = data.stream === "error" || data.stream === "warn" ? "error" : "log";
    const prefix = stream === "error" ? "⚠ " : "";
    const existing = run.consoleEl.textContent ? `${run.consoleEl.textContent}\n` : "";
    run.consoleEl.textContent = `${existing}${prefix}${String(data.text ?? "")}`;
  });
  playgroundListenerInstalled = true;
}

function appendConsoleLines(consoleEl: HTMLElement | null, lines: ConsoleLine[]): void {
  if (!consoleEl) return;
  consoleEl.textContent = lines.length
    ? lines.map((line) => `${line.stream === "error" ? "⚠ " : ""}${line.text}`).join("\n")
    : "No output yet — edit the code and press Run.";
}

function playgroundChild(container: HTMLElement, attribute: string, id: string): HTMLElement | null {
  const nodes = container.querySelectorAll<HTMLElement>(`[${attribute}]`);
  return Array.from(nodes).find((node) => node.getAttribute(attribute) === id) ?? null;
}

/** Wire the interactive blocks inside a rendered lesson. */
export function activateLessonBlocks(root: HTMLElement, doc: LessonContentDocument, handlers: LessonBlockHandlers): void {
  // --- Experiments -----------------------------------------------------
  root.querySelectorAll<HTMLElement>("[data-experiment]").forEach((container) => {
    const irrInput = container.querySelector('[data-exp-input="irradiance"]') as HTMLInputElement | null;
    const tempInput = container.querySelector('[data-exp-input="temperature"]') as HTMLInputElement | null;
    const update = (): void => {
      const irradiance = Number(irrInput?.value ?? 1000);
      const temp = Number(tempInput?.value ?? 25);
      const op = operatingPointParams(CAL, irradiance, temp);
      const mpp = maximumPowerPoint(op);
      const stc = maximumPowerPoint(operatingPointParams(CAL, 1000, 25));
      const set = (key: string, text: string) => {
        const el = container.querySelector(`[data-exp-out="${key}"]`);
        if (el) el.textContent = text;
      };
      set("voc", `${op.voc.toFixed(2)} V`);
      set("isc", `${op.isc.toFixed(2)} A`);
      set("pmp", `${mpp.power.toFixed(0)} W`);
      set("ratio", (mpp.power / stc.power).toFixed(3));
      const irrLabel = container.querySelector('[data-exp="irr"]');
      const tempLabel = container.querySelector('[data-exp="temp"]');
      if (irrLabel) irrLabel.textContent = `${irradiance} W/m²`;
      if (tempLabel) tempLabel.textContent = `${temp} °C`;
    };
    irrInput?.addEventListener("input", update);
    tempInput?.addEventListener("input", update);
    update();

    container.querySelectorAll<HTMLButtonElement>("[data-exp-save]").forEach((button) => {
      button.addEventListener("click", () => {
        const blockId = button.getAttribute("data-exp-save") || "";
        const notes = container.querySelector(`[data-exp-notes="${blockId}"]`) as HTMLTextAreaElement | null;
        const text = (notes?.value ?? "").trim();
        const result = container.querySelector(`[data-exp-result="${blockId}"]`) as HTMLElement | null;
        if (!text) {
          if (result) {
            result.className = "kc-result kc-incorrect";
            result.innerHTML = "<p>Write your observation before recording it. Describe what changed and what explains it.</p>";
          }
          return;
        }
        const irradiance = Number(irrInput?.value ?? 1000);
        const temp = Number(tempInput?.value ?? 25);
        const op = operatingPointParams(CAL, irradiance, temp);
        const mpp = maximumPowerPoint(op);
        handlers.onExperimentRecorded(blockId, {
          irradiance,
          cellTemperatureC: temp,
          voc: Number(op.voc.toFixed(2)),
          isc: Number(op.isc.toFixed(2)),
          pmax: Number(mpp.power.toFixed(1)),
          observation: text,
        });
        if (result) {
          result.className = "kc-result kc-correct";
          result.innerHTML = "<p><strong>Observation recorded.</strong> It is stored with your progress and included in the evidence you export.</p>";
        }
      });
    });
  });

  // --- Simulations -----------------------------------------------------
  root.querySelectorAll<HTMLElement>("[data-simulation]").forEach((container) => {
    const kind = container.getAttribute("data-kind") || "ohms-law";
    const getVal = (key: string, fallback: number): number => {
      const input = container.querySelector(`[data-sim-input="${key}"]`) as HTMLInputElement | null;
      const v = Number(input?.value ?? fallback);
      return Number.isFinite(v) ? v : fallback;
    };
    const update = (): void => {
      if (kind === "ohms-law") {
        const v = getVal("voltage", getVal("v", 12));
        const rRaw = getVal("resistance", getVal("r", 10));
        const r = Math.max(rRaw, 0.001);
        const i = v / r;
        const p = v * i;
        const setOut = (key: string, text: string) => { const el = container.querySelector(`[data-sim-out="${key}"]`); if (el) el.textContent = text; };
        setOut("current", `${i.toFixed(3)} A`);
        setOut("power", `${p.toFixed(2)} W`);
        setOut("relation", `I=V/R, P=V×I`);
        container.querySelectorAll<HTMLInputElement>("[data-sim-input]").forEach((input) => {
          const k = input.getAttribute("data-sim-input") || "";
          const label = container.querySelector(`[data-sim-label="${k}"]`);
          if (label) label.textContent = `${input.value} ${k === "voltage" || k === "v" ? "V" : k === "resistance" || k === "r" ? "Ω" : ""}`.trim();
        });
      }
    };
    container.querySelectorAll<HTMLInputElement>("[data-sim-input]").forEach((input) => input.addEventListener("input", update));
    update();
    container.querySelectorAll<HTMLButtonElement>("[data-sim-save]").forEach((button) => {
      button.addEventListener("click", () => {
        const blockId = button.getAttribute("data-sim-save") || "";
        const notes = container.querySelector(`[data-sim-notes="${blockId}"]`) as HTMLTextAreaElement | null;
        const result = container.querySelector(`[data-sim-result="${blockId}"]`) as HTMLElement | null;
        const text = (notes?.value ?? "").trim();
        if (!text) {
          if (result) { result.className = "kc-result kc-incorrect"; result.innerHTML = "<p>Record what you observed before saving: state what you changed and how current and power responded.</p>"; }
          return;
        }
        const v = getVal("voltage", getVal("v", 12));
        const r = Math.max(getVal("resistance", getVal("r", 10)), 0.001);
        handlers.onExperimentRecorded(blockId, { kind, voltage: v, resistance: r, current: v / r, power: (v * v) / r, observation: text });
        if (result) { result.className = "kc-result kc-correct"; result.innerHTML = "<p><strong>Investigation recorded.</strong> Your observation is stored as learning evidence.</p>"; }
      });
    });
  });

  // --- Interactive circuit explorations ----------------------------------
  root.querySelectorAll<HTMLElement>("[data-circuit]").forEach((container) => {
    const block = doc.blocks.find((b) => b.id === container.getAttribute("data-circuit"));
    if (!block || block.type !== "circuit") return;
    activateCircuitBlock(container, block, {
      onExperimentRecorded: handlers.onExperimentRecorded,
    });
  });

  // --- Engineering schematics (progressive annotation reveal) --------------
  root.querySelectorAll<HTMLElement>("[data-schematic]").forEach((container) => {
    const block = doc.blocks.find((b) => b.id === container.getAttribute("data-schematic"));
    if (!block || block.type !== "schematic") return;
    activateSchematic(container, block);
  });

  // --- Guided calculations ---------------------------------------------
  root.querySelectorAll<HTMLElement>("[data-guided]").forEach((container) => {
    const block = doc.blocks.find((b) => b.id === container.getAttribute("data-guided"));
    if (!block || block.type !== "guidedCalculation") return;
    container.querySelectorAll<HTMLButtonElement>("[data-calc-check]").forEach((button) => {
      button.addEventListener("click", () => {
        const inputs: Record<string, number> = {};
        container.querySelectorAll<HTMLInputElement>("[data-calc-input]").forEach((i) => {
          inputs[i.getAttribute("data-calc-input") || ""] = Number(i.value);
        });
        const answerInput = container.querySelector(`[data-calc-answer="${block.id}"]`) as HTMLInputElement | null;
        const result = container.querySelector(`[data-calc-result="${block.id}"]`) as HTMLElement | null;
        const learner = Number(answerInput?.value ?? NaN);
        if (!Number.isFinite(learner)) {
          if (result) {
            result.className = "kc-result";
            result.innerHTML = "<p>Enter your numerical answer, with the unit, before checking.</p>";
          }
          return;
        }
        const expected = block.numericAnswer;
        const tol = block.toleranceValue ?? 0;
        // Recompute the reference answer from the learner's own inputs so that
        // changing an input changes the value they must reach. The expression
        // is authored in the content and is restricted to arithmetic over the
        // input keys, so it is evaluated in a numeric-only scope.
        const recomputed = recomputeReference(block, inputs);
        const reference = recomputed ?? expected;
        if (reference === undefined) {
          if (result) {
            result.className = "kc-result";
            result.innerHTML = "<p>This calculation has no automatic reference value. Use the method above and compare your result with the model answer.</p>";
          }
          return;
        }
        const ok = Math.abs(learner - reference) <= Math.max(tol, Math.abs(reference) * 0.01);
        if (result) {
          result.className = `kc-result ${ok ? "kc-correct" : "kc-incorrect"}`;
          result.innerHTML = ok
            ? `<p><strong>Correct.</strong> Your answer matches the model. Check each intermediate step carries the unit watts.</p>`
            : `<p><strong>Not matching yet.</strong> Work through the steps in order and check the unit at each line. The model answer is hidden below the method until you have tried.</p>`;
        }
      });
    });
  });

  // --- Question sets ---------------------------------------------------
  root.querySelectorAll<HTMLElement>("[data-kc]").forEach((check) => {
    const id = check.getAttribute("data-kc") || "";
    const assesses = (check.getAttribute("data-assesses") || "").split(",").filter(Boolean);
    const question = findQuestion(doc, id);
    if (!question) return;

    check.querySelectorAll<HTMLButtonElement>("[data-kc-hint]").forEach((button) => {
      button.addEventListener("click", () => {
        const box = check.querySelector(`[data-kc-hints="${id}"]`) as HTMLElement | null;
        if (!box) return;
        const revealed = box.childElementCount;
        if (revealed >= question.hints.length) {
          button.textContent = "No further hints";
          button.setAttribute("disabled", "true");
          return;
        }
        const item = document.createElement("div");
        item.className = "kc-hint";
        item.innerHTML = `<strong>Hint ${revealed + 1}:</strong> ${escapeText(question.hints[revealed])}`;
        box.appendChild(item);
        if (revealed + 1 >= question.hints.length) {
          button.textContent = "No further hints";
          button.setAttribute("disabled", "true");
        }
      });
    });

    check.querySelectorAll<HTMLButtonElement>("[data-kc-check]").forEach((button) => {
      button.addEventListener("click", () => {
        const result = check.querySelector(`[data-kc-result="${id}"]`) as HTMLElement | null;
        const selected = check.querySelector(`input[name="${id}"]:checked`) as HTMLInputElement | null;
        if (!selected) {
          if (result) {
            result.className = "kc-result";
            result.innerHTML = "<p>Select an answer first. If you are unsure, use the hint — it will not give you the answer.</p>";
          }
          return;
        }
        const chosen = Number(selected.value);
        if (chosen === question.correctIndex) {
          if (result) {
            result.className = "kc-result kc-correct";
            result.innerHTML = `<p><strong>Correct.</strong> ${escapeText(question.explanation)}</p>`;
          }
          handlers.onObjectivesDemonstrated(assesses, `Knowledge check answered correctly: ${id}`);
          return;
        }
        const misconception = question.misconceptions[String(chosen)];
        const hintBox = check.querySelector(`[data-kc-hints="${id}"]`) as HTMLElement | null;
        const revealed = hintBox ? hintBox.childElementCount : 0;
        const nextHint = question.hints[revealed];
        if (result) {
          result.className = "kc-result kc-incorrect";
          result.innerHTML =
            `<p><strong>Not correct — keep working.</strong></p>` +
            (misconception ? `<p><strong>The reasoning behind that option:</strong> ${escapeText(misconception)}</p>` : "") +
            "<p>Re-read the governing relationship, state your assumptions, and check whether your result is plausible before answering again.</p>";
        }
        if (nextHint && hintBox) {
          const item = document.createElement("div");
          item.className = "kc-hint";
          item.innerHTML = `<strong>Hint ${revealed + 1}:</strong> ${escapeText(nextHint)}`;
          hintBox.appendChild(item);
        }
        check.querySelectorAll<HTMLInputElement>(`input[name="${id}"]`).forEach((i) => {
          i.checked = false;
        });
      });
    });
  });

  // --- Open responses --------------------------------------------------
  root.querySelectorAll<HTMLElement>("[data-open]").forEach((container) => {
    const blockId = container.getAttribute("data-open") || "";
    const assesses = (container.getAttribute("data-assesses") || "").split(",").filter(Boolean);
    const block = doc.blocks.find((b) => b.id === blockId);
    if (!block || block.type !== "openResponse") return;
    container.querySelectorAll<HTMLButtonElement>("[data-open-save]").forEach((button) => {
      button.addEventListener("click", () => {
        const field = container.querySelector(`[data-open-text="${blockId}"]`) as HTMLTextAreaElement | null;
        const result = container.querySelector(`[data-open-result="${blockId}"]`) as HTMLElement | null;
        const text = (field?.value ?? "").trim();
        const words = text ? text.split(/\s+/).length : 0;
        const minWords = block.minWords ?? 0;
        if (!text || (minWords > 0 && words < minWords)) {
          if (result) {
            result.className = "kc-result kc-incorrect";
            result.innerHTML = `<p>Your response is ${words} word${words === 1 ? "" : "s"}. A complete applied answer here needs at least ${minWords} words — but length is not the point: address each point in the criteria.</p>`;
          }
          return;
        }
        handlers.onOpenResponseSaved(blockId, text);
        handlers.onObjectivesDemonstrated(assesses, `Applied response recorded (${words} words): ${blockId}`);
        if (result) {
          result.className = "kc-result kc-correct";
          result.innerHTML = `<p><strong>Response recorded.</strong> It is stored with your progress and counts as knowledge evidence — not as verified practical competence. Review it against the criteria above and improve it if needed.</p>`;
        }
      });
    });
  });

  // --- Scenario tasks --------------------------------------------------
  root.querySelectorAll<HTMLElement>("[data-scenario]").forEach((container) => {
    const block = doc.blocks.find((b) => b.id === container.getAttribute("data-scenario"));
    if (!block || block.type !== "scenario") return;
    container.querySelectorAll<HTMLButtonElement>("[data-scenario-check]").forEach((button) => {
      button.addEventListener("click", () => {
        const taskId = button.getAttribute("data-scenario-check") || "";
        const task = block.tasks.find((t) => t.id === taskId);
        const taskEl = container.querySelector(`[data-task="${taskId}"]`);
        const assesses = (taskEl?.getAttribute("data-assesses") || "").split(",").filter(Boolean);
        const field = container.querySelector(`[data-scenario-answer="${taskId}"]`) as HTMLTextAreaElement | null;
        const result = container.querySelector(`[data-scenario-result="${taskId}"]`) as HTMLElement | null;
        const text = (field?.value ?? "").trim();
        if (!text) {
          if (result) {
            result.className = "kc-result";
            result.innerHTML = "<p>Write your response first. Show the reasoning, not only the conclusion — that is what is being assessed.</p>";
          }
          return;
        }
        handlers.onObjectivesDemonstrated(assesses, `Scenario response recorded: ${taskId}`);
        if (result) {
          result.className = "kc-result kc-correct";
          result.innerHTML = `<p><strong>Response recorded for:</strong> ${escapeText(task?.prompt ?? "")}</p><p class="small muted">Your reasoning has been stored as evidence. Re-read the guidance and the criteria for the applied assessment before finalising your conclusion.</p>`;
        }
      });
    });
  });

  // --- Code playgrounds -------------------------------------------------
  root.querySelectorAll<HTMLElement>("[data-code-playground]").forEach((container) => {
    const blockId = container.getAttribute("data-code-playground") ?? "";
    const block = doc.blocks.find((b) => b.id === blockId);
    if (!block || block.type !== "codePlayground") return;
    installPlaygroundListener();
    const previousToken = playgroundActive.get(container);
    if (previousToken) playgroundRuns.delete(previousToken);

    const language = block.language;
    const usesIframe = language === "web" || language === "javascript";
    const consoleEl = playgroundChild(container, "data-cp-console", blockId);
    const editors = Array.from(container.querySelectorAll<HTMLTextAreaElement>("[data-cp-editor]"));
    let activeToken: string | null = null;
    let hintIndex = 0;

    const editorValue = (key: string): string =>
      editors.find((editor) => (editor.getAttribute("data-cp-editor") ?? "").endsWith(`-${key}`))?.value ?? "";
    const setEditor = (key: string, value: string): void => {
      const editor = editors.find((item) => (item.getAttribute("data-cp-editor") ?? "").endsWith(`-${key}`));
      if (editor) editor.value = value;
    };
    const readFiles = (): PlaygroundFiles => ({
      html: editorValue("html"),
      css: editorValue("css"),
      javascript: editorValue("javascript"),
      python: editorValue("python"),
      java: editorValue("java"),
    });

    const run = (): void => {
      const files = readFiles();
      if (!usesIframe) {
        appendConsoleLines(consoleEl, runInterpreter(language, files));
        return;
      }
      const iframe = playgroundChild(container, "data-cp-preview", blockId) as HTMLIFrameElement | null;
      if (!iframe) return;
      if (activeToken) playgroundRuns.delete(activeToken);
      activeToken = playgroundToken();
      playgroundActive.set(container, activeToken);
      playgroundRuns.set(activeToken, { consoleEl, frame: iframe.contentWindow });
      if (consoleEl) consoleEl.textContent = "";
      iframe.srcdoc = buildWebSrcDoc(files, activeToken);
    };

    container.querySelectorAll<HTMLButtonElement>("[data-cp-run]").forEach((button) => {
      button.addEventListener("click", run);
    });
    container.querySelectorAll<HTMLButtonElement>("[data-cp-reset]").forEach((button) => {
      button.addEventListener("click", () => {
        setEditor("html", block.starterHtml);
        setEditor("css", block.starterCss);
        setEditor("javascript", block.starterJavaScript);
        setEditor("python", block.starterPython);
        setEditor("java", block.starterJava);
        run();
      });
    });
    container.querySelectorAll<HTMLButtonElement>("[data-cp-hint]").forEach((button) => {
      button.addEventListener("click", () => {
        const hintBox = playgroundChild(container, "data-cp-hintbox", blockId);
        if (!hintBox || hintIndex >= block.hints.length) return;
        hintBox.hidden = false;
        hintBox.innerHTML = `<strong>Hint ${hintIndex + 1}:</strong> ${escapeText(block.hints[hintIndex])}`;
        hintIndex += 1;
      });
    });
    container.querySelectorAll<HTMLButtonElement>("[data-cp-check]").forEach((button) => {
      button.addEventListener("click", () => {
        const box = playgroundChild(container, "data-cp-checkbox", blockId);
        if (!box || !block.expectedOutput) return;
        box.hidden = false;
        const actual = consoleEl?.textContent ?? "";
        const passed = actual.toLowerCase().includes(block.expectedOutput.toLowerCase());
        box.className = `kc-result ${passed ? "kc-correct" : "kc-incorrect"}`;
        box.innerHTML = passed
          ? `<p><strong>Output matches.</strong> You produced “${escapeText(block.expectedOutput)}”. Try changing the code again to see what else you can make.</p>`
          : `<p><strong>Not there yet.</strong> Look for “${escapeText(block.expectedOutput)}” in the output. Edit the code, press Run, then check again.</p>`;
      });
    });

    if (usesIframe) run();
  });
}

function findQuestion(doc: LessonContentDocument, id: string) {
  for (const block of doc.blocks) {
    if (block.type === "questionSet") {
      const q = block.questions.find((x) => x.id === id);
      if (q) return q;
    }
  }
  return null;
}
