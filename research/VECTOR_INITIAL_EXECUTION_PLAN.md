# VECTOR — Initial Execution Plan (Research Mission)

**Date:** 2026-11-12  
**Phase:** 1 — Research and Discovery (starting)

## 1. Existing project audit (preserve useful work)
- **VP-001/VP-002 foundation exists:** Reusable Vector Engine (`engine/`: MNA solver, multimeter, safety, faults, assessment), PWA app shell with navigation/routing, course schema/content pipeline, 12 V lamp lab, lesson player, progress/attempt persistence, instructor import, local package/manifest concept, 25 passing automated tests.
- **Useful to preserve:** Engine, scenario/course schemas, offline-first/PWA approach, attempt records/export, content-as-data model.
- **Gaps vs master mission:** Current content is a small prototype (1 course, 1 lab). No verified external source catalogue, no licensing register, no competency framework grounded in research, no manufacturer/standards/OER acquisition, no scenario engine spec beyond prototype.

## 2. Research-first approach (no premature coding)
1. **Phase 1 (now):** Discover and verify authoritative sources (OER, universities, safety bodies, manufacturers, standards guidance, VET, simulators). Build source & licensing registers, research report, competitor analysis, gaps.
2. **Phase 2:** Curriculum blueprint, pathways, competency framework, module map, assessment framework mapped to verified resources.
3. **Phase 3:** Learning experience, scenario/assessment/offline/integration/platform specs.
4. **Phase 4:** First complete pathway (Industrial Electrical Safety and Three-Phase Motor Fault-Finding) with verified resources + original content where needed.
5. **Phase 5:** Implementation proposal after review.

## 3. Immediate actions (Phase 1)
- Conduct live web research and open/verify primary sources (MIT OCW, LibreTexts, OSHA/HSE/IET/ESFI, Schneider/Siemens/ABB/Eaton/Rockwell/Danfoss/WEG/Fluke/Phoenix Contact/Omron, IEC public info, City & Guilds/QCTO/polytechnics as accessible, Falstad/PhET/Tinkercad/OpenPLC).
- Create deliverables with evidence:
  - `VECTOR_SOURCE_REGISTER.xlsx` (and CSV backup)
  - `VECTOR_RESEARCH_REPORT.md`
  - `VECTOR_COMPETITOR_ANALYSIS.md`
  - `VECTOR_CONTENT_LICENSING_REGISTER.xlsx` (and CSV backup)
  - `VECTOR_SOURCE_GAPS.md`
  - `VECTOR_PROGRESS_REGISTER.md` (verified/partial/proposed/unverified/blocked)

## 4. Evidence & integrity rules
- No invented URLs, titles, standards clauses, or programme details.
- Record actual licence/terms and redistribution status (A reusable / B reference-only / C commercial reference).
- Distinguish verified facts from proposals; mark uncertain access/licensing clearly.
- Technical/safety content requires authoritative sources and later review stages.

## 5. Unresolved questions (to document as discovered)
- Exact redistribution rights for specific manufacturer documents/courses (often terms-restricted).
- Access/licensing for IEC/EN standards texts (typically paid) vs public guidance.
- Depth of accessible Zimbabwean/South African/EU vocational curriculum documents.
- Best offline/Moodle/Kolibri integration boundaries given existing prototype.