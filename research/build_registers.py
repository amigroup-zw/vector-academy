import csv
import os
import xlsxwriter

os.makedirs("research/data", exist_ok=True)

# Verified/partially verified initial Phase 1 sources (evidence-based; no invented details)
sources = [
    {
        "Resource ID": "VEC-SRC-001",
        "Title": "Circuits and Electronics (6.002)",
        "Publisher": "MIT OpenCourseWare",
        "Author": "Prof. Anant Agarwal (instructor listed)",
        "Source URL": "https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/",
        "Publication date": "Spring 2007 (as taught)",
        "Last updated": "Not stated on course page; site terms updated 2026-08-11",
        "Subject": "Electrical engineering / electronics",
        "Subtopic": "Lumped circuits, resistive networks, sources, MOS, digital abstraction, amplifiers, dynamics",
        "Learning level": "Undergraduate (beginner-intermediate EE foundations)",
        "Resource type": "Course (lecture videos, notes, labs, assignments, exams)",
        "Language": "English",
        "Licence": "CC BY-NC-SA 4.0 (site terms)",
        "Redistribution": "Permitted with attribution, noncommercial, share-alike (per terms)",
        "Modification": "Permitted with attribution, share-alike (per terms)",
        "Technical authority": "MIT EECS course materials",
        "Learning objectives": "Foundational circuit analysis and analog/digital electronics concepts",
        "Practical relevance": "Supports circuit theory underpinning fault-finding; not industrial maintenance procedures",
        "Vector module": "Level 1 Electrical foundations; Level 2 components/electronics basics",
        "Quality score": "High (authoritative, structured, complete course)",
        "Acquisition status": "Verified",
    },
    {
        "Resource ID": "VEC-SRC-002",
        "Title": "DC Electrical Circuit Analysis - A Practical Approach",
        "Publisher": "LibreTexts / dissidents.com (source noted)",
        "Author": "James M. Fiore",
        "Source URL": "https://eng.libretexts.org/Bookshelves/Electrical_Engineering/Electronics/DC_Electrical_Circuit_Analysis_-_A_Practical_Approach_(Fiore)",
        "Publication date": "Not stated on page",
        "Last updated": "2024-03-02 (page modified)",
        "Subject": "Electrical engineering",
        "Subtopic": "DC circuits, notation, Ohm's law concepts, series/parallel, network theorems, nodal/mesh, capacitors/inductors intro",
        "Learning level": "Beginner-intermediate",
        "Resource type": "Open textbook",
        "Language": "English",
        "Licence": "CC BY-NC-SA 4.0 (page tags)",
        "Redistribution": "Permitted with attribution, noncommercial, share-alike",
        "Modification": "Permitted with attribution, share-alike",
        "Technical authority": "Engineering textbook by James M. Fiore (MVCC)",
        "Learning objectives": "DC circuit theory and practical analysis",
        "Practical relevance": "Foundations for measurement and fault diagnosis in DC systems",
        "Vector module": "Level 1 Electrical foundations",
        "Quality score": "High",
        "Acquisition status": "Verified",
    },
    {
        "Resource ID": "VEC-SRC-003",
        "Title": "Control of Hazardous Energy (Lockout/Tagout)",
        "Publisher": "Occupational Safety and Health Administration (OSHA), U.S. Department of Labor",
        "Author": "OSHA",
        "Source URL": "https://www.osha.gov/control-hazardous-energy",
        "Publication date": "Not stated on topic page",
        "Last updated": "Not stated on topic page",
        "Subject": "Electrical/workplace safety",
        "Subtopic": "Hazardous energy control, LOTO practices, training requirements, related standards",
        "Learning level": "Beginner-intermediate (workers/supervisors)",
        "Resource type": "Guidance/topic page and linked publications",
        "Language": "English",
        "Licence": "U.S. government public information (verify specific document terms before reuse)",
        "Redistribution": "Generally permitted for U.S. federal public materials; verify per linked document",
        "Modification": "Verify per document",
        "Technical authority": "OSHA regulatory/guidance authority (U.S.)",
        "Learning objectives": "Understand hazardous energy risks and LOTO program elements",
        "Practical relevance": "Directly relevant to safe isolation and maintenance safety",
        "Vector module": "Level 3 Electrical safety; Level 5 fault-finding safety",
        "Quality score": "High (authoritative safety guidance)",
        "Acquisition status": "Verified",
    },
    {
        "Resource ID": "VEC-SRC-004",
        "Title": "The Electricity at Work Regulations 1989 - Guidance (HSR25)",
        "Publisher": "Health and Safety Executive (HSE), UK",
        "Author": "HSE",
        "Source URL": "https://www.hse.gov.uk/pubns/books/hsr25.htm",
        "Publication date": "October 2015 (third edition)",
        "Last updated": "Page updated 2025-08-07",
        "Subject": "Electrical safety / regulation guidance",
        "Subtopic": "Compliance guidance for Electricity at Work Regulations 1989",
        "Learning level": "Intermediate (dutyholders, engineers, technicians)",
        "Resource type": "Guidance publication (free PDF download available)",
        "Language": "English",
        "Licence": "HSE content generally under Open Government Licence v3.0 unless stated; verify HSR25 PDF terms",
        "Redistribution": "Likely permitted under OGL with attribution if applicable; verify document notice",
        "Modification": "Verify per document",
        "Technical authority": "UK HSE regulatory guidance",
        "Learning objectives": "Understand duties and practical means to achieve electrical safety compliance",
        "Practical relevance": "Safe systems of work, competence, maintenance and testing context (UK)",
        "Vector module": "Level 3 Electrical safety; jurisdictional differences",
        "Quality score": "High",
        "Acquisition status": "Verified",
    },
    {
        "Resource ID": "VEC-SRC-005",
        "Title": "Electrical Installation Guide (IEC standards context)",
        "Publisher": "Schneider Electric",
        "Author": "Schneider Electric experts (as stated)",
        "Source URL": "https://www.se.com/ww/en/work/products/product-launch/electrical-installation-guide/",
        "Publication date": "Not stated on landing page",
        "Last updated": "Not stated on landing page",
        "Subject": "Electrical installation / distribution",
        "Subtopic": "Design, install, inspect, maintain LV installations; protection, earthing, cables, RCDs, PV, etc.",
        "Learning level": "Intermediate-advanced (practitioners/engineers)",
        "Resource type": "Technical guide / online wiki and downloadable materials",
        "Language": "English",
        "Licence": "Proprietary/copyrighted by Schneider Electric (terms apply); not openly licensed for reuse",
        "Redistribution": "Not permitted without permission (reference/link only)",
        "Modification": "Not permitted without permission",
        "Technical authority": "Major manufacturer technical expertise; IEC-aligned guidance (verify specific claims)",
        "Learning objectives": "Practical design and installation principles per IEC context",
        "Practical relevance": "High for installation, protection and distribution topics",
        "Vector module": "Level 2 Equipment; Level 4 Installation/systems; standards-based reasoning",
        "Quality score": "High (practical authority) but licensing restrictive",
        "Acquisition status": "Verified (access/landing); document licensing needs review",
    },
    {
        "Resource ID": "VEC-SRC-006",
        "Title": "BS 7671 (IET Wiring Regulations) and Guidance Publications",
        "Publisher": "IET / BSI",
        "Author": "IET/BSI committees",
        "Source URL": "https://electrical.theiet.org/bs-7671/",
        "Publication date": "BS 7671:2018+A4:2026 current edition (as stated)",
        "Last updated": "Site content updated ongoing (not specified)",
        "Subject": "Electrical installation standards (UK)",
        "Subtopic": "Requirements for electrical installations; guidance notes, on-site guide",
        "Learning level": "Intermediate-advanced (qualified persons/learners in UK context)",
        "Resource type": "Standard and guidance publications (commercial/licensed access)",
        "Language": "English",
        "Licence": "Copyrighted; paid/licensed publications (not open)",
        "Redistribution": "Not permitted",
        "Modification": "Not permitted",
        "Technical authority": "UK national wiring standard (BS 7671)",
        "Learning objectives": "Understand regulatory/standard requirements for installations (UK)",
        "Practical relevance": "Essential for UK installation competence; jurisdiction-specific",
        "Vector module": "Level 3/4 safety & installation; standards awareness (no clause reproduction)",
        "Quality score": "Very high authority; access restricted",
        "Acquisition status": "Verified (availability/status); content not acquired",
    },
    {
        "Resource ID": "VEC-SRC-007",
        "Title": "Electrical Measurement Safety Online Course",
        "Publisher": "Fluke Corporation",
        "Author": "Fluke subject matter experts (as stated)",
        "Source URL": "https://www.fluke.com/en-us/learn/online-courses/electrical-measurement-safety",
        "Publication date": "Not stated",
        "Last updated": "Not stated",
        "Subject": "Electrical safety / test instruments",
        "Subtopic": "Shock/arc hazards, PPE, safe work practices, test tool standards/ratings, inspection",
        "Learning level": "Beginner-intermediate (test tool users)",
        "Resource type": "Online training course (free, registration)",
        "Language": "English",
        "Licence": "Proprietary course content/terms (not open CC)",
        "Redistribution": "Not permitted without permission",
        "Modification": "Not permitted without permission",
        "Technical authority": "Test equipment manufacturer training content",
        "Learning objectives": "Safe use and selection of electrical test tools",
        "Practical relevance": "Directly relevant to measurement and troubleshooting safety",
        "Vector module": "Level 3 Electrical safety; Level 5 diagnostics/measurement",
        "Quality score": "High for practical safety awareness; licensing restrictive",
        "Acquisition status": "Verified",
    },
    {
        "Resource ID": "VEC-SRC-008",
        "Title": "Circuit Simulator Applet (Falstad)",
        "Publisher": "Paul Falstad (falstad.com)",
        "Author": "Paul Falstad; JS port by Iain Sharp",
        "Source URL": "https://www.falstad.com/circuit/",
        "Publication date": "Not stated on page",
        "Last updated": "Ongoing (GitHub commits referenced)",
        "Subject": "Circuit simulation / electronics education",
        "Subtopic": "Interactive analog/digital circuit simulation, visualization of voltage/current",
        "Learning level": "Beginner-intermediate (conceptual circuits)",
        "Resource type": "Interactive simulator (browser/offline versions)",
        "Language": "English (UI varies)",
        "Licence": "Open-source code (see GitHub circuitjs1; license details to confirm per repo) - verify before redistribution/integration",
        "Redistribution": "Potentially permitted per source license; verify",
        "Modification": "Potentially permitted per source license; verify",
        "Technical authority": "Widely used educational simulator; model simplifications apply",
        "Learning objectives": "Explore circuit behavior and basic analysis",
        "Practical relevance": "Good for concepts; limited for industrial fault diagnosis fidelity",
        "Vector module": "Level 1 foundations; interactive learning (candidate integration/reference)",
        "Quality score": "High for conceptual learning; not industrial-grade",
        "Acquisition status": "Verified",
    },
    {
        "Resource ID": "VEC-SRC-009",
        "Title": "PhET Interactive Simulations (Circuit Construction Kit and others)",
        "Publisher": "PhET Interactive Simulations, University of Colorado Boulder",
        "Author": "PhET Team",
        "Source URL": "https://phet.colorado.edu/en/simulations/circuit-construction-kit-dc",
        "Publication date": "Varies by simulation/version",
        "Last updated": "Varies by simulation",
        "Subject": "Physics/electrical circuits education",
        "Subtopic": "DC/AC circuits, components, measurement concepts",
        "Learning level": "Beginner (K-12/intro)",
        "Resource type": "Interactive simulations, activities",
        "Language": "Multiple (varies)",
        "Licence": "Varies by version/date (historical HTML may be CC BY 4.0; newer terms differ) - must verify per simulation/version",
        "Redistribution": "Depends on specific simulation license/terms",
        "Modification": "Depends on specific simulation license/terms",
        "Technical authority": "Research-based educational simulations (U. Colorado Boulder)",
        "Learning objectives": "Conceptual understanding of circuits",
        "Practical relevance": "Conceptual only; not suitable alone for industrial diagnostics",
        "Vector module": "Level 1 foundations (concept support)",
        "Quality score": "High for pedagogy; licensing/version-sensitive",
        "Acquisition status": "Verified (platform/licensing complexity noted)",
    },
    {
        "Resource ID": "VEC-SRC-010",
        "Title": "OpenPLC (Runtime v3 archived; ecosystem)",
        "Publisher": "OpenPLC Project / Autonomy Logic (ecosystem)",
        "Author": "Thiago Alves and contributors",
        "Source URL": "https://github.com/thiagoralves/OpenPLC_v3",
        "Publication date": "Project ongoing historically; v3 archived 2026-04-04 (repo notice)",
        "Last updated": "Archived (read-only) as stated on repo",
        "Subject": "Industrial automation / PLC",
        "Subtopic": "Open-source PLC runtime, IEC 61131-3 context, simulation/hardware targets",
        "Learning level": "Intermediate-advanced",
        "Resource type": "Software/runtime and documentation",
        "Language": "English",
        "Licence": "GPL-3.0 (repo license for v3)",
        "Redistribution": "Permitted under GPL terms",
        "Modification": "Permitted under GPL terms",
        "Technical authority": "Widely referenced open-source PLC project; EOL for v3 noted",
        "Learning objectives": "Understand PLC programming/runtime concepts in practice",
        "Practical relevance": "Relevant to control systems/automation modules; not core electrical safety content",
        "Vector module": "Level 4/6 control systems & industrial automation (future)",
        "Quality score": "Medium-high (practical, but v3 EOL/status considerations)",
        "Acquisition status": "Verified",
    },
]

