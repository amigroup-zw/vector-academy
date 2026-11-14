# EF-L19 Instructional Review

**Lesson:** EF-L19 — "Safe Isolation and Electrical Safety Principles"
**Course:** Electrical Fundamentals
**Module:** ef-m5 (Module 5 — Measurement and Safe Working)
**Review date:** 2026-11-14
**Reviewer:** AI-assisted instructional review (pending human verification)

---

## 1. Instructional effectiveness assessment

### 1.1 Does the lesson teach from first principles?

**Yes.** Safe isolation is introduced through the hazard: "Electric shock occurs when current passes through the body." The learner understands *why* isolation is necessary before learning the sequence. The "switching off is not proof of dead" misconception is addressed as a fundamental principle, not a rule to memorise.

### 1.2 Does the lesson distinguish convention from physics?

**Yes.** The lesson distinguishes between:
- **General electrical safety principles** (identify, isolate, secure, verify) — universal
- **Applicable legal duties** — jurisdictional, set by local regulation
- **Technical standards** — IEC 61010-1 for instrument safety
- **Employer-specific procedures** — binding, prevail over generic guidance
- **Competence and authorisation requirements** — require supervised practice and local authorisation

The lesson explicitly states: "The course never authorises live work and never substitutes for local requirements; where the course and an employer procedure differ, the employer procedure prevails."

### 1.3 Does the lesson make predictions before revealing answers?

**Yes.** The practical investigation requires:
- "Before measuring, predict whether the circuit is dead after opening the switch."
- "Predict what the voltage tester should read on a known live source."
- "Predict what you would do if the tester fails its proving check."

These predictions are recorded before measurements, developing scientific discipline.

### 1.4 Does the lesson require reasoning, not just recall?

**Partially.** The knowledge checks include:
- Q1 (analysis): "A colleague says: 'I switched off the isolator, so the circuit is safe to work on.' Evaluate this statement: (1) is it correct? (2) what is missing? (3) what could still be energised?" — requires analysis
- Q2 (analysis): "During prove-test-prove, the tester shows 'dead' but fails the final proving check. What should you conclude?" — requires analysis
- Q3 (recall): "Resistance testing is valid only after: Verifying absence of voltage" — recall
- Q4 (engineering judgement): "If this course's guidance differs from your employer's procedure, you should: Follow the employer's procedure" — judgement

Q1 and Q2 now require analysis (improved from recall). Q3 is recall (appropriate for "State the conditions"). Q4 requires engineering judgement (appropriate for "Explain that duties are jurisdictional").

**Gap:** Q3 tests recall when the objective says "State the conditions under which resistance/continuity testing is valid" (do). The question asks "Resistance testing is valid only after: Verifying absence of voltage" — this is a recall of a rule, not a demonstration of the ability to state conditions. A stronger question would ask the learner to list the conditions.

### 1.5 Does the lesson distinguish prediction from measurement?

**Yes.** The practical investigation requires:
- Predictions recorded before measurements
- Measured values recorded separately
- Comparison of predicted vs. measured
- Evidence criteria require "A statement of what was verified and what was not"

This develops scientific discipline and distinguishes prediction from measurement.

### 1.6 Does the lesson make safety explicit and specific?

**Yes.** Safety instructions are specific to the activity:
- "Use a 12 V DC source only. Do not connect to mains electricity."
- "Ensure the supply is current-limited or fused (maximum 2 A)."
- "Check that the ammeter is rated for the expected current before connecting."
- "Do not connect the ammeter directly across the battery terminals — this creates a short circuit and can damage the meter or the source."
- "If an unexpected voltage is detected, stop work immediately and escalate."

Each instruction states what to do, what not to do, and why.

### 1.7 Does the lesson correct misconceptions directly?

**Yes.** Five misconceptions are addressed:
1. "Switching off is enough to make the circuit safe to work on." → "Switching off is not proof of dead; you must verify absence of voltage with a prove-test-prove method."
2. "This course authorises me to work on live systems." → "The course teaches principles only and never authorises live work."
3. "A non-contact voltage tester is sufficient to prove a circuit is dead." → "Non-contact indicators can detect voltage but cannot prove its absence reliably."
4. "If the circuit diagram shows one supply, there is only one supply." → "Diagrams may be out of date or incomplete. You must physically verify every possible source."
5. "A locked switch means the circuit is definitely dead." → "Locking prevents re-energisation but does not verify that the circuit was already de-energised."

Each misconception is named explicitly and corrected with the physical reason.

### 1.8 Does the lesson verify against sources?

