import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const scenarioPath = path.join(root, "content", "scenarios", "lamp-12v-open-fuse.json");
const schemaPath = path.join(root, "schemas", "scenario.ts");

const scenario = JSON.parse(fs.readFileSync(scenarioPath, "utf8"));
if (!scenario.scenarioId || !scenario.version || !scenario.circuit || !scenario.fault) {
  console.error("Invalid scenario: missing required fields");
  process.exit(1);
}
console.log("Scenario basic validation passed:", scenario.scenarioId, scenario.version);
// Check fault component exists
const comp = scenario.circuit.components.find((c) => c.id === scenario.fault.componentId);
if (!comp) {
  console.error("Fault component not found in circuit");
  process.exit(1);
}
console.log("Fault component found:", comp.id);
console.log("OK");
