# 5. Revised Academic Content-Generation Pipeline

The existing agent transforms source documents into structured lessons. That produces superficially complete but academically shallow content. Replace with an 11-stage pipeline with independent agents and review gates.

## 5.1 Stages

1. **Curriculum research** — scope, academic level, prerequisites, established teaching approaches for the subject. Output: subject brief.
2. **Syllabus design** — modules, topics, learning outcomes (Bloom level), dependencies, study hours. Output: syllabus document with objective ids.
3. **Source research** — gather legitimate academic sources; record relevance, reliability, access status, SHA-256 for supplied materials. Output: source register entries.
4. **Concept development** — essential concepts, relationships, mathematical foundations, common misconceptions. Output: concept map.
5. **Instructional design** — how each concept is taught (pattern selection, sequence, blocks). Output: lesson blueprint.
6. **Content development** — explanations, derivations, diagrams, examples, exercises, applications. Output: lesson JSON (draft).
7. **Practical design** — simulations, experiments, investigations, lab sheets. Output: scenario JSON + lab spec.
8. **Assessment design** — items aligned to outcomes, with hints, misconception feedback, rubrics. Output: question sets + blueprint.
9. **Technical verification** — independent check of calculations, models, assumptions, diagrams, technical statements. Output: verification report.
10. **Academic review** — depth, coherence, instructional effectiveness, academic level. Output: review decision.
11. **Publication** — publish only with a defined review status and version.

## 5.2 Specialised agents (proposed)
- **Curriculum Researcher** (stages 1–2)
- **Source Librarian** (stage 3, provenance/SHA-256)
- **Concept Developer** (stage 4)
- **Instructional Designer** (stage 5)
- **Content Author** (stage 6)
- **Practical Designer** (stage 7)
- **Assessment Designer** (stage 8)
- **Technical Verifier** (stage 9) — must be a different agent from the author
- **Academic Reviewer** (stage 10) — must be a different agent from the verifier

No single agent is the sole authority. The content generator never verifies its own output.

## 5.3 Review gates
- Gate A (after stage 3): sources adequate and traceable.
- Gate B (after stage 6): content meets schema and quality rules.
- Gate C (after stage 9): technical verification passed (no open confirmed errors).
- Gate D (after stage 10): academic review approved or approved-with-conditions.

## 5.4 Provenance and integrity
- Preserve source provenance and SHA-256 for every supplied material (already in `provenance.suppliedMaterials`).
- External sources carry `accessed` date and `verification` status.
- Original synthesis is listed separately (`provenance.synthesis`).
- Claims requiring verification are listed (`claimsRequiringVerification` / `verificationNotes`).

## 5.5 Publication status
- `review.status`: `unreviewed` | `in-review` | `approved`.
- `requiresReview` boolean. A document cannot be both "not requiring review" and "unreviewed" (already enforced by the gate).
- Versioned releases: `reviewVersion` incremented on each approved change.

## 5.6 What this changes vs. today
Today: authoring spec → builder → published. Tomorrow: research → syllabus → sources → concepts → instructional design → content → practical → assessment → verification → review → publish. The builder remains the only writer of published files, but it now consumes verified drafts, not raw source transforms.
