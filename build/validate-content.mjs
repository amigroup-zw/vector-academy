#!/usr/bin/env node
// build/validate-content.mjs
//
// Validates every lesson document in content/lessons against the content
// schema. The application itself quarantines a document that does not meet
// the schema (so one bad file cannot take the platform down); this script is
// the strict gate: it exits non-zero and lists every problem.
//
// Usage:  node build/validate-content.mjs [--quiet]

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const lessonsDir = path.join(root, "content", "lessons");
const quiet = process.argv.includes("--quiet");

// The schema is TypeScript, so it is compiled through the project's own
// toolchain rather than duplicated here.
const { LessonContentDocumentSchema } = await compileSchema();

async function compileSchema() {
  const esbuild = await import("esbuild").catch(() => null);
  if (!esbuild) {
    throw new Error(
      "esbuild is required to validate content. Run the check through `npm run content:validate`.",
    );
  }
  const result = await esbuild.build({
    entryPoints: [path.join(root, "schemas", "content.ts")],
    bundle: true,
    platform: "node",
    format: "cjs",
    write: false,
    logLevel: "silent",
  });
  const code = result.outputFiles[0].text;
  const module = { exports: {} };
  const fn = new Function("module", "exports", "require", code);
  fn(module, module.exports, require);
  return module.exports;
}

async function main() {
  const files = (await readdir(lessonsDir)).filter((f) => f.endsWith(".json"));
  let failed = 0;

  for (const file of files) {
    const full = path.join(lessonsDir, file);
    const raw = JSON.parse(await readFile(full, "utf8"));
    const parsed = LessonContentDocumentSchema.safeParse(raw);
    if (parsed.success) continue;
    failed += 1;
    console.error(`\n${file}`);
    for (const issue of parsed.error.issues) {
      console.error(`  ${issue.path.join(".") || "document"}: ${issue.message}`);
    }
  }

  if (failed > 0) {
    console.error(`\n${failed} of ${files.length} lesson document(s) do not meet the content schema.`);
    process.exit(1);
  }
  if (!quiet) console.log(`All ${files.length} lesson document(s) meet the content schema.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
