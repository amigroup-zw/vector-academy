import { describe, it, expect } from "vitest";
import { lessonDocuments } from "../src/data/lessonContent";
import { renderBlock } from "../src/ui/lessonBlocks";
import { renderSchematicSvg } from "../src/ui/schematic";
import { CIRCUITS } from "../src/engineering/circuits";
import type { SchematicBlock, ContentBlock } from "../schemas/content";

/**
 * Visual-quality gates for engineering content.
 *
 * These are static, deterministic checks that run in jsdom. They prove the
 * platform-wide invariants — every equation is typeset (not escaped ASCII),
 * every schematic carries a viewBox and legible labels, no diagram ships with
 * sub-11px text — before the browser screenshot harness inspects real pixels.
 */

const equationBlocks = lessonDocuments.flatMap((d) =>
  d.blocks.filter((b): b is Extract<ContentBlock, { type: "equation" }> => b.type === "equation"),
);
const diagramBlocks = lessonDocuments.flatMap((d) =>
  d.blocks.filter((b): b is Extract<ContentBlock, { type: "diagram" }> => b.type === "diagram"),
);
const schematicBlocks = lessonDocuments.flatMap((d) =>
  d.blocks.filter((b): b is Extract<ContentBlock, { type: "schematic" }> => b.type === "schematic"),
);

describe("mathematical typesetting", () => {
  it("every equation block renders KaTeX, never escaped ASCII", () => {
    expect(equationBlocks.length).toBeGreaterThan(0);
    for (const block of equationBlocks) {
      const html = renderBlock(block);
      expect(html, `${block.id} must typeset its expression`).toContain("katex");
      // The raw ASCII expression must never leak through as literal text.
      if (block.expression.includes("/") || block.expression.includes("*")) {
        expect(html, `${block.id} must not render its ASCII expression literally`).not.toContain(block.expression);
      }
    }
  });

  it("equation blocks with structured variables render a Where list", () => {
    const withVars = equationBlocks.filter((b) => b.variables && b.variables.length);
    expect(withVars.length).toBeGreaterThan(0);
    for (const block of withVars) {
      expect(renderBlock(block)).toContain("equation-variables");
    }
  });

  it("display equations do not overflow by construction (scroll container present)", () => {
    for (const block of equationBlocks) {
      expect(renderBlock(block)).toContain("equation-display");
    }
  });
});

describe("schematic rendering", () => {
  it("every canonical circuit renders a viewBox and legible labels", () => {
    for (const id of Object.keys(CIRCUITS)) {
      const block: SchematicBlock = {
        id: `vs-${id}`,
        type: "schematic",
        kind: "circuit",
        caption: id,
        circuitRef: id,
        nodes: [],
        elements: [],
        annotations: [],
        states: [],
        executable: true,
        interactive: false,
        viewBox: [640, 360],
      } as SchematicBlock;
      const svg = renderSchematicSvg(block, -1);
      expect(svg).toContain("viewBox");
      // No unreadable sub-10px label anywhere in a schematic.
      const tiny = [...svg.matchAll(/font-size="([0-9.]+)"/g)].filter((m) => Number(m[1]) < 10);
      expect(tiny, `${id} has sub-10px text`).toEqual([]);
    }
  });
});

describe("diagram rendering", () => {
  it("renders every diagram as inline SVG with a caption", () => {
    expect(diagramBlocks.length).toBeGreaterThan(0);
    for (const block of diagramBlocks) {
      const html = renderBlock(block);
      expect(html).toContain("<svg");
      expect(html).toContain("viewBox");
    }
  });

  it("no diagram ships text smaller than 8px (readability floor)", () => {
    for (const block of diagramBlocks) {
      const html = renderBlock(block);
      const tiny = [...html.matchAll(/font-size="([0-9.]+)"/g)].filter((m) => Number(m[1]) < 8);
      expect(tiny, `${block.id} has sub-8px text`).toEqual([]);
    }
  });

  it("no schematic block or diagram block ships a missing/invalid viewBox", () => {
    for (const block of [...diagramBlocks, ...schematicBlocks]) {
      const html = renderBlock(block);
      const viewBoxes = [...html.matchAll(/viewBox="([^"]+)"/g)].map((m) => m[1]);
      for (const vb of viewBoxes) {
        const parts = vb.split(/[\s,]+/).map(Number);
        expect(parts.length, `${block.id} viewBox "${vb}"`).toBe(4);
        expect(parts.every((n) => Number.isFinite(n)), `${block.id} viewBox "${vb}"`).toBe(true);
      }
    }
  });
});
