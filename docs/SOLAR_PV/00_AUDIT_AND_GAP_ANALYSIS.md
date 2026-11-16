# Solar PV Engineering Programme — Audit and Gap Analysis

**Date:** 2026-11-16
**Scope:** Audit of the pre-existing Solar PV pilot course and the platform architecture that hosts it, followed by the gap analysis that drove the redesign.

## 1. What existed before

### 1.1 The pilot course (`solar-pv-pilot`, code PV-101)

The only Solar PV course in the platform was `content/courses/solar-pv-pilot.json`: a small pilot of **3 modules and 4 lessons**:

- Module 1 — Solar energy fundamentals (`pv-pilot-m1`)
- Module 2 — PV cell and module technology (`pv-pilot-m2`)
- Module 3 — System design and fault-finding (`pv-pilot-m3`)

Its four lessons were:

1. `solar-irradiance-and-insolation` — solar irradiance, irradiation, air mass, tilted surfaces, shading.
2. `pv-photovoltaic-conversion` — PV effect, single-diode model, I-V and P-V, temperature.
3. `pv-string-sizing` — string voltage/current, inverter window, cable selection.
4. `pv-array-faults` — mismatch, shading, bypass diodes, diagnostic method.

The pilot was well written at the lesson level (structured blocks, worked examples, question sets, references, integrity records) but it was **not a training programme**. It stopped at string sizing and array faults. It did not cover installation, testing, commissioning, maintenance, professional practice, or any of the six required projects.

### 1.2 Platform architecture

The platform is a TypeScript/Vite application with structured content:

- Course definitions: `content/courses/*.json` (validated against `schemas/course.ts`).
- Lesson documents: `content/lessons/*.json` (validated against `schemas/content.ts`).
- A content gate: `build/validate-content.mjs` (schema, referential integrity, quality, hygiene, VIQS).
- A lesson renderer: `src/ui/lessonBlocks.ts`.
- A PV calculation engine: `engine/pv.ts` (module/string characterisation) and `src/views/labPv.ts`.
- Projects: `src/data/projects.ts`.
- Programme registry: `src/data/program.ts` (courses, pathways, competencies, virtual labs).
- Tests: vitest, 286 tests at baseline.

### 1.3 Baseline validation

`npm run content:validate` passed at baseline: 10 courses, 109 documents, 410 VIQS warnings. The pilot's 4 lessons were among the published documents.

## 2. Gap analysis

### 2.1 Coverage gaps against the required 12-module mission

| Required module | Pilot coverage | Gap |
|---|---|---|
| M1 Introduction to solar energy | Partial (irradiance lesson) | Solar geometry, sun path, shading geometry, resource assessment |
| M2 PV cell and module technology | Partial (conversion + module characteristics not yet split) | Module characteristics lesson was not a separate document |
| M3 Electrical engineering for PV | None | DC circuit laws, AC fundamentals, power factor, earthing |
| M4 System architectures | None | Standalone/grid/hybrid, DC/AC coupling, inverter types, anti-islanding |
| M5 Components and equipment | None | Module/inverter/battery selection, protection, isolation, cables, connectors |
| M6 Site assessment and load analysis | None | Site inspection, shading survey, load inventory, peak demand |
| M7 System design | Partial (string sizing only) | Array sizing, battery sizing, cable and protection design |
| M8 Electrical drawings and documentation | None | SLD, wiring diagrams, schedules, as-built |
| M9 Physical installation | None | Mounting, penetrations, DC wiring, connectors, earthing, labelling |
| M10 Testing and commissioning | None | Inspection, testing, inverter configuration, commissioning records |
| M11 Fault diagnosis | Partial (array faults only) | Inverter, battery and earth faults |
| M12 Maintenance and professional practice | None | Preventive maintenance, monitoring, handover, cost estimation, capstone |

### 2.2 Source and citation gaps

- No source register existed for the PV content.
- Standards were cited in lesson text but not traced to a register with verification status.
- Zimbabwean requirements were not addressed as authority-confirmation items.

### 2.3 Diagram and simulation gaps

- The platform had no PV-specific engineering diagram library. Lessons relied on generic diagram kinds.
- No transparent sizing simulation existed; the existing PV lab covered module/string characterisation only.

### 2.4 Assessment gaps

- The pilot had knowledge checks but no engineering-judgement questions at the level required for a design programme.
- No projects A-F with bills of quantities, drawings and commissioning deliverables.
- No capstone assessment.

### 2.5 Competency gaps

The course JSON referenced competency ids that did not exist in `src/data/program.ts`: `C2.8`, `C2.9`, `C4.2`, `C4.3`, `C6.9`, `C8.3`. Of these, `C2.9` and `C6.9` do not exist in the VECTOR competency framework at all.

### 2.6 Platform gaps

- No route for a PV Design Studio.
- No virtual lab entry for the Design Studio.
- The pilot course was still registered in `program.ts` and imported by tests.

## 3. Decisions taken

1. Create a new course `solar-pv-engineering` (code `PV-201`) with 12 modules and 23 lessons rather than inflate the pilot.
2. Re-home the 4 high-quality pilot lessons into the new course (`solar-irradiance-and-insolation` → `pv-m1`, `pv-photovoltaic-conversion` → `pv-m2`, `pv-string-sizing` → `pv-m7`, `pv-array-faults` → `pv-m11`) without deleting their content.
3. Build a dedicated PV figure library with 22 labelled SVG engineering figures and hook them into the lesson renderer via new diagram kinds.
4. Add a pure calculation module `engine/pvDesign.ts` and a Design Studio view `#/lab-pv-design`, rather than inflate the existing I-V lab.
5. Keep standards citations at title/year level and mark edition verification honestly; describe Zimbabwean requirements as authority-confirmation items.
6. Preserve the pre-existing uncommitted user changes (schematic work, solver changes) and not revert them.
7. Remove the non-existent competency ids `C2.9` and `C6.9` from the course and from lesson evidence, and add the missing canonical competencies to `program.ts`.

## 4. What was not done and why

- The pilot course file `content/courses/solar-pv-pilot.json` is retained as staged content and is reported as staged by the content gate. It is not registered with the application. Its 4 lessons were migrated in place and now declare `courseId: solar-pv-engineering`.
- An orphaned staged document `content/lessons/solar-pv-pilot-pv-pilot-l8.json` remains staged and is reported as such.
- No real manufacturer datasheet values are asserted anywhere; all numeric module, inverter and battery values are labelled illustrative.
- No Zimbabwean tariff, export limit, licence class, clause number or approval outcome is asserted.
- Physical competence is never claimed from the platform alone; it is marked `verified` only where supervised physical performance is evidenced.
