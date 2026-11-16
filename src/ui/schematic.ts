// src/ui/schematic.ts
// Data-driven engineering schematic renderer.
//
// A `schematic` content block describes a diagram as data — nodes, elements,
// annotations and teaching states — and this module turns that data into
// consistent SVG using the shared symbol library (src/ui/circuitSymbols.ts).
//
// Executable circuits (block.executable === true) are solved with the Vector
// MNA solver. Node-voltage and current annotations on such circuits are
// computed from the solver output rather than hand-typed, so the number the
// learner sees is always the number the model produces. Illustrative circuits
// (executable === false, e.g. a dependent source or a variable load) are drawn
// verbatim and labelled as illustrations.

import type {
  SchematicBlock,
  SchematicAnnotation,
  SchematicElement,
  SchematicNode,
} from "../../schemas/content";
import { circuitById, solveEngineeringCircuit, type EngineeringCircuit, type SolvedEngineeringCircuit } from "../engineering/circuits";
import { escapeText } from "./lessonBlocks";
import {
  wire,
  junction,
  ground,
  resistor,
  capacitor,
  inductor,
  voltageSourceAxis,
  currentSourceAxis,
  dependentVoltageSourceAxis,
  currentArrow,
  text,
  COMPONENT,
  SOURCE,
  CURRENT,
  VOLTAGE,
  HIGHLIGHT,
  DIM,
  LABEL,
} from "./circuitSymbols";

interface ResolvedCircuit {
  circuit: EngineeringCircuit;
  nodes: SchematicNode[];
  elements: SchematicElement[];
}

function resolveTopology(block: SchematicBlock): ResolvedCircuit {
  if (block.circuitRef) {
    const canonical = circuitById(block.circuitRef);
    if (canonical) {
      return {
        circuit: canonical,
        nodes: canonical.nodes.map((n) => ({ id: n.id, label: n.label, x: n.x, y: n.y, ground: n.ground ?? false })),
        elements: canonical.elements.map((e) => ({
          id: e.id,
          kind: e.kind as SchematicElement["kind"],
          label: e.label,
          nodes: e.nodes,
          value: e.value,
          numericValue: e.numericValue,
        })),
      };
    }
  }
  return {
    circuit: { id: block.id, title: block.caption, nodes: block.nodes, elements: block.elements },
    nodes: block.nodes,
    elements: block.elements,
  };
}

function formatVoltage(v: number): string {
  const a = Math.abs(v);
  if (a < 0.0005) return "0 V";
  return `${Math.round(v * 100) / 100} V`;
}

function formatCurrent(a: number): string {
  const abs = Math.abs(a);
  if (abs < 0.0005) return "0 A";
  const rounded = Math.round(a * 100) / 100;
  return `${rounded} A`;
}

function labelAnchor(x1: number, y1: number, x2: number, y2: number): { x: number; y: number } {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const horizontal = Math.abs(dx) >= Math.abs(dy);
  if (horizontal) {
    return { x: mx, y: my - 24 };
  }
  return { x: mx + 20, y: my };
}

function elementLabelText(e: SchematicElement): string {
  const parts: string[] = [];
  if (e.label) parts.push(e.label);
  if (e.value) parts.push(e.value);
  return parts.join("  ");
}

interface DrawContext {
  nodes: Map<string, SchematicNode>;
  elements: SchematicElement[];
  solved: SolvedEngineeringCircuit | null;
  executable: boolean;
  activeAnnotations: Set<string>;
  highlightElements: Set<string>;
  highlightNodes: Set<string>;
  /** Nodes that carry an active node-voltage annotation (their base label is replaced by the value). */
  voltageNodes: Set<string>;
}

