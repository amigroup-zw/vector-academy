# Solar PV Engineering — Source Register

**Course:** PV-201 Solar PV Engineering and Installation
**Register version:** 1.0
**Compiled:** 2026-11-16
**Owner:** Vector Academy curriculum team

## Purpose and honesty statement

This register lists every class of source the programme relies on. It exists so that a
reviewer can trace a lesson claim back to a source, and so that the authoring team cannot
quietly introduce an unsupported specification, clause number or regulatory requirement.

Two rules govern this register:

1. **Title/year verification is not clause verification.** A standard is listed as
   `title-verified` when its number, title and edition year have been confirmed. Nobody on
   the authoring team has reproduced its clause text in this repository. Any statement in a
   lesson that appears to paraphrase a clause is a teaching-level summary and must be checked
   against the purchased standard before it is used as a compliance claim.
2. **Jurisdiction is not asserted.** Zimbabwean requirements are named by the authority that
   owns them (ZETDC, ZERA, SAZ, local authority) and are described as items to confirm. No
   clause, tariff, limit or approval route is invented.

Where an edition may have been superseded, the entry says so rather than silently using an
old edition as current.

## How lessons cite sources

Every lesson carries a `references` block and a document-level `references` array. Both use
the register identifiers (`SRC-xx`) as the local reference `id`, so a lesson reference can be
matched to this register mechanically. Lesson prose cites sources by author/organisation and
year, for example "IEC 62548:2016" or "NREL PVWatts documentation", never by a clause number
that has not been read.

## A. International standards

| ID | Source | Edition / year | Status in this register | Used for |
|---|---|---|---|---|
| SRC-01 | IEC 62548 — Photovoltaic (PV) arrays — Design requirements | 2016 | Title-verified; edition currency to be re-checked before publication | Array design context: string configuration, protection, isolation, labelling, DC arc-fault awareness |
| SRC-02 | IEC 62446-1 — Photovoltaic (PV) systems — Requirements for testing, documentation and maintenance — Part 1: Grid connected systems — Documentation, commissioning tests and inspection | 2016 | Title-verified | Commissioning test categories, documentation set, inspection records |
| SRC-03 | IEC 62446-2 — Photovoltaic (PV) systems — Requirements for testing, documentation and maintenance — Part 2: Grid connected systems — Maintenance of PV systems | 2020 | Title-verified | Preventive maintenance scope and records |
| SRC-04 | IEC 60364-7-712 — Low-voltage electrical installations — Part 7-712: Requirements for special installations or locations — Solar photovoltaic (PV) power supply systems | 2016 | Title-verified | Installation requirements for the PV supply system, isolation and wiring practice |
| SRC-05 | IEC 60364-5-52 — Low-voltage electrical installations — Part 5-52: Selection and erection of electrical equipment — Wiring systems | 2009 | Title-verified | Cable selection, installation methods, derating, voltage drop |
| SRC-06 | IEC 60364-4-41 — Low-voltage electrical installations — Part 4-41: Protection for safety — Protection against electric shock | 2005 + AMD1:2017 | Title-verified | Shock protection principles, automatic disconnection, RCD use |
| SRC-07 | IEC 60364-5-54 — Low-voltage electrical installations — Part 5-54: Selection and erection of electrical equipment — Earthing arrangements and protective conductors | 2011 | Title-verified | Earthing and bonding arrangements |
| SRC-08 | IEC 60364-6 — Low-voltage electrical installations — Part 6: Verification | 2016 | Title-verified | Verification and periodic inspection method |
| SRC-09 | IEC 61215-1 — Terrestrial photovoltaic (PV) modules — Design qualification and type approval — Part 1: Test requirements | 2021 | Title-verified | What module type approval does and does not prove |
| SRC-10 | IEC 61730-1 — Photovoltaic (PV) module safety qualification — Part 1: Requirements for construction | 2023 | Title-verified; edition currency to be re-checked | Module safety class, construction and application class |
| SRC-11 | IEC 61730-2 — Photovoltaic (PV) module safety qualification — Part 2: Requirements for testing | 2023 | Title-verified | Safety test categories |
| SRC-12 | IEC 60904-3 — Photovoltaic devices — Part 3: Measurement principles for terrestrial photovoltaic (PV) solar devices with reference spectral irradiance data | 2019 | Title-verified | STC definition, reference spectrum, measurement basis |
| SRC-13 | IEC 60904-1 — Photovoltaic devices — Part 1: Measurement of photovoltaic current–voltage characteristics | 2020 | Title-verified | I–V measurement method |
| SRC-14 | IEC 60891 — Photovoltaic devices — Procedures for temperature and irradiance corrections to measured I–V characteristics | 2021 | Title-verified | Correcting field I–V measurements to reference conditions |
| SRC-15 | IEC 61853-1 — Photovoltaic (PV) module performance testing and energy rating — Part 1: Irradiance and temperature performance measurements and power rating | 2011 | Title-verified | Energy rating beyond a single STC point |
| SRC-16 | IEC 61724-1 — Photovoltaic system performance — Part 1: Monitoring | 2021 | Title-verified | Performance ratio, monitoring quantities and data quality |
| SRC-17 | IEC 62109-1 — Safety of power converters for use in photovoltaic power systems — Part 1: General requirements | 2010 | Title-verified | Inverter/charge-controller safety context |
| SRC-18 | IEC 62109-2 — Safety of power converters for use in photovoltaic power systems — Part 2: Particular requirements for inverters | 2011 | Title-verified | Grid-interactive inverter safety context |
| SRC-19 | IEC 62116 — Utility-interconnected photovoltaic inverters — Test procedure of islanding prevention measures | 2014 | Title-verified | Anti-islanding test principle |
| SRC-20 | IEC 61727 — Photovoltaic (PV) systems — Characteristics of the utility interface | 2004 | Title-verified; edition currency to be re-checked | Grid-interface characteristics as an international reference, not a local requirement |
| SRC-21 | IEC 62509 — Battery charge controllers for photovoltaic systems — Performance and functioning | 2010 | Title-verified | Charge-controller performance and protection functions |
| SRC-22 | IEC 61427-1 — Secondary cells and batteries for renewable energy storage — General requirements and methods of test — Part 1: Photovoltaic off-grid application | 2013 | Title-verified | Battery duty cycle and test basis for off-grid PV |
| SRC-23 | IEC 62619 — Secondary cells and batteries containing alkaline or other non-acid electrolytes — Safety requirements for secondary lithium cells and batteries, for use in industrial applications | 2022 | Title-verified | Lithium battery safety context |
| SRC-24 | IEC 62852 — Connectors for DC application in photovoltaic systems — Safety requirements and tests | 2014 | Title-verified | DC connector safety and compatibility |
| SRC-25 | IEC 62930 — Electric cables for photovoltaic systems with a voltage rating of 1.5 kV DC | 2017 | Title-verified | PV DC cable construction and rating |
| SRC-26 | IEC 60529 — Degrees of protection provided by enclosures (IP code) | 1989 + amendments | Title-verified | IP rating interpretation |
| SRC-27 | IEC 61140 — Protection against electric shock — Common aspects for installation and equipment | 2015 | Title-verified | Protective earthing and bonding principles |
| SRC-28 | IEC 62305 — Protection against lightning (series) | 2010 + amendments | Title-verified | Lightning risk and surge protection context; a full risk assessment is a specialist task |
| SRC-29 | IEC 61173 — Overvoltage protection for photovoltaic (PV) power generating systems — Guide | 1992 | Title-verified; edition currency to be re-checked | Surge protection placement principles |
| SRC-30 | IEC 62124 — Photovoltaic (PV) stand-alone systems — Design verification | 2004 | Title-verified | Stand-alone system verification categories |
| SRC-31 | IEC 60947-3 — Low-voltage switchgear and controlgear — Part 3: Switches, disconnectors, switch-disconnectors and fuse-combination units | 2015 | Title-verified | DC isolator selection and utilisation category |
| SRC-32 | IEC 60269 — Low-voltage fuses (series) | Current parts | Title-verified | Fuse selection and DC application |
| SRC-33 | IEC 61439 — Low-voltage switchgear and controlgear assemblies (series) | Current parts | Title-verified | Combiner and distribution assembly construction |
| SRC-34 | IEC 62446-3 — Photovoltaic (PV) systems — Requirements for testing, documentation and maintenance — Part 3: Photovoltaic modules and plants — Outdoor infrared thermography | 2017 | Title-verified | Thermal inspection method and reporting |

