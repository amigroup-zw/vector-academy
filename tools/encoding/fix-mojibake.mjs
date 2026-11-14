#!/usr/bin/env node
/**
 * Repairs mojibake (double-encoded UTF-8) in the repository's text files.
 *
 * The symptom: characters that should be typographic punctuation — em dash,
 * curly quotes, middle dot, degree sign — appear as sequences such as
 * "â€”", "â€™", "Â·". That is UTF-8 bytes that were decoded as Windows-1252
 * at some point in the content pipeline and then written back out as UTF-8.
 *
 * The repair is exact and reversible: each affected character maps to a
 * single Windows-1252 byte, and the byte runs that form a *valid* UTF-8
 * sequence are decoded back to the original character. Anything that does
 * not decode cleanly is left exactly as it was, so genuine accented text
 * (for example a real "é") is never touched.
 *
 * Usage:
 *   node tools/encoding/fix-mojibake.mjs            # repair in place
 *   node tools/encoding/fix-mojibake.mjs --dry-run  # report only
 *   node tools/encoding/fix-mojibake.mjs --check     # exit 1 if dirty
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

const SKIP_DIRS = new Set([
  "node_modules", ".git", "dist", "vector-material", "source_library",
  "originals", ".pytest_cache", ".vercel", "extracted", "assets",
  // Raw text extracted from the source library. These are provenance
  // artefacts: their byte-level fidelity is part of the audit trail, so
  // they are never rewritten.
  "extraction", "legacy",
]);
const TEXT_EXT = new Set([
  ".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".json", ".jsonl",
  ".html", ".htm", ".css", ".md", ".txt", ".yml", ".yaml", ".py", ".csv",
  ".tsv", ".xml", ".svg", ".webmanifest", ".mjs",
]);

/* ------------------------------------------------------------------ *
 * Windows-1252 <-> Unicode tables
 * ------------------------------------------------------------------ */

const cp1252 = new TextDecoder("windows-1252");
/** byte -> unicode */
const BYTE_TO_CHAR = new Map();
/** unicode -> byte (only for characters that are not plain ASCII) */
const CHAR_TO_BYTE = new Map();
for (let b = 0; b <= 0xff; b++) {
  const ch = cp1252.decode(Uint8Array.of(b));
  BYTE_TO_CHAR.set(b, ch);
  if (b >= 0x80 && ch !== "" && !CHAR_TO_BYTE.has(ch)) CHAR_TO_BYTE.set(ch, b);
}

/** Characters that only ever appear as the first glyph of a mojibake run. */
const LEAD_CHARS = new Set([
  "Â", "Ã", "â", "ð", "Ð", "Ê", "Ñ", "ô", "õ", "Ò", "Ó",
]);

function isReversible(ch) {
  return ch.codePointAt(0) < 0x80 || CHAR_TO_BYTE.has(ch);
}

/* ------------------------------------------------------------------ *
 * Core repair
 * ------------------------------------------------------------------ */

/** Length of the UTF-8 sequence that starts with this byte, or 0 if invalid. */
function utf8SeqLen(byte) {
  if (byte < 0x80) return 1;
  if (byte >= 0xc2 && byte <= 0xdf) return 2;
  if (byte >= 0xe0 && byte <= 0xef) return 3;
  if (byte >= 0xf0 && byte <= 0xf4) return 4;
  return 0;
}

function decodeUtf8Strict(bytes) {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(bytes));
  } catch {
    return null;
  }
}

/**
 * Repairs one maximal run of non-ASCII characters.
 * The run is first mapped to Windows-1252 bytes; byte sequences that decode
 * as valid UTF-8 into a *sensible* character are converted, and everything
 * else is emitted unchanged.
 */
function repairRun(run) {
  const bytes = run.map((ch) => CHAR_TO_BYTE.get(ch));
  let out = "";
  let i = 0;
  let changed = false;
  while (i < bytes.length) {
    const len = utf8SeqLen(bytes[i]);
    let emitted = false;
    if (len > 1 && i + len <= bytes.length) {
      const decoded = decodeUtf8Strict(bytes.slice(i, i + len));
      if (decoded !== null) {
        const cp = decoded.codePointAt(0);
        const isSensible =
          decoded.length === 1 &&
          cp !== 0xfffd &&
          !LEAD_CHARS.has(decoded);
        if (isSensible) {
          out += decoded;
          i += len;
          emitted = true;
          changed = true;
        }
      }
    }
    if (!emitted) {
      out += run[i];
      i += 1;
    }
  }
  return { text: out, changed };
}