function drawElement(e: SchematicElement, ctx: DrawContext): string {
  const a = ctx.nodes.get(e.nodes?.[0] ?? "");
  const b = ctx.nodes.get(e.nodes?.[1] ?? "");
  if (!a || !b) return "";
  const highlighted = ctx.highlightElements.has(e.id);
  const stroke = highlighted ? HIGHLIGHT : undefined;
  const parts: string[] = [];

  switch (e.kind) {
    case "wire":
      parts.push(wire(a.x, a.y, b.x, b.y));
      break;
    case "resistor":
      parts.push(resistor(a.x, a.y, b.x, b.y, { color: stroke ?? COMPONENT }));
      break;
    case "capacitor":
      parts.push(capacitor(a.x, a.y, b.x, b.y, { color: stroke ?? COMPONENT }));
      break;
    case "inductor":
      parts.push(inductor(a.x, a.y, b.x, b.y, { color: stroke ?? COMPONENT }));
      break;
    case "voltageSource":
      parts.push(voltageSourceAxis(a.x, a.y, b.x, b.y, { value: e.value, label: e.label, color: stroke }));
      break;
    case "currentSource":
      parts.push(currentSourceAxis(a.x, a.y, b.x, b.y, { value: e.value, label: e.label, color: stroke }));
      break;
    case "dependentVoltageSource":
      parts.push(dependentVoltageSourceAxis(a.x, a.y, b.x, b.y, { value: e.value, label: e.label, color: stroke }));
      break;
  }

  // Passive component identifier/value label (sources draw their own labels).
  if (e.kind !== "wire" && e.kind !== "voltageSource" && e.kind !== "currentSource" && e.kind !== "dependentVoltageSource") {
    const anchor = labelAnchor(a.x, a.y, b.x, b.y);
    if (e.label) {
      parts.push(text(anchor.x, anchor.y, e.label, { color: LABEL, size: 20, mono: false, weight: 650, anchor: "middle" }));
    }
    if (e.value) {
      parts.push(text(anchor.x, anchor.y + 24, e.value, { color: DIM, size: 17, mono: false, anchor: "middle" }));
    }
  }
  return parts.join("");
}

function drawNode(n: SchematicNode, ctx: DrawContext, degree: number): string {
  const parts: string[] = [];
  const highlighted = ctx.highlightNodes.has(n.id);
  if (n.ground) {
    parts.push(ground(n.x, n.y, { label: n.label || "reference" }));
  } else {
    // A filled dot where three or more conductors meet, a small terminal dot otherwise.
    if (degree >= 3) parts.push(junction(n.x, n.y));
    // A node-voltage annotation replaces the plain label with "name = value".
    if (n.label && !ctx.voltageNodes.has(n.id)) {
      parts.push(text(n.x + 9, n.y - 8, n.label, { color: highlighted ? HIGHLIGHT : CURRENT, size: 21, anchor: "start", mono: false, weight: 650 }));
    }
  }
  return parts.join("");
}