## B. Government, laboratory and industry references

| ID | Source | Year | Access | Used for |
|---|---|---|---|---|
| SRC-35 | National Renewable Energy Laboratory — PVWatts documentation and PVWatts Version 5 Manual (Dobos) | 2014–2024 | Open | Energy-yield modelling, performance ratio, loss assumptions |
| SRC-36 | NREL — System Advisor Model (SAM) documentation | Current | Open | Performance modelling practice and financial parameter structure |
| SRC-37 | Sandia National Laboratories — PV Performance Modeling Collaborative | Current | Open | Irradiance transposition, module temperature and loss modelling |
| SRC-38 | IEA Photovoltaic Power Systems Programme — Trends in Photovoltaic Applications | Annual | Open | Installed-capacity and market context |
| SRC-39 | IRENA — Renewable Power Generation Costs | Annual | Open | Cost context for PV and battery storage |
| SRC-40 | World Bank / ESMAP — Global Solar Atlas | Current | Open | Screening-level solar resource for a site |
| SRC-41 | NASA — POWER project climate data | Current | Open | Screening-level irradiance and temperature data |
| SRC-42 | PVEducation (Honsberg & Bowden) | Current | Open | Teaching-level explanation of solar cell and solar geometry physics |
| SRC-43 | World Health Organization — guidance on lead-acid battery handling and lead exposure | Current | Open | Battery safety and waste-handling context |
| SRC-44 | IEEE 1547 — Interconnection and interoperability of distributed energy resources | 2018 | Standards body | International comparator for grid interconnection; not a Zimbabwean requirement |

