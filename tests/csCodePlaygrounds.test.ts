import { describe, it, expect } from "vitest";

import { lessonDocuments } from "../src/data/lessonContent";
import { runJava } from "../src/engine/javaSubset";
import { runPython } from "../src/engine/pythonSubset";
import type { CodePlaygroundBlock } from "../schemas/content";

const CS_COURSE_IDS = [
  "python-programming",
  "web-development",
  "java-programming",
  "object-oriented-programming",
  "data-analysis",
  "software-engineering",
  "cybersecurity",
];

interface PlaygroundUnderTest {
  docId: string;
  block: CodePlaygroundBlock;
}

function csPlaygrounds(): PlaygroundUnderTest[] {
  const documents = lessonDocuments.filter((doc) => CS_COURSE_IDS.includes(doc.courseId));
  return documents.flatMap((doc) =>
    doc.blocks
      .filter((block): block is CodePlaygroundBlock => block.type === "codePlayground")
      .map((block) => ({ docId: doc.id, block })),
  );
}

function starterFor(block: CodePlaygroundBlock): string {
  if (block.language === "python") return block.starterPython;
  if (block.language === "java") return block.starterJava;
  if (block.language === "javascript") return block.starterJavaScript;
  return [block.starterHtml, block.starterCss, block.starterJavaScript].filter(Boolean).join("\n");
}

describe("computer science playground content", () => {
  it("ships one editable, runnable playground in every computer science lesson", () => {
    const documents = lessonDocuments.filter((doc) => CS_COURSE_IDS.includes(doc.courseId));
    expect(documents).toHaveLength(45);
    for (const doc of documents) {
      const blocks = doc.blocks.filter((block) => block.type === "codePlayground");
      expect(blocks, `${doc.id} has no code playground`).toHaveLength(1);
      expect(starterFor(blocks[0] as CodePlaygroundBlock).length, doc.id).toBeGreaterThan(0);
    }
  });

  it("runs every Python starter without interpreter errors", () => {
    const pythonPlaygrounds = csPlaygrounds().filter((p) => p.block.language === "python");
    expect(pythonPlaygrounds.length).toBeGreaterThan(0);
    for (const { docId, block } of pythonPlaygrounds) {
      const result = runPython(block.starterPython);
      expect(result.error, `${docId}/${block.id}: ${result.error ?? ""}`).toBeUndefined();
      if (block.expectedOutput !== undefined) {
        expect(block.expectedOutput.length, `${docId}/${block.id}`).toBeGreaterThan(0);
      }
    }
  });

  it("runs every Java starter without interpreter errors", () => {
    const javaPlaygrounds = csPlaygrounds().filter((p) => p.block.language === "java");
    expect(javaPlaygrounds.length).toBeGreaterThan(0);
    for (const { docId, block } of javaPlaygrounds) {
      const result = runJava(block.starterJava);
      expect(result.error, `${docId}/${block.id}: ${result.error ?? ""}`).toBeUndefined();
      if (block.expectedOutput !== undefined) {
        expect(block.expectedOutput.length, `${docId}/${block.id}`).toBeGreaterThan(0);
      }
    }
  });

  it("keeps browser starters independent of network access", () => {
    const browserPlaygrounds = csPlaygrounds().filter((p) =>
      p.block.language === "web" || p.block.language === "javascript",
    );
    expect(browserPlaygrounds.length).toBeGreaterThan(0);
    for (const { docId, block } of browserPlaygrounds) {
      const source = [block.starterHtml, block.starterCss, block.starterJavaScript].join("\n");
      expect(source, docId).not.toMatch(/(?:src|href)\s*=\s*["']https?:\/\//i);
      expect(source, docId).not.toMatch(/url\(\s*["']?https?:\/\//i);
      expect(source, docId).not.toMatch(/@import/i);
      expect(source, docId).not.toMatch(/\bfetch\s*\(/);
      expect(source, docId).not.toMatch(/XMLHttpRequest/);
    }
  });
});