function drawAnnotation(ann: SchematicAnnotation, ctx: DrawContext): string {
  if (!ctx.activeAnnotations.has(ann.id)) return "";
  const color = ann.color ?? CURRENT;

  if (ann.kind === "nodeVoltage" && ann.nodeId) {
    const n = ctx.nodes.get(ann.nodeId);
    if (!n) return "";
    const value = ctx.executable && ctx.solved ? ctx.solved.nodeVoltages[ann.nodeId] : undefined;
    const label = value !== undefined && Number.isFinite(value) ? `${ann.label} = ${formatVoltage(value)}` : ann.label;
    return text(n.x + ann.dx, n.y + ann.dy, label, { color: ann.color ?? CURRENT, size: 17, mono: true, weight: 600 });
  }

  if (ann.kind === "current" && ann.elementId) {
    const e = ctx.elements.find((x) => x.id === ann.elementId);
    if (!e || !e.nodes) return "";
    const a = ctx.nodes.get(e.nodes[0]);
    const b = ctx.nodes.get(e.nodes[1]);
    if (!a || !b) return "";
    const value = ctx.executable && ctx.solved ? ctx.solved.elementCurrents[ann.elementId] ?? ctx.solved.sourceCurrents[ann.elementId] : undefined;
    const label = value !== undefined && Number.isFinite(value) ? `${ann.label} = ${formatCurrent(value)}` : ann.label;
    // Offset the arrow perpendicular to the branch so it sits beside the symbol.
    const ux = b.x - a.x;
    const uy = b.y - a.y;
    const len = Math.hypot(ux, uy) || 1;
    const nx = (-uy / len) * 13;
    const ny = (ux / len) * 13;
    const sx = a.x + nx + ann.dx;
    const sy = a.y + ny + ann.dy;
    const ex = b.x + nx + ann.dx;
    const ey = b.y + ny + ann.dy;
    return currentArrow(sx, sy, ex, ey, { color, label });
  }

  if (ann.kind === "voltagePolarity" && ann.elementId) {
    const e = ctx.elements.find((x) => x.id === ann.elementId);
    if (!e || !e.nodes) return "";
    const a = ctx.nodes.get(e.nodes[0]);
    const b = ctx.nodes.get(e.nodes[1]);
    if (!a || !b) return "";
    // + near node[0], − near node[1].
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    const ux = b.x - a.x;
    const uy = b.y - a.y;
    const len = Math.hypot(ux, uy) || 1;
    const nx = -uy / len;
    const ny = ux / len;
    const off = 14;
    return (
      text(a.x + nx * off, a.y + ny * off, "+", { color: VOLTAGE, size: 22, weight: 700 }) +
      text(b.x + nx * off, b.y + ny * off, "−", { color: VOLTAGE, size: 22, weight: 700 }) +
      text(mx + nx * off * 1.6, my + ny * off * 1.6, ann.label, { color: ann.color ?? CURRENT, size: 17, mono: true })
    );
  }

  // nodeLabel, equation, note: anchored to a node/element, or absolute via dx/dy.
  const anchorNode = ann.nodeId ? ctx.nodes.get(ann.nodeId) : undefined;
  const anchorEl = ann.elementId ? ctx.elements.find((x) => x.id === ann.elementId) : undefined;
  let x: number;
  let y: number;
  if (anchorNode) {
    x = anchorNode.x + ann.dx;
    y = anchorNode.y + ann.dy;
  } else if (anchorEl && anchorEl.nodes) {
    const a = ctx.nodes.get(anchorEl.nodes[0]);
    const b = ctx.nodes.get(anchorEl.nodes[1]);
    x = ((a?.x ?? 0) + (b?.x ?? 0)) / 2 + ann.dx;
    y = ((a?.y ?? 0) + (b?.y ?? 0)) / 2 + ann.dy;
  } else {
    x = ann.dx;
    y = ann.dy;
  }
  return text(x, y, ann.label, { color, size: ann.kind === "equation" ? 12 : 11, mono: ann.kind === "equation", weight: ann.kind === "equation" ? 600 : 400 });
}

