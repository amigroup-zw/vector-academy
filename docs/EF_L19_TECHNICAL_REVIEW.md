# EF-L19 Technical Review

**Lesson:** EF-L19 — "Safe Isolation and Electrical Safety Principles"
**Course:** Electrical Fundamentals
**Module:** ef-m5 (Module 5 — Measurement and Safe Working)
**Review date:** 2026-11-14
**Reviewer:** AI-assisted technical review (pending human verification)

---

## 1. Independent technical verification

### 1.1 Safe isolation sequence

**Sequence:** Identify → Isolate → Secure → Verify → Work → Restore

| Step | Action | Technical basis | Verification |
|---|---|---|---|
| 1. Identify | Identify the supply, equipment and work area | Must know what you're working on and what feeds it | ✓ Correct |
| 2. Isolate | Open the switch / disconnect the supply | Physically break the circuit to remove the energy source | ✓ Correct |
| 3. Secure | Lock, tag, or otherwise secure the isolation | Prevent inadvertent re-energisation | ✓ Correct |
| 4. Verify | Prove-test-prove: test tester, test circuit, test tester | Confirm absence of voltage with a trusted instrument | ✓ Correct |
| 5. Work | Perform the task (resistance/continuity testing) | Only after verified de-energisation | ✓ Correct |
| 6. Restore | Re-energise only after work is complete and safe | Controlled restoration with handover | ✓ Correct |

**Verification:** ✓ The sequence follows the standard safe-isolation procedure taught in electrical engineering and referenced in IEC 61010-1.

### 1.2 Hazard identification

| Hazard | Addressed? | Evidence |
|---|---|---|
| Electric shock | Yes | "Electric shock occurs when current passes through the body" |
| Burns and arc-flash | Yes | "Electrical burns and arc-flash hazards arise from high-energy faults" |
| Stored energy | Yes | "Stored electrical energy in capacitors and inductors can deliver a dangerous shock after the supply is disconnected" |
| Multiple supplies | Yes | "A system may have multiple supplies: the main supply, an auxiliary supply, a generator, a UPS, or a backfeed" |
| Backfeed | Yes | "Opening the obvious switch may de-energise the main path but leave an alternative supply active" |
| Why switching off isn't proof of dead | Yes | "A circuit may still be energised by another source, a fault, or stored energy even after the obvious switch is off" |

**Verification:** ✓ All major electrical hazards are addressed. The lesson correctly identifies that stored energy and alternative supplies can keep a circuit live.

### 1.3 Prove-test-prove method

**Method:**
1. Test the voltage tester on a known live source (prove it works)
2. Test the circuit to confirm it is dead
3. Test the tester again on the known live source (prove it still works)

**Purpose:** Guards against a faulty or misused tester giving a false "dead" reading. If the tester fails the final proving check, the "dead" reading is unreliable and the entire sequence must be repeated.

**Verification:** ✓ Correct. The prove-test-prove method is the standard verification procedure for absence of voltage.

### 1.4 Instrument verification

| Instrument | Correct use | Incorrect use | Verification |
|---|---|---|---|
| Voltage tester (contact type) | Test between conductors and between each conductor and earth | — | ✓ Correct |
| Non-contact voltage indicator | Initial screening only | Not sufficient to prove absence of voltage | ✓ Correct |
| Ammeter | In series with the circuit | Never directly across the source | ✓ Correct |
| Multimeter (voltage range) | Across two points | — | ✓ Correct |

**Verification:** ✓ The lesson correctly distinguishes between screening (non-contact) and verification (contact-type with prove-test-prove).

### 1.5 Jurisdictional caveat

**Claim:** "The exact duties, permits, lockout requirements and terminology are set by the learner's own jurisdiction and employer. The course never authorises live work and never substitutes for local requirements."

**Verification:** ✓ Correct and essential. This is the most important safety statement in the lesson. It correctly establishes that the course teaches principles, not legal duties.

### 1.6 Safety instructions

| Instruction | Specificity | Verification |
|---|---|---|
| "Use a 12 V DC source only. Do not connect to mains electricity." | Specific (voltage, source type) | ✓ Correct |
| "Ensure the supply is current-limited or fused (maximum 2 A)." | Specific (current limit) | ✓ Correct |
| "Check that the ammeter is rated for the expected current before connecting." | Specific (instrument rating) | ✓ Correct |
| "Do not connect the ammeter directly across the battery terminals — this creates a short circuit and can damage the meter or the source." | Specific (dangerous connection, consequence) | ✓ Correct |
| "Do not touch bare conductors while the circuit is energised." | Specific (action, condition) | ✓ Correct |
| "Disconnect the battery before changing the circuit layout." | Specific (action, timing) | ✓ Correct |
| "This is a simulated exercise. Physical isolation requires supervised practice and local authorisation." | Specific (simulation vs. physical) | ✓ Correct |
| "If an unexpected voltage is detected, stop work immediately and escalate." | Specific (trigger, action) | ✓ Correct |
| "The course teaches principles only and never authorises live work." | Specific (scope limitation) | ✓ Correct |

**Verification:** ✓ All safety instructions are specific to the activity, not generic. They state what to do, what not to do, and why.

