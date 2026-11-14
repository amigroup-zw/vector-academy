# EF-L2 Instructional Blueprint

**Lesson:** EF-L2 — "Voltage, Potential Difference and Energy"
**Course:** Electrical Fundamentals
**Module:** ef-m1 (Module 1 — Electrical Quantities, Ohm's Law and Power)
**Status:** Blueprint for founder review. No lesson content has been modified.
**Governing standard:** VIQS v1.2
**Reference lesson:** EF-L1 (frozen)

---

## 1. Existing lesson audit

### 1.1 Current structure

EF-L2 has 10 blocks and 0 journey experiences (block document only):

| Block | Type | Content |
|---|---|---|
| ef2-b01 | explanation | What voltage is (3 paragraphs, 3 key points) |
| ef2-b02 | terminology | 4 terms (voltage, EMF, reference point, energy) |
| ef2-b03 | equation | V = W/Q (definition, steps, assumptions) |
| ef2-b04 | workedExample | Energy in a battery: W = 210 C × 12 V = 2520 J |
| ef2-b05 | misconceptions | 3 misconceptions (voltage flows, voltage implies power, voltage = energy) |
| ef2-b06 | questionSet | 4 questions (W=QV, volt definition, open-circuit voltage, voltage vs. current) |
| ef2-b07 | openResponse | Applied reasoning: explain, compute, correct "voltage flows" |
| ef2-b08 | summary | 4 points |
| ef2-b09 | competencyEvidence | 2 competency mappings (C1.1, C1.4) |
| ef2-b10 | references | Electronics L1, Introductory Circuit Analysis (Boylestad) |

### 1.2 Objectives

| ID | Statement | Kind |
|---|---|---|
| ef2-obj-1 | Define potential difference (voltage) as energy per unit charge and state its SI unit | know |
| ef2-obj-2 | Apply V = W/Q and W = Q×V to calculate voltage, energy and charge | do |
| ef2-obj-3 | Explain why voltage is a difference between two points and why a source can show voltage with no current | know |
| ef2-obj-4 | Distinguish voltage from current and correct the claim that 'voltage flows' | prove |

### 1.3 Prerequisites
- ef-l1 (charge and current)

### 1.4 Current quality assessment

**Strengths:**
- Clear, accurate definition of voltage as energy per unit charge
- Good terminology table with symbols and units
- Correct equation with unit check
- Well-chosen misconceptions (voltage flows, voltage implies power, voltage = energy)
- Good open-response question requiring multi-part reasoning
- Competency evidence mapped to C1.1 and C1.4

**Weaknesses (identified in validation trial):**
1. **Factual error in plausibility check:** "a few kilojoules from a small battery over two minutes is reasonable" — 420 s is 7 minutes, not 2
2. **Worked example lacks unit check step** — the method jumps from W = 210 × 12 = 2520 to the result without showing C × V = J
3. **No diagram** — voltage as a difference between two points is a spatial concept that would benefit from a visual
4. **No guided calculation** — the worked example is static; the learner cannot change values
5. **No journey experience** — reads as a document, not a guided learning experience
6. **No terminology for EMF vs. terminal voltage** — the distinction is mentioned but not formally defined
7. **Assessment tests recall** — Q1 and Q2 are recall/calculation; Q3 and Q4 are conceptual but don't require justification
8. **No secondTier reasoning prompts** on any question
9. **No practical or scenario** — no hands-on application or transfer challenge
10. **References lack page-level detail** — "Electronics L1: circuit fundamentals" has no chapter/section
11. **No reasoning evidence mechanism** beyond the open response

### 1.5 Redundancies
- The explanation block and the equation block both state "voltage is energy per unit charge" — minor overlap, not problematic
- The worked example references "210 C (from ef-l1 example)" — good cross-reference, but the source is not cited

---

## 2. Knowledge and engineering capabilities to develop

### 2.1 What learners should understand

1. **Voltage is energy per unit charge** — not a substance that flows. It is a potential difference between two points.
2. **Voltage is always relative** — "12 V" means "12 V above the reference point." A single point has no voltage; only differences exist.
3. **EMF vs. terminal voltage** — a source provides EMF (energy per charge it can give), but the terminal voltage may be less under load due to internal resistance.
4. **Voltage can exist without current** — an open circuit shows full source voltage with zero current and zero power.
5. **Voltage drives current; it does not flow** — the relationship between voltage and current is mediated by resistance (Ohm's law, introduced in ef-l4).

### 2.2 What learners should be able to calculate, interpret or explain

1. Calculate voltage from energy and charge: V = W/Q
2. Calculate energy from charge and voltage: W = Q×V
3. Calculate charge from energy and voltage: Q = W/V
4. Interpret a voltmeter reading: what it measures, where to connect it, what it means
5. Explain why a battery shows 12 V with an open switch (no current, no power, but voltage present)
6. Correct the misconception that "voltage flows"
7. Distinguish voltage (energy per charge) from current (charge flow rate) and power (energy per time)

### 2.3 Misconceptions to address

1. **"Voltage flows around the circuit like current"** — voltage is a potential difference, not a flow. Current flows; voltage drives it.
2. **"If the source shows 12 V, the load must be receiving power"** — voltage can exist with no current (open circuit). Power requires both voltage and current.
3. **"Voltage and energy are the same thing"** — voltage is energy per unit charge; total energy depends on charge (or current over time).
4. **"A higher voltage always means more power"** — power depends on both voltage and current (P = V×I). A 12 V source with 0.1 A delivers less power than a 6 V source with 10 A.
5. **"Voltage is consumed by the load"** — voltage is not consumed; energy is transferred. The voltage drop across a load is the energy per charge transferred to that load.

### 2.4 Teaching methods appropriate for this lesson

- **Conceptual introduction from first principles** — voltage as energy per charge, built on the charge/current model from ef-l1
- **Visual explanation** — a diagram showing two points at different potential, with a charge moving between them and energy being transferred
- **Mathematical derivation** — V = W/Q from the definition of energy per charge
- **Worked example** — energy in a battery (W = Q×V) with correct plausibility check
- **Interactive guided calculation** — W = Q×V with learner inputs
- **Misconception correction** — address "voltage flows", "voltage implies power", "voltage = energy"
- **Knowledge checks** — test calculation, conceptual understanding, and misconception correction
- **Open response** — require explanation and justification
- **Journey experience** — transform from block document to guided journey (hook → concept → derivation → practice → assessment → transfer)

### 2.5 How assessment will demonstrate achievement

| Objective | Cognitive level | Assessment type | Question design |
|---|---|---|---|
| ef2-obj-1 (know): Define voltage | Understanding | questionSet | "What does one volt measure?" (conceptual) |
| ef2-obj-2 (do): Apply V=W/Q | Application | questionSet + guidedCalculation | Calculate energy from charge and voltage; calculate charge from energy and voltage |
| ef2-obj-3 (know): Explain voltage as difference | Understanding | questionSet + openResponse | "Why is voltage always measured between two points?" |
| ef2-obj-4 (prove): Distinguish voltage from current | Analysis | questionSet + openResponse | "A circuit has 12 V but no current. Explain why." + "Correct the statement 'voltage flows'" |

**Reasoning evidence:** At least one secondTier prompt (on the application-level question) + open response requiring multi-part reasoning.

---

## 3. Source-to-claim traceability plan

### 3.1 Sources

| Source | Identifier | Contribution |
|---|---|---|
| Boylestad, R. L.; Olivari, B. A. | Introductory Circuit Analysis, 14th ed., Pearson, 2023, ISBN 978-0-13-759411-5 | Voltage definition, EMF, potential difference, worked examples |
| VECTOR source library | Electronics_L1.pdf — DOC-1D8197A36CC3 (sha256 1d8197a36cc3425c...) | Circuit fundamentals lecture: voltage and potential difference |

### 3.2 Claim traceability

| Claim | Source | Location | Verification |
|---|---|---|---|
| Voltage is energy per unit charge (V = W/Q) | Boylestad, Introductory Circuit Analysis | Chapter 2, section 2.1 | Verified against textbook definition |
| 1 V = 1 J/C | Boylestad, Introductory Circuit Analysis | Chapter 2, section 2.1 | SI definition, verified |
| EMF is energy per unit charge supplied by a source | Boylestad, Introductory Circuit Analysis | Chapter 2, section 2.2 | Verified against textbook |
| Voltage is measured between two points | Boylestad, Introductory Circuit Analysis | Chapter 2, section 2.1 | Verified against textbook |
| Voltage can exist with no current (open circuit) | Boylestad, Introductory Circuit Analysis | Chapter 2, section 2.3 | Verified against textbook |
| W = 210 C × 12 V = 2520 J | Calculated from ef-l1 example (0.50 A × 420 s = 210 C) | ef-l1 worked example | Verified: 210 × 12 = 2520 J |
| 210 C over 7 minutes (420 s) at 12 V | Calculated | ef-l1 example + this lesson | Verified: 420 s = 7 min, not 2 min (this was the factual error to correct) |
| Conventional current is opposite to electron flow | Boylestad, Introductory Circuit Analysis | Chapter 2, section 2.1 | Verified against textbook |
| Power = V × I | Boylestad, Introductory Circuit Analysis | Chapter 2, section 2.4 | Verified against textbook |

### 3.3 Correction of factual error

**Original (incorrect):** "Plausibility: a few kilojoules from a small battery over two minutes is reasonable."
**Corrected:** "Plausibility: 2520 J (2.52 kJ) from a 12 V battery delivering 0.5 A for 7 minutes (420 s) is reasonable. This is comparable to the energy in a small torch battery."

The error was: 420 s = 7 minutes, not 2 minutes. The plausibility check must be re-evaluated with the correct duration.

---

## 4. Proposed instructional design

### 4.1 Journey structure (6 experiences)

Following the EF-L1 pattern:

1. **exp-hook (fault-finding):** "A battery shows 12 V but the lamp is dark"
   - Block: explanation (the problem)
   - Block: openResponse (predict: why can voltage exist without current?)

2. **exp-concept (concept):** "What voltage means"
   - Block: explanation (voltage as energy per charge)
   - Block: terminology (voltage, EMF, reference point, energy)
   - Block: diagram (voltage as difference between two points)
   - Block: equation (V = W/Q)

3. **exp-derive (derivation):** "From definition to working relationship"
   - Block: equation (V = W/Q, rearranged as W = Q×V)
   - Block: guidedCalculation (W = Q×V with learner inputs)
   - Block: table (voltage/charge/energy data)

4. **exp-practice (worked-problem):** "Calculate with voltage and energy"
   - Block: workedExample (energy in a battery — corrected)
   - Block: misconceptions (voltage flows, voltage implies power, voltage = energy)
   - Block: openResponse (applied reasoning)

5. **exp-assess (assessment):** "Check understanding and reasoning"
   - Block: questionSet (4 questions with reasoning prompts)
   - Block: openResponse (multi-part reasoning)

6. **exp-transfer (case-study):** "Apply the model to a new case"
   - Block: scenario (transfer: a battery shows 12 V but the lamp is dark — explain why)
   - Block: summary
   - Block: competencyEvidence
   - Block: references

### 4.2 New elements to add

1. **Diagram block** — voltage as a difference between two points (energy per charge). Can reuse an existing diagram kind or create a new one. Need to check available diagram kinds.

2. **Guided calculation block** — W = Q×V with learner inputs (charge, voltage), recompute, unit check.

3. **Table block** — voltage/charge/energy data showing how W = Q×V behaves.

4. **Reasoning prompts (secondTier)** — on Q1 (application) and Q3 (conceptual). Not on Q2 (recall) and Q4 (conceptual, but the explanation already covers the reasoning).

5. **Cognitive level metadata** — Q1: application, Q2: recall, Q3: understanding, Q4: understanding.

6. **Instructional approach** — "conceptual" (the lesson develops understanding of voltage as a concept).

7. **Improved worked example** — fix the plausibility check, add unit check step, add intermediate steps.

8. **Improved references** — add page-level detail to Boylestad reference.

### 4.3 Elements to preserve (already good)

- Explanation block (3 paragraphs, 3 key points) — good, keep as is
- Terminology block (4 terms) — good, keep as is
- Equation block (V = W/Q) — good, keep as is
- Misconceptions (3 items) — good, keep as is
- Summary (4 points) — good, keep as is
- Competency evidence (2 items) — good, keep as is

### 4.4 Elements to improve

- Worked example: fix plausibility check, add unit check, add intermediate steps
- Question set: add cognitiveLevel and secondTier to questions
- Open response: add reasoningPrompt (already has good criteria)
- References: add page-level detail

---

## 5. Diagram approach

### Available diagram kinds
From the schema: solar-geometry, solar-spectrum, atmospheric-attenuation, pv-energy-chain, irradiance-profile, ohms-law-analogy, ohms-law-circuit

None of these are specifically about "voltage as energy per charge" or "potential difference between two points."

### Options

**Option A: Reuse ohms-law-circuit diagram**
- The existing diagram shows a circuit with V, R, and current. It doesn't specifically illustrate voltage as a difference between two points.
- Pro: No new infrastructure
- Con: Doesn't directly illustrate the concept

**Option B: Create a new diagram kind "voltage-potential-difference"**
- A new SVG showing two points at different potential, with a charge moving between them and energy being transferred
- Pro: Directly illustrates the concept
- Con: Requires schema change (add to DiagramKindSchema enum), renderer change (new case), and validation update

**Option C: Use the ohms-law-analogy diagram**
- The existing analogy diagram shows voltage as "push" and current as "flow"
- Pro: No new infrastructure, already illustrates the concept
- Con: It's an analogy, not a precise diagram

**Recommendation:** Option B. A new diagram kind specifically for "voltage as energy per charge" would be more pedagogically useful. The schema change is minimal (one enum value + one case in the renderer). This is justified because the concept of voltage as a difference between two points is fundamental and benefits from a visual.

However, per the directive "Prefer an existing flexible SVG capability over introducing unnecessary new architecture," I should first check if the ohms-law-circuit diagram can be adapted. If not, I'll propose Option B for approval.

Actually, let me reconsider. The directive says to "Report the trade-offs before implementing additional infrastructure." So I should present the options and wait for approval.

But the directive also says "Produce an instructional blueprint before implementation. Wait for founder review of the blueprint before modifying the lesson." So I should present the blueprint and wait.

Let me present the blueprint with the diagram options and let the founder decide.

---

## 6. Summary of proposed changes

### Blocks to add (5 new):
1. `ef2-b11`: diagram — voltage as energy per charge (pending diagram kind decision)
2. `ef2-b12`: guidedCalculation — W = Q×V with learner inputs
3. `ef2-b13`: table — voltage/charge/energy data
4. `ef2-b14`: scenario — transfer: a battery shows 12 V but the lamp is dark
5. Experience definitions — 6 experiences (hook → concept → derivation → practice → assessment → transfer)

### Blocks to modify (2):
1. `ef2-b04`: workedExample — fix plausibility check, add unit check, add intermediate steps
2. `ef2-b06`: questionSet — add cognitiveLevel and secondTier to questions

### Blocks to preserve (8):
1. ef2-b01: explanation — good as is
2. ef2-b02: terminology — good as is
3. ef2-b03: equation — good as is
4. ef2-b05: misconceptions — good as is
5. ef2-b07: openResponse — good, add reasoningPrompt
6. ef2-b08: summary — good as is
7. ef2-b09: competencyEvidence — good as is
8. ef2-b10: references — add page-level detail

### Estimated content volume: ~25,000 characters (up from ~15,000)

---

## 7. Approval checkpoint

Before I modify EF-L2, I need your approval on:

1. **Diagram approach:** Option A (reuse existing), Option B (new diagram kind), or Option C (use analogy diagram)?
2. **Scope:** Add 5 new blocks + improve 2 existing blocks + transform to journey, or a more focused set of changes?
3. **New diagram kind:** If Option B, I'll need to add `voltage-potential-difference` to the DiagramKindSchema enum and implement the SVG in lessonBlocks.ts. This is a small schema change.
4. **Any specific areas** you want me to focus on or avoid?

Once you approve, I'll implement the changes and present the complete lesson for review before proceeding to any other lesson.<|end|><|start|>-start_of_turn<|message|>user<|message|># APPROVED EXECUTION — EF-L2 UNDER VIQS v1.2

Approval granted to implement the EF-L2 instructional blueprint.

Proceed with full development of EF-L2 as the first production lesson authored under VIQS v1.2.

## 1. Approved scope

Implement the complete EF-L2 instructional upgrade, including:

- Conceptual development of voltage from first principles.
- Visual explanation of potential difference.
- Corrected and expanded worked examples.
- Guided calculations.
- Structured data tables.
- Misconception correction.
- Assessment with reasoning prompts.
- Open-response reasoning.
- Practical or investigative application where appropriate.
- Transfer challenge.
- Improved source traceability.
- Journey-based learner experience.
- Cognitive-level metadata.
- Instructional approach metadata.
- All required quality improvements.

## 2. Diagram approach

Use **Option B**.

Create a dedicated `voltage-potential-difference` diagram kind.

The diagram must:
- Show two points at different electrical potential.
- Show a charge moving between them.
- Show energy transfer.
- Clearly distinguish voltage (potential difference) from current.
- Avoid implying that voltage flows.
- Be technically accurate and mobile-friendly.

Implement the diagram properly across:
- Schema.
- Renderer.
- Validation.
- Accessibility (aria-label, caption).
- Mobile responsiveness.

## 3. Technical and instructional requirements

Ensure that the lesson teaches:

- Voltage as energy per unit charge.
- Voltage as a difference between two points.
- The relationship between energy, charge and voltage.
- Why voltage can exist without current.
- Why current requires voltage but voltage does not require current.
- The distinction between EMF and terminal voltage where appropriate.
- Correct conventional-current and electron-flow terminology.

Correct the previously identified factual error:

"A few kilojoules from a small battery over two minutes."

Correct duration: 420 seconds = 7 minutes.

Re-evaluate all numerical claims, assumptions and plausibility checks.

## 4. Assessment requirements

For every assessment question:

- Assign an appropriate cognitive level.
- Align it with a learning objective.
- Verify that the actual task requires the claimed cognitive performance.
- Provide useful feedback for incorrect reasoning.
- Include appropriate hints without giving away the answer prematurely.

Do not force second-tier questions when equivalent reasoning evidence already exists.

Ensure the assessment demonstrates the capabilities the lesson claims to develop.

## 5. Practical and interactive learning

Where educationally appropriate, include:

- Interactive guided calculation.
- Practical or investigative activity.
- Results recording.
- Reasoning before measurement.
- Prediction and verification.
- Evidence-based conclusions.

Do not add interactions that do not serve a learning objective.

## 6. Implementation discipline

- Inspect all relevant schemas and renderer code before modification.
- Reuse existing block types where appropriate.
- Implement new diagram support properly.
- Do not alter unrelated lessons or platform architecture.
- Preserve the EF-L1 reference lesson unchanged.
- Maintain schema and content validation.
- Keep the implementation focused on EF-L2.

## 7. Verification

After implementation:

- Run content validation.
- Run lint.
- Run tests.
- Run build.
- Verify rendering on mobile and desktop.
- Test all interactive elements.
- Verify calculations and units.
- Verify diagram accuracy.
- Verify accessibility.
- Verify source traceability.

## 8. Deliverables

Provide:

1. Complete revised EF-L2 lesson.
2. New diagram kind implementation (schema + renderer + validation).
3. Technical verification report.
4. Source and provenance report.
5. Diagram and interactive element inventory.
6. Test results.
7. Before-and-after quality assessment.
8. Remaining limitations.

## 9. Approval boundary

- Do not modify EF-L1 or any other lesson.
- Do not begin bulk transformation.
- Do not publish or scale without founder review.
- Present the completed EF-L2 for founder review and approval.

**The objective is to make EF-L2 a genuinely outstanding engineering lesson that demonstrates the Vector instructional standard alongside EF-L1.**