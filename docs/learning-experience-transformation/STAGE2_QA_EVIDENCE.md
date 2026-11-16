# Stage 2 — QA, Evidence, and Technical Review (current ef-l1)

## Reference lesson under review
- **Lesson:** `electrical-fundamentals-ef-l1` — *Charge, Current and the Closed Circuit* (`content/lessons/electrical-fundamentals-ef-l1.json`)
- **Course mapping:** `electrical-fundamentals` / `ef-m1` / `ef-l1` (`contentRef: electrical-fundamentals-ef-l1`)
- **Format:** journey-based (`instructionalPattern: problem-investigation-to-model-to-competence`, 6 experiences, 18 blocks)
- **Date of this pass:** 2026-11-16 (static/code-level QA + content verification; environment did not provide automated in-app screenshot capture)

## 1) Structural and platform QA (static)

| Check | Result | Evidence/notes |
|---|---|---|
| Lesson resolves in course mapping | Pass | `content/courses/electrical-fundamentals.json` maps `ef-l1` → `contentRef: electrical-fundamentals-ef-l1` |
| Journey architecture used | Pass | `experiences` present (6) with `mode`, `purpose`, `framing`, `learnerTask`, `exitCriteria`, `blockIds`; renderer path: `src/main.ts` → `renderExperienceView` when `doc.experiences` present |
| Block references valid | Pass | All experience `blockIds` resolve to existing blocks (programmatic check) |
| Interactive/assessed primitives present | Pass | `guidedCalculation` (`ef1-b15`, recompute `I * t`), `questionSet` with hints/misconceptions/second-tier prompts, `openResponse`, `scenario` transfer tasks, `practical` + evidence table, `workedExample`, `competencyEvidence` |
| Content validation | Pass | `npm run content:validate` — content gate passed (10 published courses, 127 lesson documents, 127 lessons at time of check) |
| Production build | Pass | `npm run build` (`tsc --noEmit && vite build`) succeeded (pre-existing chunk-size/dynamic-import warnings only) |
| Targeted tests | Pass | `npx vitest run tests/contentBlocks.test.ts tests/courses.test.ts` — 43/43 passed |

## 2) Pedagogical / learner-experience QA (design review)

**Strengths observed**
- Opens with an authentic symptom (lamp does not light with switch closed) to create purpose before formalism.
- Progression is coherent for the lesson scope: **hook/fault-finding → concept/model building → derivation/relationship → worked & guided practice + investigation → assessment with feedback → transfer/case study**.
- Includes prediction before investigation (`ef1-b02`), practical evidence capture, misconception correction, formative checks with feedback, and an unfamiliar transfer scenario (filament warm-up/current change) requiring explanation and measurement planning.
- Separates charge (conserved) from energy conversion (key conceptual clarification) and addresses conventional vs electron flow.
- States assumptions/limitations in worked/model contexts and includes unit checks.

**Gaps / refinement opportunities identified**
- **Symbol/display check:** console rendering showed mojibake in earlier inspection, but source JSON contains valid Unicode symbols (e.g. multiplication `×` U+00D7, em dash `—` U+2014). Confirm in-browser rendering across target devices/fonts; prefer plain ASCII equivalents only where they improve clarity.
- No simulation block in this specific lesson (acceptable for charge/current scope, but future enhancement could add a simple charge-flow/ammeter visualization aligned with later resistance/Ohm lessons).
- Practical is specified as physical/simulated with good safety/evidence structure, but in-app UX depends on learner recording externally; richer in-lesson data capture would improve evidence flow (platform capability follow-up).
- Assessment alignment is good for stated objectives; independent transfer relies on concepts (temperature/resistance intuition) that are only lightly foreshadowed — could add a brief bridging note to keep within lesson scope while maintaining rigor.
- Live mobile viewport QA (360/390/430 px) and screenshot evidence are still pending in an interactive browser environment.

## 3) Technical verification (independent recheck)

| Item | Check | Result |
|---|---|---|
| `I = Q/t` and rearrangements | Dimensional/definitional | Correct (A = C/s) |
| Worked example `ef1-b06` | `Q = 1.75 A × 120 s = 210 C`; electrons `210 / 1.602e-19 ≈ 1.311e21` | Correct (rounded appropriately) |
| Guided calculation `ef1-b15` | `Q = 0.5 A × 420 s = 210 C`, `recompute: I*t`, unit C | Correct; tolerance 0.01 C reasonable for exact product |
| Table `ef1-b16` | Row values: 210, 105, 105, 420, 360 C and electron counts (×10^21): 1.31, 0.656→0.66, 0.66, 2.62, 2.25→2.24 (approx) | Consistent/illustrative; minor rounding presentation in source but values reasonable |
| Question `ef1-q1` | `2.0 A × 30 s = 60 C` | Correct |
| Question `ef1-q4` | `1 / 1.602e-19 ≈ 6.24e18` electrons per coulomb/second at 1 A | Correct |
| Applied response `ef1-b09` | `1.75 A × 60 s = 105 C` criterion | Correct |
| Physical claims | Charge conserved; open loop → zero sustained current; voltage possible across open circuit | Correct for introductory DC model as stated |

**Verification conclusion:** No numerical errors found in checked examples/calculations/questions. Claims are appropriate at stated model level with assumptions noted.

## 4) Review/provenance workflow status
- `provenance.requiresReview: true`, `review.status: "unreviewed"` (reviewer unreviewed, 2026-11-12, v3.0.0) — **correctly remains unreviewed**; this QA pass is an engineering/content QA check, not formal subject-matter sign-off.
- `verificationNotes` already record independent recomputation; should be updated to reflect this QA pass and encoding/clarity cleanup if applied.

## 5) Mobile/UX considerations (journey renderer)
- Journey UI uses a responsive rail/stage layout with progress and per-step framing/task/exit criteria (`src/ui/experienceView.ts`, `src/styles/premium.css`). Recent refinements improved instructional flow and mobile stacking/controls, but **live device/viewport verification at 360/390/430 px is still required** (especially for tables, equations, practical checklists, and long open-response prompts) and should be captured with screenshots in an interactive environment.
- Potential overflow risks to watch: wide result/evidence tables (`ef1-b16`, `ef1-b18`) and long identifiers in references — table wrappers/scroll behavior should be confirmed in-browser.

## 6) Recommended next actions
1. Perform in-browser QA of the ef-l1 journey route on desktop and 360/390/430 px widths; capture screenshots and fix any overflow/touch-target issues.
2. Add a brief bridging note in the transfer context if needed to keep temperature/resistance intuition within scope, or ensure prior/next-lesson alignment is explicit.
3. Add/adjust tests for journey rendering or content invariants where useful (experience/block integrity already enforced by schema/content validation and covered in part by existing tests).
4. Obtain formal subject-matter review before changing `review.status`.
5. Apply the same journey-quality rubric and QA template to adjacent lessons (`ef-l2+`) for curriculum coherence.
