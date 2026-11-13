# Pilot Deployment Plan

## Purpose
Controlled pilot of `network-analysis-dc-phase2` with real learners under supervision.

## Prerequisites
- Application built and tested
- Course content validated
- Evaluation protocol ready
- Instructor briefed on limitations

## Target audience
Electronics/circuit analysis students with basic algebra, no prior complex network theory assumed.

## Expected time
4-6 hours total (can be split across sessions)

## Deployment steps
1. **Build:** `npm run build` or use dev server
2. **Deploy:** Host or run locally
3. **Setup:** Provide course access, instructions
4. **Run:** Supervised sessions
5. **Collect:** Use evaluation protocol
6. **Analyze:** Review results

## Technical requirements
- Modern browser
- Node.js for dev/build
- Local storage for progress

## Instructor guidance
- Explain simulated nature of lab
- Emphasize theory-practice gap
- Watch for misconceptions
- Review transfer problem manually
- Don't assume simulation = physical competence

## Learner instructions
- Complete in order
- Do calculations by hand first
- Pay attention to assumptions
- Use feedback
- Ask for help on uncertainties

## Data & privacy
- Informed consent required
- Anonymize data
- Follow institutional policies
- No personally identifiable data in reports

## Known limitations
- Simulation is idealized (no component tolerances, parasitics)
- Some equations flagged for review
- Figures not fully classified
- **Simulated laboratory competence ≠ physical laboratory competence**
- No accreditation/qualification recognition
- Transfer problem needs manual grading
- OCR not available for scanned materials

## Success criteria
- Technical stability
- Learner engagement
- Evidence of learning (pre-post)
- Identification of issues
- Feasible for scale-up

## Risks & mitigations
- Schema issues → already validated
- Confusion about simulation → clear labeling
- Misconceptions → use feedback
