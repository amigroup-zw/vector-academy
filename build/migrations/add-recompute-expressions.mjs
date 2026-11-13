/**
 * build/add-recompute-expressions.mjs
 *
 * Adds the `recompute` expression to every guided calculation.
 *
 * A guided calculation asks the learner to enter a number and checks it
 * against a reference. When the reference is a fixed value taken from the
 * authoring session, changing an input changes the question but not the
 * answer, which makes the exercise incoherent. Declaring the relationship
 * between the inputs and the answer lets the platform recompute the expected
 * value from whatever the learner enters, so the check stays meaningful.
 *
 * Each expression below is the governing relationship of its own calculation,
 * read off the worked steps in the same block.
 *
 *   node build/add-recompute-expressions.mjs
 */

import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..", "..");
const LESSONS = resolve(ROOT, "content/lessons");

const EXPRESSIONS = {
  // Resistive loading: R = (V_supply - V_load) / I
  "ef1-b08": "(vs - vload) / i",
  // Power dissipation and case temperature: T_case = T_ambient + P * theta
  "ef2-b06": "tamb + (v * v / r) * theta",
  // Loaded voltage divider, with the lower arm loaded by the source resistance
  "ef3-b06":
    "vs * ((rlo * rl) / (rlo + rl)) / ((rlo * (vs - vout) / vout) + ((rlo * rl) / (rlo + rl)))",
  // Voltage drop on a single-phase pair: dV = 2 * rho * L * I / A
  "ef4-b07": "2 * rho * l * i / a",
  // Maximum source resistance for a permitted loading error
  "ef5-b05": "err * rm / (1 - err)",
  // Two-wire resistance measurement corrected for lead resistance
  "ef6-b06": "rmeas - rlead",
  // Measured voltage against the dangerous-voltage threshold: the value the
  // learner records is the measured voltage itself, so it must track the input.
  "ef7-b08": "v",
  // Thevenin voltage of a divider
  "na-l4-b6": "v * r2 / (r1 + r2)",
  // Expected output of a voltage divider
  "na-l7-b4": "vin * r2 / (r1 + r2)",
  // Voltage divider with a unit check
  "na-l8-b3": "vin * r2 / (r1 + r2)",
  // String power lost to shading with bypass diodes
  "pvf-b07":
    "n * pmp * (g / 1000) * (1 - 0.0035 * dt) - (n - 1) * pmp * (g / 1000) * (1 - 0.0035 * dt)",
  // String open-circuit voltage at the minimum ambient temperature
  "pvs-b08": "N * vocMod * (1 + (beta / 100) * (tmin - 25))",
  // Expected AC output per module
  "irr-b14": "G * A * eta * (1 - 0.0035 * dT) * inv",
  // Diode current in a loaded voltage divider
  "electronic-components-cmp-l14-b03":
    "((vs - vdiode) / rseries - vdiode / rload) * 1000",
};

const readJson = (p) => JSON.parse(readFileSync(p, "utf8"));
const writeJson = (p, data) => writeFileSync(p, `${JSON.stringify(data, null, 2)}\n`, "utf8");

let changed = 0;
let missing = 0;

for (const file of readdirSync(LESSONS).filter((f) => f.endsWith(".json"))) {
  const path = resolve(LESSONS, file);
  const doc = readJson(path);
  let touched = false;

  for (const block of doc.blocks) {
    if (block.type !== "guidedCalculation") continue;
    // A calculation authored with its own expression is already complete.
    if (block.recompute) continue;
    const expression = EXPRESSIONS[block.id];
    if (!expression) {
      console.warn(`  ! no expression declared for ${doc.id}/${block.id}`);
      missing += 1;
      continue;
    }
    // Every key the expression uses must be one of the declared inputs.
    const keys = block.inputs.map((i) => i.key);
    const used = expression.match(/[A-Za-z_][A-Za-z0-9_]*/g) ?? [];
    const unknown = [...new Set(used)].filter((u) => !keys.includes(u));
    if (unknown.length) {
      console.warn(`  ! ${doc.id}/${block.id} uses undeclared input(s): ${unknown.join(", ")}`);
      missing += 1;
      continue;
    }
    block.recompute = expression;
    touched = true;
  }

  if (touched) {
    writeJson(path, doc);
    changed += 1;
  }
}

console.log(`\n${changed} document(s) updated. ${missing} warning(s).`);