export function renderSchematicSvg(block: SchematicBlock, activeStateIndex: number): string {
  const { circuit, nodes, elements } = resolveTopology(block);
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  // Determine which annotations are visible at this state. Index −1 = original
  // (no annotations). The `annotations` array is the registry of definitions;
  // visibility is controlled entirely by the teaching states, cumulatively.
  const activeAnnotations = new Set<string>();
  const highlightElements = new Set<string>();
  const highlightNodes = new Set<string>();
  for (let i = 0; i <= activeStateIndex; i += 1) {
    const st = block.states[i];
    if (!st) continue;
    for (const id of st.annotations ?? []) activeAnnotations.add(id);
    for (const id of st.highlightElements ?? []) highlightElements.add(id);
    for (const id of st.highlightNodes ?? []) highlightNodes.add(id);
  }

  const solved = block.executable ? solveEngineeringCircuit(circuit) : null;

  const voltageNodes = new Set<string>();
  for (const ann of block.annotations) {
    if (ann.kind === "nodeVoltage" && ann.nodeId && activeAnnotations.has(ann.id)) voltageNodes.add(ann.nodeId);
  }

  const ctx: DrawContext = {
    nodes: nodeMap,
    elements,
    solved: solved?.ok ? solved : null,
    executable: block.executable,
    activeAnnotations,
    highlightElements,
    highlightNodes,
    voltageNodes,
  };

  const degree = new Map<string, number>();
  for (const e of elements) {
    for (const n of e.nodes ?? []) degree.set(n, (degree.get(n) ?? 0) + 1);
  }

  const [vw, vh] = block.viewBox;
  const parts: string[] = [];

  // Layer 1: wires.
  for (const e of elements) {
    if (e.kind === "wire") parts.push(drawElement(e, ctx));
  }
  // Layer 2: components and sources.
  for (const e of elements) {
    if (e.kind !== "wire") parts.push(drawElement(e, ctx));
  }
  // Layer 3: nodes and grounds.
  for (const n of nodes) {
    parts.push(drawNode(n, ctx, degree.get(n.id) ?? 0));
  }
  // Layer 4: annotations (registry order, visibility gated by active state).
  for (const ann of block.annotations) parts.push(drawAnnotation(ann, ctx));

  const badge = block.executable
    ? `<text x="${vw - 10}" y="${vh - 10}" text-anchor="end" fill="${DIM}" font-size="11" font-family="var(--font-mono, monospace)">solver-verified</text>`
    : "";

  return `<svg viewBox="0 0 ${vw} ${vh}" role="img" aria-label="${escapeText(block.caption)}" class="schematic-svg">${badge}${parts.join("\n")}</svg>`;
}

export function renderSchematic(block: SchematicBlock): string {
  const states = block.states;
  const interactive = states.length > 0;
  const startIndex = interactive ? -1 : states.length - 1;
  const svg = renderSchematicSvg(block, startIndex);

  const stepper = interactive
    ? `<div class="schematic-states" role="tablist" aria-label="Diagram states">
        ${[
          `<button class="schematic-state" type="button" data-schematic-state="-1" data-active="true">Original</button>`,
          ...states.map(
            (s, i) =>
              `<button class="schematic-state" type="button" data-schematic-state="${i}">${escapeText(s.label)}</button>`,
          ),
        ].join("")}
      </div>
      <p class="schematic-state-note small muted" data-schematic-note>${escapeText(startIndex >= 0 ? states[startIndex]?.note ?? "" : "")}</p>`
    : "";

  const illustrationNote =
    block.executable === false
      ? `<p class="schematic-badge small muted"><strong>Illustrative diagram</strong> — an explanatory drawing, not an executable model.</p>`
      : "";

  return `<figure class="schematic" data-schematic="${escapeText(block.id)}" data-executable="${block.executable ? "1" : "0"}">
    ${block.heading ? `<h3>${escapeText(block.heading)}</h3>` : ""}
    <div class="schematic-canvas" data-schematic-canvas>${svg}</div>
    ${stepper}
    ${illustrationNote}
    <figcaption><strong>${escapeText(block.caption)}</strong>${block.description ? `<span>${escapeText(block.description)}</span>` : ""}</figcaption>
  </figure>`;
}

export function activateSchematic(container: HTMLElement, block: SchematicBlock): void {
  const canvas = container.querySelector<HTMLElement>("[data-schematic-canvas]");
  const note = container.querySelector<HTMLElement>("[data-schematic-note]");
  const buttons = Array.from(container.querySelectorAll<HTMLButtonElement>("[data-schematic-state]"));

  const setState = (index: number): void => {
    if (canvas) canvas.innerHTML = renderSchematicSvg(block, index);
    buttons.forEach((btn) => {
      const on = Number(btn.getAttribute("data-schematic-state")) === index;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("data-active", on ? "true" : "false");
    });
    if (note) {
      const st = index >= 0 ? block.states[index] : undefined;
      note.textContent = st?.note ?? "";
    }
  };

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      setState(Number(btn.getAttribute("data-schematic-state")));
    });
  });

  // Start on "Original" (index −1) so annotations reveal progressively.
  setState(-1);
}
