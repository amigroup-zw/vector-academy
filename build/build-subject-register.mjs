/**
 * build/build-subject-register.mjs
 *
 * Builds the VECTOR subject register from the source library inventory.
 *
 * The register is what makes the programme legible as a whole: it records
 * every subject in the VECTOR source library, how much material each one
 * holds, which of its documents have been extracted, and whether the
 * platform currently teaches that subject.
 *
 * It is generated rather than maintained by hand so that it cannot drift
 * away from the inventory it describes.
 *
 *   node build/build-subject-register.mjs
 */

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const INVENTORY = resolve(ROOT, "VECTOR/source_library/inventory/document_inventory.csv");
const TEXT_INDEX = resolve(ROOT, "VECTOR/extraction/text_index.json");
const OUT = resolve(ROOT, "content/subjects/vector-subjects.json");

/** Subject folder name -> how the platform presents it. */
const CATALOGUE = {
  Electroacoustics: {
    title: "Electroacoustics",
    status: "mapped",
    note: "Source library holds lectures, eight laboratory exercises and three examination papers. Not yet authored into a course; the electroacoustics test papers are the most immediate candidate because they carry complete multiple-choice question sets.",
  },
  "Electronic Components and Sensors": {
    title: "Electronic Components and Sensors",
    status: "authored",
    courseId: "electronic-components",
    note: "Authored as the Electronic Components and Semiconductor Devices course, which draws on the passive components, diode, transistor, thyristor, op-amp, power supply and sensor lectures.",
  },
  "Electronic of Renewable Energy Sources": {
    title: "Electronic of Renewable Energy Sources",
    status: "partially-authored",
    courseId: "solar-pv-pilot",
    note: "The solar PV pilot course covers the photovoltaic part of this subject. The tidal energy conversion seminar and the remaining renewable material are not yet authored.",
  },
  "Electronic Technology": {
    title: "Electronic Technology",
    status: "mapped",
    note: "Covers introduction to CAD, 3D printing, engineering materials, components, power supplies, PCB design and construction, plus CAD and drawing laboratory submissions. This material supports the installation and construction strands of the blueprint and is not yet authored.",
  },
  electronics: {
    title: "Electronics Fundamentals",
    status: "authored",
    courseId: "network-analysis-dc-phase2",
    note: "Electronics L1 and L2 lectures and the electronics laboratory form the basis of the Network Analysis Fundamentals (DC) course and of the diode laboratory material used in the Electronic Components course.",
  },
  "Embedded systems": {
    title: "Embedded Systems",
    status: "authored",
    courseId: "microcontrollers-embedded",
    note: "The two merged lecture compilations and the final project material support the Microcontrollers and Embedded Systems course.",
  },
  "Fundamentals of Telecommunication": {
    title: "Fundamentals of Telecommunication",
    status: "authored",
    courseId: "telecommunications-fundamentals",
    note: "Five lectures, a review compilation and six laboratory handbooks covering AM, ASK, FM and PM, FSK and PSK, optical fibre transmission and fibre splicing.",
  },
  "Introduction to Microcontrollers": {
    title: "Introduction to Microcontrollers",
    status: "authored",
    courseId: "microcontrollers-embedded",
    note: "Covers number bases and logic, logic optimisation, combinational and sequential logic, hardware description language, memories, hardware and the microcontroller families.",
  },
  "Medical Electronics": {
    title: "Medical Electronics",
    status: "mapped",
    note: "Four lecture notes, a revision document, an Anki deck and an EEG neurofeedback seminar. This subject sits outside the industrial electrical blueprint and would need clinical and regulatory review before it could be taught.",
  },
  Microcontrollers: {
    title: "Microcontrollers",
    status: "authored",
    courseId: "microcontrollers-embedded",
    note: "Combined lectures 1 to 9, the market view, low power design and the ARM introduction support the Microcontrollers and Embedded Systems course.",
  },
  Optoelectronics: {
    title: "Optoelectronics",
    status: "mapped",
    note: "Thirteen slide sets plus a merged deck, a project report and a wearables seminar. Substantial and well extractable; the natural next course after Electronic Components, because the optocoupler and photodiode material builds directly on the diode content already authored.",
  },
};

/** Parse the inventory CSV without pulling in a dependency. */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else quoted = false;
      } else field += ch;
      continue;
    }
    if (ch === '"') {
      quoted = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (ch !== "\r") {
      field += ch;
    }
  }
  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }
  const header = rows.shift();
  return rows
    .filter((r) => r.length === header.length)
    .map((r) => Object.fromEntries(header.map((h, i) => [h.trim(), r[i]])));
}

const inventory = parseCsv(readFileSync(INVENTORY, "utf8"));
const textIndex = JSON.parse(readFileSync(TEXT_INDEX, "utf8"));

const extractedBySubject = new Map();
for (const doc of textIndex.documents) {
  extractedBySubject.set(doc.subject, (extractedBySubject.get(doc.subject) ?? 0) + 1);
}

const subjects = new Map();
for (const row of inventory) {
  const subject = row.likely_subject;
  if (!subject) continue;
  if (!subjects.has(subject)) {
    subjects.set(subject, {
      id: subject.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
      title: CATALOGUE[subject]?.title ?? subject,
      sourceFolder: subject,
      documents: 0,
      pages: 0,
      laboratoryHandouts: 0,
      assessmentDocuments: 0,
      lectureDocuments: 0,
      extractedDocuments: extractedBySubject.get(subject) ?? 0,
      documentsWithDiagrams: 0,
      documentsWithEquations: 0,
      status: CATALOGUE[subject]?.status ?? "mapped",
      courseId: CATALOGUE[subject]?.courseId ?? null,
      note: CATALOGUE[subject]?.note ?? "",
    });
  }
  const entry = subjects.get(subject);
  entry.documents += 1;
  entry.pages += Number(row.page_count || 0);
  if (row.presence_laboratory_procedures === "True") entry.laboratoryHandouts += 1;
  if (row.presence_assessments === "True") entry.assessmentDocuments += 1;
  if (row.document_type === "lecture notes" || row.document_type === "lecture slides") {
    entry.lectureDocuments += 1;
  }
  if (row.presence_diagrams === "True") entry.documentsWithDiagrams += 1;
  if (row.presence_equations === "True") entry.documentsWithEquations += 1;
}

const list = [...subjects.values()].sort((a, b) => b.pages - a.pages);
const output = {
  generatedAt: "2026-11-12",
  source: "VECTOR/source_library/inventory/document_inventory.csv",
  method:
    "Counts are derived from the VECTOR source library inventory. " +
    "Extracted documents are those whose page text has been extracted by VECTOR/scripts/extract_text.py.",
  totals: {
    subjects: list.length,
    documents: list.reduce((n, s) => n + s.documents, 0),
    pages: list.reduce((n, s) => n + s.pages, 0),
    extractedDocuments: list.reduce((n, s) => n + s.extractedDocuments, 0),
    authoredSubjects: list.filter((s) => s.status === "authored").length,
    mappedSubjects: list.filter((s) => s.status !== "authored").length,
  },
  subjects: list,
};

mkdirSync(resolve(ROOT, "content/subjects"), { recursive: true });
writeFileSync(OUT, `${JSON.stringify(output, null, 2)}\n`, "utf8");
console.log(
  `Subject register: ${output.totals.subjects} subjects, ${output.totals.documents} documents, ` +
    `${output.totals.pages} pages (${output.totals.authoredSubjects} authored).`,
);
