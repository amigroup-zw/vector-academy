/**
 * build/add-missing-provenance.mjs
 *
 * The four authored Solar PV lesson documents were written without a
 * provenance record. They passed the schema only because the schema supplies
 * a default, which meant the platform had no record of who wrote them, from
 * what, or when - the richest lessons in the programme had the weakest audit
 * trail.
 *
 * This script adds the provenance record to any document that is missing one,
 * stating what it is and where it came from.
 *
 *   node build/add-missing-provenance.mjs
 */

import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..", "..");
const LESSONS = resolve(ROOT, "content/lessons");

/** Provenance note per document id, written for the document it describes. */
const NOTES = {
  "pv-array-faults":
    "Authored for the Solar PV pilot course from the Vector Phase 1 curriculum blueprint and the " +
    "Electronics and Renewable Energy source material in the VECTOR source library. Awaiting " +
    "subject-matter review before release.",
  "pv-photovoltaic-conversion":
    "Authored for the Solar PV pilot course from the Vector Phase 1 curriculum blueprint and the " +
    "Electronic of Renewable Energy Sources lectures in the VECTOR source library. Awaiting " +
    "subject-matter review before release.",
  "pv-string-sizing":
    "Authored for the Solar PV pilot course from the Vector Phase 1 curriculum blueprint and the " +
    "Electronic of Renewable Energy Sources lectures in the VECTOR source library. Awaiting " +
    "subject-matter review before release.",
  "solar-irradiance-and-insolation":
    "Authored for the Solar PV pilot course from the Vector Phase 1 curriculum blueprint and the " +
    "Electronic of Renewable Energy Sources lectures in the VECTOR source library. Awaiting " +
    "subject-matter review before release.",
};

const readJson = (p) => JSON.parse(readFileSync(p, "utf8"));
const writeJson = (p, data) => writeFileSync(p, `${JSON.stringify(data, null, 2)}\n`, "utf8");

let changed = 0;

for (const file of readdirSync(LESSONS).filter((f) => f.endsWith(".json"))) {
  const path = resolve(LESSONS, file);
  const doc = readJson(path);
  if (!doc || typeof doc !== "object" || !Array.isArray(doc.blocks)) continue;
  if (doc.provenance) continue;

  const note = NOTES[doc.id];
  if (!note) {
    console.warn(`  ! no provenance note written for ${doc.id}`);
    continue;
  }

  doc.provenance = {
    origin: "authored",
    sourceLessonId: doc.id,
    migratedAt: "2026-11-12",
    requiresReview: true,
    note,
  };
  writeJson(path, doc);
  changed += 1;
  console.log(`  provenance added to ${doc.id}`);
}

console.log(`\n${changed} document(s) given a provenance record.`);
