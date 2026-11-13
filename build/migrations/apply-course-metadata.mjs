/**
 * build/apply-course-metadata.mjs
 *
 * Adds the VECTOR curriculum metadata block to the course files that predate
 * the authoring pipeline, so that every course in the programme declares:
 *
 *   - where it sits in the six-level VECTOR curriculum architecture,
 *   - which blueprint modules it delivers,
 *   - what delivery tier it operates at, and therefore what it can evidence,
 *   - the licensing category of its source material,
 *   - the jurisdictional note that must accompany any safety content,
 *   - the canonical VECTOR competency ids it addresses, and
 *   - the source documents it was built from, with their SHA-256.
 *
 * The metadata is verified against the source register, so a course cannot
 * declare a document the programme does not hold.
 *
 *   node build/apply-course-metadata.mjs
 */

import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..", "..");
const COURSE_DIR = resolve(ROOT, "content/courses");
const REGISTER = JSON.parse(readFileSync(resolve(ROOT, "content/authoring/sources.json"), "utf8"));
const KNOWN = new Set(REGISTER.sources.map((s) => s.documentId));

const readJson = (p) => JSON.parse(readFileSync(p, "utf8"));
const writeJson = (p, data) => writeFileSync(p, `${JSON.stringify(data, null, 2)}\n`, "utf8");

const RESEARCH = ["DOC-VP001-CURRICULUM", "DOC-VP001-COMPETENCY", "DOC-VP001-ASSESSMENT"];

const SOURCE_BY_ID = new Map(REGISTER.sources.map((s) => [s.documentId, s]));

/** Resolves a source document id into the full record the course schema carries. */
function resolveSource(id) {
  const entry = SOURCE_BY_ID.get(id);
  if (!entry) {
    throw new Error(
      `Unresolved course source document "${id}". Add it to content/authoring/sources.json first.`,
    );
  }
  return {
    documentId: entry.documentId,
    label: entry.label,
    filename: entry.filename,
    subject: entry.subject,
    sha256: entry.sha256,
    pages: entry.pages,
    usage: entry.usage,
    verified: entry.verified,
    access: entry.access,
  };
}

