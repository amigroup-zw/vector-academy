import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/**
 * Mojibake guard.
 *
 * Typographic punctuation (em dash, curly quotes, middle dot, degree sign)
 * reaches the screen as "â€”", "â€œ", "Â·" when UTF-8 bytes are decoded as
 * Windows-1252 somewhere in the content pipeline and then written back out
 * as UTF-8. It is invisible in the source review and obvious to a learner.
 *
 * These tests fail if the artefact ever comes back.
 */

const TEXT_EXT = new Set([
  ".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".json", ".html", ".htm",
  ".css", ".md", ".txt", ".yml", ".yaml", ".py", ".csv", ".tsv", ".xml",
  ".svg", ".webmanifest",
]);

const SKIP_DIRS = new Set([
  "node_modules", ".git", "dist", "vector-material", "source_library",
  "originals", ".pytest_cache", ".vercel", "extracted", "assets",
  // Raw text extracted from the source library. These are provenance
  // artefacts: their byte-level fidelity is part of the audit trail.
  "extraction", "legacy",
]);

/** The characters that only ever appear as the first glyph of a mojibake run. */
const MOJIBAKE = /[\u00c2\u00c3\u00e2\u00e3\u00f0\u00f5\u20ac\u0093\u0094\u0092\u0097\u008e\u009d\u0153\u2122\u201a\u201e]/;

function* walk(dir: string): Generator<string> {
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      yield* walk(full);
    } else if (entry.isFile() && TEXT_EXT.has(path.extname(entry.name).toLowerCase())) {
      yield full;
    }
  }
}

/**
 * The guard and the repair tool have to name the artefacts they look for,
 * so they are excluded from their own scan.
 */
const SELF = new Set([
  path.join(ROOT, "tests", "encoding.test.ts"),
  path.join(ROOT, "tools", "encoding", "fix-mojibake.mjs"),
]);

function textFiles(): string[] {
  return [...walk(ROOT)].filter((f) => !SELF.has(path.resolve(f)));
}

describe("text encoding", () => {
  it("reads every text file as valid UTF-8", () => {
    const broken: string[] = [];
    for (const file of textFiles()) {
      const bytes = fs.readFileSync(file);
      try {
        new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      } catch {
        broken.push(path.relative(ROOT, file));
      }
    }
    expect(broken, `not valid UTF-8: ${broken.join(", ")}`).toEqual([]);
  });

  it("contains no mojibake artefacts", () => {
    const dirty: string[] = [];
    for (const file of textFiles()) {
      const bytes = fs.readFileSync(file);
      let text: string;
      try {
        text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
      } catch {
        continue;
      }
      const match = text.match(MOJIBAKE);
      if (match) dirty.push(`${path.relative(ROOT, file)} (${match.length})`);
    }
    expect(dirty, `mojibake found: ${dirty.join(", ")}`).toEqual([]);
  });

  it("keeps the punctuation that the repair restored", () => {
    const main = fs.readFileSync(path.join(ROOT, "src", "main.ts"), "utf8");
    expect(main).toContain("\u2014"); // em dash
    expect(main).toContain("\u00b7"); // middle dot
    expect(main).toContain("\u201c"); // left double quote
    expect(main).not.toMatch(MOJIBAKE);
  });
});