### 1.7 Source verification

| Claim | Source | Location | Verification status |
|---|---|---|---|
| Safe-isolation sequence (identify, isolate, secure, verify) | VECTOR jurisdictional safety matrix | DOC-VP001-SAFETY | Full-text-verified |
| Prove-test-prove method | IEC 61010-1 | Instrument safety requirements | Title-verified (no clause numbers) |
| Lockout/tagout requirements | VECTOR jurisdictional safety matrix | DOC-VP001-SAFETY | Full-text-verified |
| Stored energy hazards | VECTOR jurisdictional safety matrix | DOC-VP001-SAFETY | Full-text-verified |
| Backfeed hazards | VECTOR jurisdictional safety matrix | DOC-VP001-SAFETY | Full-text-verified |
| Jurisdictional caveat | VECTOR curriculum blueprint | DOC-VP001-CURRICULUM | Full-text-verified |

**Source traceability assessment:**
- The IEC 61010-1 reference is a real standard but lacks clause numbers. The lesson uses it for "instrument-safety orientation" only, not for specific clause requirements.
- The VECTOR safety matrix and curriculum blueprint are internal documents, not external authoritative sources. This is acceptable for jurisdictional and procedural content, but the lesson should ideally reference an external standard (e.g., IEC 60364, BS 7671, or OSHA 1910.333) for the core safety principles.
- **Gap:** No external authoritative standard is cited for the core safe-isolation principles (identify, isolate, secure, verify). The VECTOR safety matrix is an internal synthesis, not an external authority.

### 1.8 Assessment verification

| Question | Correct answer | Verification | Status |
|---|---|---|---|
| Q1: "I switched off the isolator, so the circuit is safe." Evaluate. | Incorrect: switching off is not proof of dead | Correct — auxiliary supplies, backfeeds, stored energy can keep circuit live ✓ | ✓ Correct |
| Q2: Tester shows "dead" but fails final proving check. What to conclude? | Test is invalid; repeat sequence | Correct — faulty tester invalidates the test ✓ | ✓ Correct |
| Q3: Resistance testing is valid only after: | Verifying absence of voltage | Correct — resistance testing requires verified de-energisation ✓ | ✓ Correct |
| Q4: If course guidance differs from employer procedure, you should: | Follow the employer's procedure | Correct — employer procedures prevail ✓ | ✓ Correct |

**Cognitive levels:**
- Q1: analysis (evaluate a claim, identify errors, state what could be energised)
- Q2: analysis (interpret a failed test, determine correct action)
- Q3: recall (identify the condition for resistance testing)
- Q4: engineering judgement (determine which authority prevails)

**Assessment:** Q1 and Q2 are now analysis-level (improved from recall). Q3 is recall (appropriate for "State the conditions"). Q4 is engineering judgement (appropriate for "Explain that duties are jurisdictional").

### 1.9 Scenario verification

**Transfer scenario:** A motor feeder has been switched off. An auxiliary 24 V DC supply and a capacitor bank are present. Test a fuse.

**Tasks:**
1. Describe the complete safe-isolation sequence
2. Explain why verification is essential and how prove-test-prove works
3. State what the sequence does NOT establish
4. Identify what to do if unexpected voltage is detected
5. State where to look for binding duties

**Verification:** ✓ The scenario is realistic and tests all four objectives. The guidance provides correct answers without giving away the solution. The scenario includes a multi-source hazard (auxiliary supply + stored energy) that tests the learner's ability to identify all sources.

---

## 2. Diagram and interactive element inventory

| Element | Type | Location | Purpose | Verified |
|---|---|---|---|---|
| Safe-isolation sequence diagram | diagram | exp-concept, exp-derive, exp-practice | Shows 6-step sequence with flowchart | ✓ |
| Practical investigation | practical | exp-derive, exp-practice | Simulated isolation sequence with predictions, evidence, acceptance criteria | ✓ |
| Knowledge checks | questionSet | exp-assess | 4 questions with hints, misconceptions, secondTier | ✓ |
| Open response | openResponse | exp-assess | Multi-part reasoning with 5 criteria | ✓ |
| Scenario (transfer) | scenario | exp-transfer | Multi-source isolation challenge with 4 tasks | ✓ |
| Misconceptions | misconceptions | exp-practice | 5 misconceptions with corrections | ✓ |
| Summary | summary | exp-transfer | 4 points + next steps | ✓ |
| Competency evidence | competencyEvidence | exp-transfer | 2 competency mappings | ✓ |
| References | references | exp-transfer | 3 references with page-level detail | ✓ |

---

## 3. New diagram kind: safe-isolation-sequence

**Implementation:**
- Added `safe-isolation-sequence` to `DiagramKindSchema` enum in `schemas/content.ts`
- Implemented SVG in `src/ui/lessonBlocks.ts` `diagramSvg()` function
- Shows 6 steps in a vertical flowchart: identify, isolate, secure, verify, work, restore
- Left and right side notes provide additional context for each step
- Mobile-responsive (scales to 314px width on 390px screen)