const METADATA = {
  "electrical-fundamentals": {
    level: 1,
    strand: "S1 Electrical science & mathematics",
    blueprintModules: ["FND-01", "FND-05", "FND-06", "DIA-01"],
    deliveryTier: "Tier 1 - Vector Engine scenario",
    licensingCategory: "B - reference/link/verify",
    jurisdictionNote:
      "This course teaches hazard recognition and the principles of safe isolation. It does not describe a binding duty in any jurisdiction and does not authorise work on live systems. Safe-isolation duties, proving dead and any permit or lockout requirement are governed by local regulation, by the standard adopted in your jurisdiction and by your employer's procedures. Confirm what applies where you work before you carry out any task described here.",
    competencyIds: ["C1.1", "C1.2", "C3.2", "C5.1", "C5.2", "C6.1", "C6.2", "C6.8"],
    sourceDocuments: [...RESEARCH],
  },
  "dc-power-systems": {
    level: 1,
    strand: "S6 Fault diagnosis & repair",
    blueprintModules: ["FND-01", "DIA-02", "DIA-03", "INS-01"],
    deliveryTier: "Tier 1 - Vector Engine scenario",
    licensingCategory: "B - reference/link/verify",
    jurisdictionNote:
      "Cable sizing, protection selection and battery installation are governed by local wiring rules and standards that differ between jurisdictions. The principles and calculations here are educational; the specific limits that apply are those of your jurisdiction and your employer.",
    competencyIds: ["C1.1", "C1.2", "C1.4", "C4.1", "C6.1", "C6.2"],
    sourceDocuments: [...RESEARCH],
  },
  "switching-protection": {
    level: 3,
    strand: "S3 Safety, risk & compliance",
    blueprintModules: ["EQP-03", "SAF-01", "SAF-02", "SAF-03", "SAF-04", "SAF-05", "SAF-06"],
    deliveryTier: "Tier 1 - Vector Engine scenario",
    licensingCategory: "B - reference/link/verify",
    jurisdictionNote:
      "Isolation, lockout/tagout and proving dead are safety-critical activities whose legal basis differs by jurisdiction. The sequence taught here is the generic principle only. It does not replace the statutory requirements, the safe working procedure or the permit system that apply in your jurisdiction, and it does not authorise any person to carry out live work.",
    competencyIds: ["C2.3", "C3.1", "C3.2", "C3.3", "C3.4", "C3.5", "C3.6", "C6.8"],
    sourceDocuments: [...RESEARCH, "DOC-VP001-SAFETY"],
  },
  "measurement-instrumentation": {
    level: 1,
    strand: "S5 Measurement & instrumentation",
    blueprintModules: ["FND-05", "SAF-03", "DIA-02"],
    deliveryTier: "Tier 2 - Virtual bench",
    licensingCategory: "B - reference/link/verify",
    jurisdictionNote:
      "Instrument category ratings, calibration intervals and portable-appliance inspection regimes are set by national legislation and by the standards adopted in your jurisdiction. The content here teaches instrument technique and interpretation; it does not certify an instrument or authorise any particular inspection.",
    competencyIds: ["C5.1", "C5.2", "C5.3", "C5.4", "C5.5", "C3.3"],
    sourceDocuments: [...RESEARCH],
  },
  "solar-pv-pilot": {
    level: 2,
    strand: "S2 Components & equipment",
    blueprintModules: ["EQP-07", "DIA-03", "DIA-06"],
    deliveryTier: "Tier 2 - Virtual bench",
    licensingCategory: "B - reference/link/verify",
    jurisdictionNote:
      "Photovoltaic installation, work on array DC systems and the rules for isolation of a solar array are jurisdiction specific, and the electrical characteristics of an array change with weather. Nothing in this course authorises work on a photovoltaic installation; the applicable national requirements and manufacturer instructions govern.",
    competencyIds: ["C2.7", "C5.1", "C5.3", "C6.1", "C6.2", "C6.5", "C6.8"],
    sourceDocuments: [...RESEARCH, "DOC-AD8BD220DE9D", "DOC-7246E6E2C45C"],
  },
  "network-analysis-dc-phase2": {
    level: 1,
    strand: "S1 Electrical science & mathematics",
    blueprintModules: ["FND-01", "FND-02", "FND-04"],
    deliveryTier: "Tier 1 - Vector Engine scenario",
    licensingCategory: "B - reference/link/verify",
    jurisdictionNote:
      "This course is theory and desk analysis only. It contains no jurisdictional instruction and no live-work instruction. Laboratory work described in the source material is performed at extra-low voltage under supervision, with the safety controls stated in the handout and the applicable rules for your institution or employer.",
    competencyIds: ["C1.1", "C1.2", "C1.4", "C5.3", "C8.2"],
    sourceDocuments: [
      ...RESEARCH,
      "DOC-1D8197A36CC3",
      "DOC-1F313557581E",
      "DOC-169FE0480D71",
      "DOC-12F5D4A7B9E6",
    ],
  },
};

let changed = 0;
for (const [courseId, vector] of Object.entries(METADATA)) {
  for (const id of vector.sourceDocuments) {
    if (!KNOWN.has(id)) {
      console.error(`  ! ${courseId}: unknown source document ${id}`);
      process.exitCode = 1;
    }
  }
  const path = resolve(COURSE_DIR, `${courseId}.json`);
  const course = readJson(path);
  course.vector = { ...vector, sourceDocuments: vector.sourceDocuments.map(resolveSource) };
  writeJson(path, course);
  changed += 1;
  console.log(`  ${courseId.padEnd(32)} level ${vector.level}  ${vector.strand}`);
}
console.log(`\n${changed} course file(s) updated with VECTOR curriculum metadata.`);