## C. Textbooks

| ID | Source | Edition | Publisher / year | Used for |
|---|---|---|---|---|
| SRC-45 | Messenger & Abtahi — Photovoltaic Systems Engineering | 4th | CRC Press, 2017 | System design method, load analysis, standalone sizing, batteries |
| SRC-46 | Häberlin — Photovoltaics: System Design and Practice | 1st English | Wiley, 2012 | Grid-connected design, inverters, earthing, lightning protection |
| SRC-47 | Masters — Renewable and Efficient Electric Power Systems | 2nd | Wiley-IEEE, 2013 | Electrical analysis, resource, grid interconnection |
| SRC-48 | Duffie & Beckman — Solar Engineering of Thermal Processes | 4th | Wiley, 2013 | Solar position and tilted-surface irradiance |
| SRC-49 | IEC 60364 series handbook commentary (any reputable national commentary) | Current | Library | Installation practice interpretation; clause text must come from the standard |

## D. Manufacturer and project documents

| ID | Source class | Status | Used for |
|---|---|---|---|
| SRC-50 | Module datasheet supplied with the project | Manufacturer-issued | Voc, Isc, Vmp, Imp, temperature coefficients, dimensions, clamping zones, system voltage, fire class |
| SRC-51 | Inverter datasheet supplied with the project | Manufacturer-issued | MPPT window, max DC voltage, max input current, AC output, protection settings |
| SRC-52 | Battery datasheet supplied with the project | Manufacturer-issued | Chemistry, nominal voltage, capacity, C-rate, depth of discharge, cycle life, charge profile |
| SRC-53 | Charge-controller datasheet supplied with the project | Manufacturer-issued | MPPT/PWM type, max PV voltage, max charge current, load output |
| SRC-54 | Mounting-system installation manual | Manufacturer-issued | Clamping zones, torque values, rail spans, wind/snow design responsibility |
| SRC-55 | Connector and cable datasheets | Manufacturer-issued | Rated voltage/current, temperature rating, insulation, mating compatibility |

Manufacturer data is never generalised. Where a lesson uses a numeric module or inverter
value, the lesson marks it `illustrative` unless the exercise supplies a real datasheet, and
the learner is instructed to substitute the datasheet they were given.

## E. Zimbabwean authorities and local data

| ID | Authority | What it owns | How the programme treats it |
|---|---|---|---|
| SRC-56 | Meteorological Services Department (MSD), Zimbabwe — https://www.weather.co.zw/ | National climate and solar radiation observations | Cited for climate context only; site-specific data must be requested. Screening estimates are labelled as such. |
| SRC-57 | Zimbabwe Electricity Transmission and Distribution Company (ZETDC) | Grid connection, metering, network access, supply quality | Named as the authority to confirm connection requirements; no tariff, limit or connection rule is asserted. |
| SRC-58 | Zimbabwe Energy Regulatory Authority (ZERA) | Electricity licensing and regulation, including licensing of installers where applicable | Named as the authority to confirm licensing and regulatory requirements; no licence class or fee is asserted. |
| SRC-59 | Standards Association of Zimbabwe (SAZ) | Adoption of standards in Zimbabwe | Named as the body to confirm which standards are adopted and current; no adoption claim is made. |
| SRC-60 | Local authority (city or district council) | Building and development approval, roof/structural consent | Named as the approval authority; the programme teaches the learner to ask, not what the answer will be. |
| SRC-61 | Employer and site owner | Site rules, permit-to-work, structural sign-off, insurance conditions | Treated as binding over any generic teaching example. |

## F. Known gaps and verification actions

The following are open items. They are recorded so that reviewers can see what is not yet
proven rather than assuming completeness.

1. **Edition currency of IEC 62548, IEC 61730-1 and IEC 61727.** These have been revised at
   least once. Before publication, confirm the current edition and update this register and
   the affected lesson references.
2. **Zimbabwean wiring regulation status.** The programme does not assert which edition of
   any wiring regulation is in force in Zimbabwe. Confirm with SAZ and ZERA.
3. **ZETDC connection requirements.** No net-metering, export limit, protection-setting or
   meter-arrangement detail is asserted. Confirm in writing for each project.
4. **Structural design.** No roof load capacity, wind pressure or fixing pull-out value is
   asserted. A structural engineer or the mounting manufacturer's project-specific design is
   required.
5. **Battery room ventilation and fire requirements.** The programme teaches the principles
   and the questions; the applicable local requirement must be confirmed with the authority
   having jurisdiction and the battery manufacturer.
6. **Cost data.** No price is presented as current. Cost exercises use a stated date and a
   clearly labelled assumption set.
7. **Datasheet currency.** Manufacturer values used in teaching are illustrative and are
   replaced by the project datasheet in every assessed task.

## G. Sources deliberately not used

- Wikipedia and undated web summaries: not acceptable as a citation of record.
- Vendor marketing pages without a datasheet: acceptable only as a pointer, never as the
  source of a numeric rating.
- Any clause number, threshold or regulatory limit that could not be verified against the
  purchased document: excluded.