**Yes.** References include:
- VECTOR jurisdictional safety matrix (DOC-VP001-SAFETY) — full-text-verified
- VECTOR curriculum blueprint (DOC-VP001-CURRICULUM) — full-text-verified
- IEC 61010-1 — Safety requirements for electrical equipment for measurement, control and laboratory use — title-verified

Page-level detail was added to all three references.

### 1.9 Does the lesson preserve the learner's reasoning?

**Yes.** The open response (ef19-b05) requires 5-part reasoning with 5 criteria and minWords 120. The secondTier prompts on all 4 questions ask for justification. The practical investigation requires predictions and evidence recording.

---

## 2. Conceptual clarity

### 2.1 Is the explanation clear?

**Yes.** The explanation block (ef19-b01) has 5 paragraphs covering:
1. Safe isolation sequence (identify, isolate, secure, verify)
2. Electric shock, burns, arc-flash, stored energy
3. Multiple supplies, backfeeds, alternative energy sources
4. Prove-test-prove method
5. Jurisdictional caveat and scope limitation

The depth is appropriate for a safety lesson. It builds from the hazard (why isolation is needed) to the sequence (how to do it) to the caveat (what this course does and doesn't establish).

### 2.2 Is the terminology precise?

**Yes.** Ten terms are defined with symbols, units, and meanings: safe isolation, isolation, prove-test-prove, lockout, tagout, de-energisation, stored energy, backfeed, live work, dead. Each definition is concise and accurate.

### 2.3 Is the visual explanation helpful?

**Yes.** The new `safe-isolation-sequence` diagram shows:
- 6 steps in a vertical flowchart (identify, isolate, secure, verify, work, restore)
- Step 4 (verify) is highlighted as the decisive step
- Left side notes describe each step
- Right side notes describe hazards and considerations
- Conventional current direction not applicable (no circuit diagram)

The diagram directly supports the concept of the isolation sequence as a cumulative process. It is technically accurate and mobile-friendly.

---

## 3. Instructional sequencing

### 3.1 Journey structure

The lesson follows the EF-L1 pattern:
1. **Hook (fault-finding):** "A circuit that should be dead, but isn't" — creates a reason to learn
2. **Concept:** "Why switching off is not proof of dead" — builds the mental model with diagram
3. **Derivation:** "The isolation sequence in detail" — works through each step
4. **Practice:** "Practise the isolation sequence" — simulated investigation with predictions
5. **Assessment:** "Check understanding and reasoning" — 4 knowledge checks with reasoning prompts
6. **Transfer:** "Apply the principles to a real scenario" — multi-source isolation challenge

**Assessment:** The sequencing is clear and pedagogically sound. Each experience builds on the previous one. The learner moves from hazard awareness to concept to sequence to practice to assessment to transfer.

### 3.2 Block ordering within experiences

- **exp-hook:** explanation (hazard) → openResponse (predict)
- **exp-concept:** explanation → terminology → diagram
- **exp-derive:** explanation → terminology → diagram → practical
- **exp-practice:** practical → diagram → misconceptions
- **exp-assess:** questionSet → openResponse
- **exp-transfer:** scenario → summary → competencyEvidence → references

**Assessment:** The block ordering within each experience is logical. The learner moves from hazard to concept to sequence to practice to assessment to transfer.

---

## 4. Depth of explanation

### 4.1 Is the depth appropriate to the learning objectives?

**Yes.** The lesson covers 4 objectives:
1. Describe the safe-isolation sequence — covered in explanation, terminology, diagram, practical
2. Explain why switching off is not proof of dead — covered in explanation, misconceptions, questionSet, openResponse
3. State the conditions for resistance/continuity testing — covered in explanation, practical, questionSet
4. Explain that safe-working duties are jurisdictional — covered in explanation, questionSet, openResponse, scenario

All objectives are covered at appropriate depth. The lesson does not oversimplify or overcomplicate.

### 4.2 Is the practical investigation sufficiently detailed?

**Yes.** The practical block now includes:
- 7 steps (identify, isolate, secure, verify, work, restore, record)
- 7 safety instructions (specific to the activity)
- 4 evidence criteria
- 3 predictions
- 5 acceptance criteria
- Clear distinction between physical and simulated

This is a significant improvement over the original (6 steps, 3 safety, 2 evidence, 1 prediction, 3 acceptance criteria).

---

## 5. Quality of practical investigation

### 5.1 Does the practical genuinely teach?

**Yes.** The practical investigation:
- States the objective clearly
- Provides 7 specific, numbered steps
- Includes safety instructions specific to the activity (12 V DC, current-limited, no mains, ammeter across source warning)
- Requires predictions before measurements
- Specifies evidence to record (equipment ID, isolation points, verification results, what was/wasn't verified)
- Includes acceptance criteria (isolation before testing, verification present, method evidence not qualification, jurisdictional duties identified, predicted vs. measured distinguished)
- Clearly states this is a simulated exercise, not a physical qualification

### 5.2 Are predictions distinguished from measurements?

**Yes.** The practical block includes:
- `predictions`: 3 prediction prompts (before measuring)
- `evidence`: 4 evidence criteria (including "A statement of what was verified and what was not")
- `acceptanceCriteria`: includes "The learner distinguishes predicted from measured values"

The practical block explicitly requires the learner to record predictions before measurements and compare them.

---

## 6. Assessment validity

### 6.1 Do questions test the intended cognitive levels?

**Partially.** The cognitive levels are:
- Q1 (analysis): "A colleague says: 'I switched off the isolator, so the circuit is safe to work on.' Evaluate this statement..." — tests analysis (obj-1, obj-2)
- Q2 (analysis): "During prove-test-prove, the tester shows 'dead' but fails the final proving check. What should you conclude?" — tests analysis (obj-2)
- Q3 (recall): "Resistance testing is valid only after: Verifying absence of voltage" — tests recall (obj-3)
- Q4 (engineering judgement): "If this course's guidance differs from your employer's procedure, you should: Follow the employer's procedure" — tests judgement (obj-4)

Q1 and Q2 now require analysis (improved from recall). Q3 is recall (appropriate for "State the conditions"). Q4 requires engineering judgement (appropriate for "Explain that duties are jurisdictional").

**Gap:** Q3 tests recall when the objective says "State the conditions under which resistance/continuity testing is valid" (do). The question asks "Resistance testing is valid only after: Verifying absence of voltage" — this is a recall of a rule, not a demonstration of the ability to state conditions. A stronger question would ask the learner to list the conditions.

### 6.2 Do questions have appropriate reasoning prompts?

**Yes.** All 4 questions have secondTier prompts:
- Q1: "Explain why switching off alone is not enough. What could still be energised?"
- Q2: "Explain the purpose of each step in prove-test-prove. What failure mode does each step guard against?"
- Q3: "Explain why resistance testing requires verified de-energisation. What could go wrong if the circuit were still live?"
- Q4: "Explain why employer procedures prevail over generic educational content. What are the consequences of following the course instead of the employer?"

Each prompt asks for reasoning, not just recall. Q1 and Q2 are particularly strong.

### 6.3 Does the open response require reasoning?

**Yes.** The open response (ef19-b05) requires 5-part reasoning:
1. Describe the complete safe-isolation sequence
2. Explain why verification is essential and how prove-test-prove works
3. State what the sequence does NOT establish
4. Identify what to do if unexpected voltage is detected
5. State where to look for binding duties

Criteria: 5 specific evaluation criteria. minWords: 120.

### 6.4 Is the assessment aligned with objectives?

**Partially.** All 4 objectives are assessed. But Q3 tests recall when the objective requires "do" (state the conditions). The assessment doesn't fully test the "do" objective.

**Recommendation:** Revise Q3 to require stating conditions: "List the conditions that must be met before resistance testing is valid."

---

## 7. Practical realism and safety

### 7.1 Is the practical investigation realistic?

**Partially.** The practical block describes a simulated isolation sequence for a simple DC circuit. It includes:
- 7 steps covering the full sequence
- 7 safety instructions (specific to the activity)
- 4 evidence criteria
- 3 predictions
- 5 acceptance criteria

But the practical is text-based — the learner cannot actually perform the steps in the platform. The `labId` field references "lamp-12v-open-fuse" but the practical block doesn't use the lab simulation.

### 7.2 Are safety instructions specific?

**Yes.** Safety instructions are specific to the activity:
- "Use a 12 V DC source only for simulation. Do not connect to mains electricity."
- "Ensure the supply is current-limited or fused (maximum 2 A)."
- "Check that the ammeter is rated for the expected current before connecting."
- "Do not connect an ammeter or other instrument directly across a live source."
- "If an unexpected voltage is detected, stop work immediately and escalate."
- "The course teaches principles only and never authorises live work."

Each instruction states what to do, what not to do, and why.

### 7.3 Does the practical distinguish physical from simulated?

**Yes.** The practical block includes:
- "This is a simulated exercise. Physical isolation requires supervised practice and local authorisation."
- "The course teaches principles only and never authorises live work."

The distinction is clear and repeated.

---

## 8. Source traceability

### 8.1 Are references auditable?

**Yes.** Three references:
1. VECTOR jurisdictional safety matrix (DOC-VP001-SAFETY) — full-text-verified, with detail
2. VECTOR curriculum blueprint (DOC-VP001-CURRICULUM) — full-text-verified, with detail
3. IEC 61010-1 — title-verified, with detail

Page-level detail was added to all three references.

### 8.2 Is claim-level traceability sufficient?

**Partially.** The references have page/section-level detail (Level 3 traceability). But:
- The IEC 61010-1 reference has no clause numbers (Level 3, not Level 4)
- The VECTOR safety matrix is an internal document, not an external authoritative source
- The core safe-isolation principles (identify, isolate, secure, verify) are not traced to an external standard (IEC 60364, BS 7671, or OSHA 1910.333)

**Recommendation:** Add at least one external standard reference for the core safe-isolation principles. IEC 60364 (electrical installations) or BS 7671 (IET Wiring Regulations) would be appropriate.

---

## 9. Overall instructional effectiveness

### 9.1 Does the lesson teach genuine understanding?

**Yes.** The lesson develops a clear understanding of safe isolation as a sequence of steps, each with a rationale. It addresses common misconceptions. It requires reasoning through secondTier prompts and open responses. It includes a transfer scenario with a multi-source hazard.

### 9.2 Can learners apply what they learned?

**Yes, with one gap.** The practical investigation requires the learner to follow the sequence, record predictions, and verify. The knowledge checks test procedural knowledge. The open response requires multi-part reasoning. The transfer scenario tests application to a new case.

**Gap:** Q3 doesn't fully test the "do" objective. A stronger question would require stating conditions, not just recalling a rule.

### 9.3 Is the lesson complete?

**Yes.** The lesson covers all 4 objectives, has all required block types, and follows the 6-experience journey pattern. The only missing elements are:
- Terminology definitions (added in this revision)
- A diagram (added in this revision)
- A worked example (not needed for a procedural lesson)
- A practical investigation (added in this revision, but simulated)

---

## 10. Comparison with EF-L1, EF-L2, and EF-L14

| Criterion | EF-L1 | EF-L2 | EF-L14 | EF-L19 | Assessment |
|---|---|---|---|---|---|
| Journey experiences | 6 | 6 | 6 | 6 | ✓ Same structure |
| Block count | 18 | 14 | 13 | 11 | ✓ Appropriate for content depth |
| Has diagram | Yes (circuit) | Yes (voltage) | Yes (superposition) | Yes (isolation sequence) | ✓ New diagram kind |
| Has practical | Yes (7 steps) | No (deferred) | No (deferred) | Yes (7 steps) | ✓ |
| Has misconceptions | Yes (3) | Yes (3) | Yes (4) | Yes (5) | ✓ |
| Questions have secondTier | Yes (4/4) | Yes (4/4) | Yes (4/4) | Yes (4/4) | ✓ |
| Questions have cognitiveLevel | Yes (4/4) | Yes (4/4) | Yes (4/4) | Yes (4/4) | ✓ |
| Worked example | Yes | Yes | Yes (17 steps) | No | ⚠️ Could add a worked example |
| Factual errors | 0 | 0 (1 corrected) | 0 | 0 | ✓ |
| VIQS warnings | 0 | 0 | 0 | 0 | ✓ |

**Assessment:** EF-L19 is a strong fourth reference lesson. It follows the EF-L1/EF-L2/EF-L14 pattern, adds a new diagram kind (safe-isolation-sequence), includes a practical investigation with predictions and safety, and maintains technical accuracy. The only significant gaps are: missing external standard reference for core safety principles, no worked example, and Q3's assessment validity.

---

## 11. Recommendations for final approval

1. **Revise Q3** to require stating conditions: "List the conditions that must be met before resistance testing is valid."
2. **Add an external standard reference** for core safe-isolation principles (IEC 60364, BS 7671, or OSHA 1910.333)
3. **Consider adding a worked example** of a real isolation scenario (e.g., "Isolate a motor circuit: identify the supply, open the isolator, lock out, test with a multimeter, record the result")
4. **Consider adding a diagram for conductor combinations** (line, neutral, earth) in the practical experience
5. **Consider making safety instructions more specific** (e.g., "Verify the tester on a known live source before and after testing the circuit")

**Recommendation:** EF-L19 is ready for founder approval with the Q3 revision (recommendation 1) and the external standard reference (recommendation 2) as required changes, and recommendations 3-5 as optional improvements.

---

**No other lessons have been modified. EF-L1, EF-L2, and EF-L14 remain frozen.**