/** True when the text still contains a visible mojibake artefact. */
export function hasMojibake(text) {
  return /[\u00c2-\u00c3\u00e2-\u00e3\u00f0\u00f5\u20ac\u009d\u0153\u2122\u201a\u201e]/.test(text);
}

/**
 * Repairs mojibake in a whole string. Runs of characters are processed
 * independently; ASCII characters act as separators.
 */
export function repairText(text) {
  let out = "";
  let changed = false;
  let run = [];

  const flush = () => {
    if (!run.length) return;
    const res = repairRun(run);
    out += res.text;
    if (res.changed) changed = true;
    run = [];
  };

  for (const ch of text) {
    if (ch.codePointAt(0) < 0x80) {
      flush();
      out += ch;
      continue;
    }
    if (!isReversible(ch)) {
      flush();
      out += ch;
      continue;
    }
    run.push(ch);
  }
  flush();
  return { text: out, changed };
}

/* ------------------------------------------------------------------ *
 * File walking
 * ------------------------------------------------------------------ */

function* walk(dir) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    if (entry.name.startsWith(".") && entry.name !== ".") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      yield* walk(full);
    } else if (entry.isFile()) {
      yield full;
    }
  }
}

function isTextFile(file) {
  const ext = path.extname(file).toLowerCase();
  if (!TEXT_EXT.has(ext)) return false;
  const stat = fs.statSync(file);
  if (stat.size > 8 * 1024 * 1024) return false;
  return true;
}

function looksBinary(file) {
  const fd = fs.openSync(file, "r");
  try {
    const buf = Buffer.alloc(4096);
    const read = fs.readSync(fd, buf, 0, 4096, 0);
    for (let i = 0; i < read; i++) if (buf[i] === 0) return true;
    return false;
  } finally {
    fs.closeSync(fd);
  }
}

/* ------------------------------------------------------------------ *
 * Main
 * ------------------------------------------------------------------ */

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const check = args.includes("--check");

const files = [];
for (const file of walk(ROOT)) {
  if (!isTextFile(file)) continue;
  if (looksBinary(file)) continue;
  // The repair tool itself contains the very sequences it looks for.
  if (path.resolve(file) === path.resolve(fileURLToPath(import.meta.url))) continue;
  files.push(file);
}

const report = [];
let dirty = 0;

for (const file of files) {
  const raw = fs.readFileSync(file);
  let text;
  try {
    // `ignoreBOM: true` keeps a byte-order mark as a U+FEFF character
    // instead of silently removing it, so it survives the rewrite.
    text = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(raw);
  } catch {
    continue; // not valid UTF-8: leave alone
  }
  if (!hasMojibake(text)) continue;

  let current = text;
  let passes = 0;
  let changed = false;
  // One pass is normally enough; repeat in case of double double-encoding.
  while (passes < 3) {
    const res = repairText(current);
    passes += 1;
    if (!res.changed) break;
    current = res.text;
    changed = true;
  }
  if (!changed || current === text) continue;

  dirty += 1;
  const rel = path.relative(ROOT, file);
  const before = (text.match(/[\u00c2-\u00c3\u00e2-\u00e3\u20ac\u009d\u0153\u2122]/g) || []).length;
  const after = (current.match(/[\u00c2-\u00c3\u00e2-\u00e3\u20ac\u009d\u0153\u2122]/g) || []).length;
  report.push({ rel, before, after, passes });

  if (!dryRun && !check) {
    // Preserve the original line-ending style and BOM.
    const hadBom = raw[0] === 0xef && raw[1] === 0xbb && raw[2] === 0xbf;
    const body = hadBom ? current.slice(1) : current;
    fs.writeFileSync(file, Buffer.concat([hadBom ? Buffer.from([0xef, 0xbb, 0xbf]) : Buffer.alloc(0), Buffer.from(body, "utf8")]));
  }
}

report.sort((a, b) => b.before - a.before);
for (const r of report) {
  console.log(`${String(r.before).padStart(4)} -> ${String(r.after).padStart(3)}  ${r.rel}`);
}
console.log(`\n${report.length} file(s) ${dryRun || check ? "would be" : "were"} repaired, ${dirty} total.`);
if (check && report.length) process.exitCode = 1;
