# VECTOR Competitor / Landscape Analysis (Phase 1 — Initial)

**Date:** 2026-11-12 (verification pass updated)  
**Status:** Partial. Kolibri offline capability and Falstad licensing verified; pricing and several platform capabilities remain unverified per offering.

## 1. Method
- Reviewed public websites, course/catalog pages, and training descriptions for major providers identified in the mission.
- Focused on: target audience, curriculum/method, practical/simulation elements, assessment, offline capability, strengths, weaknesses, and opportunities for Vector.
- Where details were not publicly verifiable, items are marked **Unverified**.

## 2. Analysed providers (initial)

| Provider | Target audience | Curriculum & method | Practical/simulation | Assessment | Offline | Strengths | Weaknesses (observed/likely) | Opportunity for Vector |
|---|---|---|---|---|---|---|---|---|
| **Siemens SITRAIN** (sitrain.siemens.com / siemens.com training) | Industry technicians, engineers, maintenance/service personnel | Product- and system-focused courses (SIMATIC, drives, motion, low-voltage, safety, commissioning/maintenance); blended/online/classroom formats; certification paths referenced | Hands-on labs on Siemens equipment/simulators in training contexts (course-dependent) | Course completion/certification exams (program-dependent) | Limited; primarily online/classroom delivery (**Unverified** for offline packages) | Deep OEM expertise, structured paths, industry relevance | Vendor-specific, often paid, access tied to products/training centers; not open curriculum | Vendor-neutral, open-core learning + scenario reasoning mapped to multiple equipment families |
| **Schneider Electric University / Training** (se.com university, efront catalog) | Professionals, students, partners; data center/energy/buildings | Large catalog of free e-learning modules (energy, efficiency, data centers, some electrical topics), self-paced; certifications like DCCA/PEM in specific tracks | Mostly knowledge-based e-learning; limited interactive fault-finding simulation (**Unverified** depth) | Quizzes/certificates (course-dependent) | Primarily online platform (**Unverified** offline export) | Broad free access, energy/sustainability focus, global reach | Vendor perspective; limited hands-on industrial troubleshooting scenarios; platform-dependent access | Integrate OER + practice simulations with offline delivery and competency-based fault investigations |
| **ABB / Eaton / Rockwell / Danfoss / WEG / Phoenix Contact / Omron** training & documentation ecosystems | Customers, integrators, technicians | Product documentation, application guides, webinars/training (varies) | Application notes/some tools; not a unified learner platform (**Unverified**) | Varies | Mostly online/docs (**Unverified**) | Authoritative equipment knowledge | Fragmented, proprietary, not a coherent learning pathway | Curate reference-mapped learning objects and scenarios across vendors (respecting licensing) |
| **Fluke (education/safety)** (fluke.com learn) | Electricians, maintenance, test-tool users | Safety courses (e.g., Electrical Measurement Safety), articles, guides, webinars | Instrument-focused best practices; not full system simulators | Course completion certificates (where applicable) | Online (**Unverified**) | Strong measurement safety and practical tool guidance | Narrow scope (test instruments/safety), proprietary content | Embed measurement safety and evidence-based testing into fault-finding scenarios |
| **Moodle** (platform) | Institutions/educators | LMS: courses, activities, quizzes, grading, user/admin management | Via plugins/LTI/embedded content; not native electrical simulation | Strong assessment/gradebook | Possible with specific deployments/packages (**needs validation**) | Widely adopted, extensible, admin workflows | Not designed for specialized simulation/scenario engines or offline-first technical labs | Use as delivery/admin shell; keep Vector scenario engine/content packages independent |
| **Kolibri** (Learning Equality) | Low-connectivity/offline education contexts | Content channels, curated resources, coach tools; Kolibri Studio for curriculum alignment and custom channels | Depends on included HTML5/content; supports custom interactive apps; not a fault-finding engine | Quizzes/exercises with instant feedback; coach dashboards and reports | **Verified offline-first**: local classroom server, Android app for home study with sync back to server; free to use | Excellent offline distribution, 173+ languages, strong coach/admin tooling, CC BY 4.0 site content | General K-12/STEM focus; limited specialised technical simulation and industrial competency workflows out of box | Package Vector labs/courses as offline-capable content within Kolibri-compatible boundaries |
| **Falstad / PhET / Tinkercad Circuits / OpenPLC** (tools/simulators) | Students, hobbyists, educators, some practitioners | Interactive circuit/logic/PLC experimentation | Real-time simulation/visualization; fidelity varies (conceptual to logic-level) | Typically none built-in | Varies (some offline/source available) | Accessible, hands-on exploration | Not complete curricula, limited industrial equipment realism, licensing/integration constraints | Use as complementary tools or references; build Vector-native scenario/assessment layer for industrial diagnostics |

## 3. Cross-cutting observations
- **Vendor strength vs neutrality:** OEM platforms excel at product-specific training but fragment the learner journey across brands.
- **Theory vs practice gap:** Many offerings provide knowledge modules or tool training but fewer provide progressive, evidence-based fault-investigation scenarios with reasoning assessment.
- **Offline and low-connectivity:** Rarely first-class in commercial platforms; Kolibri is strong for distribution but needs specialized technical content/apps.
- **Licensing:** High-value manufacturer/standards materials are often restricted; open OER is strong for foundations but thinner for industrial procedures/equipment.

## 4. Differentiation opportunities for Vector
1. **Scenario-based, evidence-driven diagnostics** (symptoms → hypotheses → tests → findings) with progressive disclosure and defensible reasoning.
2. **Competency-focused progression** (learn → understand → explore → investigate → demonstrate → verify) rather than content completion alone.
3. **Offline-first, packageable content** suitable for standalone PWA and future Moodle/Kolibri integration boundaries.
4. **Vendor-neutral, source-traceable curriculum** mapping OER, authoritative guidance, and (where permitted) references to manufacturer/standards contexts.
5. **Safety-integrated practice** distinguishing simulation from real-world work and jurisdictional guidance.

## 5. Evidence gaps / next steps
- Verify pricing, detailed syllabi, assessment rubrics, and offline capabilities for each competitor via official documentation/accounts where possible.
- Expand analysis to vocational platforms, Moodle-based technical academies, and dedicated industrial simulation products (names/features to be verified).

## 6. Verification log (2026-11-12)

| Item | Result | Evidence |
|---|---|---|
| Kolibri offline capability | **Verified** | Learning Equality Kolibri page: offline-first, free to use, local classroom server, Android app for home study with sync, coach dashboards/reports, 173+ languages; site content CC BY 4.0 except where noted. |
| Falstad CircuitJS licence | **Verified** | `sharpie7/circuitjs1` repository: GPL-2.0 (`COPYING.txt` and GitHub license badge). Copyleft obligations apply. |
| Moodle offline capability | **Unverified** | `moodle.org` returned HTTP 403 to automated fetch; Moodle app offline behaviour still requires documentation review. |
| Siemens SITRAIN detail/pricing | **Unverified** | Request timed out; row remains portal-level only. |
| OpenPLC current site | **Unverified** | Transport error; register retains repository-level licensing/status notes. |
| Schneider Electric University catalogue depth | **Unverified** | Not re-fetched this pass; row remains portal-level. |

No pricing is stated as fact where it could not be verified. Commercial platform pricing should be captured from official quotes/catalogues before any comparison claim is published.