licensing = [
    {
        "Resource ID": s["Resource ID"],
        "Title": s["Title"],
        "Publisher": s["Publisher"],
        "Source URL": s["Source URL"],
        "Licence": s["Licence"],
        "Category": (
            "A - REUSABLE" if "CC BY" in s["Licence"] or "GPL" in s["Licence"] or "OGL" in s["Licence"]
            else "B - REFERENCE ONLY" if "public information" in s["Licence"] or "verify" in s["Licence"].lower()
            else "C - COMMERCIAL REFERENCE"
        ),
        "Redistribution": s["Redistribution"],
        "Modification": s["Modification"],
        "Attribution/Notices": "Required per license/terms where applicable; preserve notices",
        "Verification status": s["Acquisition status"],
        "Notes": "Verify specific document terms before packaging/redistribution; links preferred for restricted materials.",
    }
    for s in sources
]

headers = list(sources[0].keys())
lic_headers = list(licensing[0].keys())

with open("research/data/VECTOR_SOURCE_REGISTER.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=headers)
    w.writeheader(); w.writerows(sources)

with open("research/data/VECTOR_CONTENT_LICENSING_REGISTER.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=lic_headers)
    w.writeheader(); w.writerows(licensing)

def write_xlsx(path, sheet_name, headers, rows):
    wb = xlsxwriter.Workbook(path)
    ws = wb.add_worksheet(sheet_name[:31])
    header_fmt = wb.add_format({"bold": True, "bg_color": "#D9EAF7", "border": 1})
    wrap = wb.add_format({"text_wrap": True, "valign": "top", "border": 1})
    for col, h in enumerate(headers):
        ws.write(0, col, h, header_fmt)
        ws.set_column(col, col, 28)
    for r, row in enumerate(rows, start=1):
        for c, h in enumerate(headers):
            ws.write(r, c, row.get(h, ""), wrap)
    ws.freeze_panes(1, 0)
    wb.close()

write_xlsx("research/VECTOR_SOURCE_REGISTER.xlsx", "Sources", headers, sources)
write_xlsx("research/VECTOR_CONTENT_LICENSING_REGISTER.xlsx", "Licensing", lic_headers, licensing)

print("wrote", len(sources), "sources")
