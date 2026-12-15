// Job-pack register for the job-first redesign.
//
// Follows the same pattern as src/data/lessonContent.ts: packs are
// discovered from content/job-packs/*.json with an eager glob, validated
// against schemas/jobPack.ts at load time, and any pack that does not meet
// the schema is quarantined (reported, never rendered) so one
// work-in-progress file cannot take the platform down.
//
// Packs are small JSON documents bundled with the app, so the jobs list and
// every pack work fully offline once the PWA is installed.

import { JobPackSchema, type JobPack } from "../../schemas/jobPack";

const modules = import.meta.glob("../../content/job-packs/*.json", {
  eager: true,
  import: "default",
}) as Record<string, unknown>;

/** A pack that failed schema validation, with the reasons why. */
export interface InvalidJobPack {
  /** Source path relative to the project root. */
  path: string;
  id: string | null;
  title: string | null;
  issues: string[];
}

const invalid: InvalidJobPack[] = [];
const valid: JobPack[] = [];
const seenIds = new Set<string>();

for (const [path, raw] of Object.entries(modules)) {
  const sourcePath = path.replace(/^.*content\/job-packs\//, "content/job-packs/");
  const parsed = JobPackSchema.safeParse(raw);
  if (!parsed.success) {
    const meta = (raw ?? {}) as { id?: unknown; title?: unknown };
    invalid.push({
      path: sourcePath,
      id: typeof meta.id === "string" ? meta.id : null,
      title: typeof meta.title === "string" ? meta.title : null,
      issues: parsed.error.issues.map((i) => `${i.path.join(".") || "document"} ${i.message}`),
    });
    continue;
  }
  if (seenIds.has(parsed.data.id)) {
    invalid.push({
      path: sourcePath,
      id: parsed.data.id,
      title: parsed.data.title,
      issues: [`duplicate job pack id "${parsed.data.id}"`],
    });
    continue;
  }
  seenIds.add(parsed.data.id);
  valid.push(parsed.data);
}

if (invalid.length) {
  console.error(
    `Vector job packs: ${invalid.length} pack(s) did not meet the job-pack schema and were quarantined:\n` +
      invalid.map((d) => `  ${d.path} — ${d.issues.join("; ")}`).join("\n"),
  );
}

/** Packs that meet the schema, in pathway sequence order. */
export const jobPacks: JobPack[] = valid.sort(
  (a, b) => a.sequence - b.sequence || a.id.localeCompare(b.id),
);

/** Packs that failed validation. They are never rendered. */
export const invalidJobPacks: InvalidJobPack[] = invalid;

const byId = new Map(jobPacks.map((pack) => [pack.id, pack]));

export function jobPack(id: string): JobPack | null {
  return byId.get(id) ?? null;
}

/** The pack that follows this one in the pathway, if any. */
export function nextJobPack(id: string): JobPack | null {
  const index = jobPacks.findIndex((pack) => pack.id === id);
  if (index < 0 || index + 1 >= jobPacks.length) return null;
  return jobPacks[index + 1] ?? null;
}