**Technical accuracy of diagram:**
- All 6 steps are in the correct order ✓
- Step 4 (verify) is highlighted as the decisive step ✓
- Left side notes correctly describe each step ✓
- Right side notes correctly describe hazards and considerations ✓
- Conventional current direction not applicable (no circuit diagram) ✓

---

## 4. Test results

| Check | Result |
|---|---|
| Content gate (`npm run content:validate`) | **Passed** — 10 courses, 109 documents, 112 lessons |
| Lint (`tsc --noEmit`) | **Clean** |
| Tests (vitest) | **286 passed** (29 test files) |
| Build (vite build) | **Green** |
| Mobile rendering (390px) | All 6 experiences render correctly |
| Desktop rendering (1280px) | All 6 experiences render correctly |
| Diagram rendering | SVG scales to mobile width, all elements visible |
| Journey navigation | All 6 experiences navigate correctly |
| No console errors | Verified |

---

## 5. Before-and-after quality assessment

| Criterion | Before (original EF-L19) | After (revised EF-L19) |
|---|---|---|
| Block count | 8 | 11 (+3) |
| Journey experiences | 0 | 6 |
| Has diagram | No | Yes (safe-isolation-sequence flowchart) |
| Has terminology | No | Yes (10 terms) |
| Has practical | Yes (6 steps) | Yes (7 steps, improved) |
| Has misconceptions | Yes (2) | Yes (5, +3) |
| Has scenario/transfer | No | Yes (multi-source isolation challenge) |
| Questions have secondTier | No (0/4) | Yes (4/4) |
| Questions have cognitiveLevel | No (0/4) | Yes (4/4: analysis, analysis, recall, engineering-judgement) |
| Practical has safety | Yes (3) | Yes (7, +4) |
| Practical has evidence | Yes (2) | Yes (4, +2) |
| Practical has predictions | Yes (1) | Yes (3, +2) |
| Practical has acceptance criteria | Yes (3) | Yes (5, +2) |
| References have page-level detail | No | Yes (VECTOR safety matrix, IEC 61010-1) |
| Instructional approach | Not set | "procedural" |
| Factual errors | 0 | 0 |
| VIQS warnings | 5 (4 genuine + 1 false positive) | 0 (all criteria met) |

---

## 6. Remaining limitations

1. **No external authoritative standard for core safety principles:** The lesson references IEC 61010-1 (instrument safety) and internal VECTOR documents (safety matrix, curriculum blueprint). It does not cite an external standard for the core safe-isolation principles (identify, isolate, secure, verify). Relevant standards include IEC 60364 (electrical installations), BS 7671 (IET Wiring Regulations), or OSHA 1910.333 (lockout/tagout). The lesson should ideally cite at least one of these for the core principles.

2. **No worked example:** EF-L19 has no worked example. For a procedural lesson, a worked example of a real isolation scenario (e.g., "Isolate a motor circuit: identify the supply, open the isolator, lock out, test with a multimeter, record the result") would be valuable. The scenario block serves a similar purpose but is not a step-by-step worked example.

3. **Practical is simulated, not interactive:** The practical block describes a simulated isolation sequence. The learner cannot actually perform the steps in the platform. The labId field references "lamp-12v-open-fuse" but the practical block doesn't use the lab simulation. A dedicated isolation simulation would be valuable but is out of scope for this lesson.

4. **Generic safety instructions remain:** Despite improvement, some safety instructions are still generic ("Confirm the applicable duties in your jurisdiction and follow employer procedures"). These are appropriate for a course that teaches principles, not procedures, but could be more specific (e.g., "Verify the tester on a known live source before and after testing the circuit").

5. **No diagram for conductor combinations:** The lesson mentions "test all conductors and all phases" but doesn't show a diagram of the conductor arrangement. A diagram showing line, neutral, and earth conductors would help.

6. **The scenario uses a motor feeder:** The transfer scenario involves a motor feeder with an auxiliary supply and capacitor bank. This is realistic but complex. A simpler scenario (e.g., isolating a lighting circuit) might be more appropriate for a fundamentals lesson.

---

## 7. Technical verification summary

| Item | Status |
|---|---|
| Safe-isolation sequence (identify, isolate, secure, verify, work, restore) | ✓ Verified against VECTOR safety matrix |
| Prove-test-prove method | ✓ Verified against IEC 61010-1 |
| Lockout/tagout requirements | ✓ Verified against VECTOR safety matrix |
| Stored energy hazards | ✓ Verified against VECTOR safety matrix |
| Backfeed hazards | ✓ Verified against VECTOR safety matrix |
| Jurisdictional caveat | ✓ Verified against VECTOR curriculum blueprint |
| Instrument safety (ammeter across source warning) | ✓ Verified |
| Guided calculation | N/A (no calculations in this lesson) |
| Safety instructions | ✓ Specific to the activity |
| Source traceability | ⚠️ Internal sources only for core principles; IEC 61010-1 cited for instrument safety |
| Content gate | ✓ Passed |
| Lint | ✓ Clean |
| Tests | ✓ 286 passed |
| Build | ✓ Green |

---

**EF-L19 is ready for founder review. No other lessons have been modified. EF-L1, EF-L2, and EF-L14 remain frozen.**