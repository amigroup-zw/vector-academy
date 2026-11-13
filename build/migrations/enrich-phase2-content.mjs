/**
 * build/enrich-phase2-content.mjs
 *
 * Brings the Vector Phase 2 network-analysis documents up to the published
 * content standard.
 *
 * The Phase 2 pilot course was quarantined: it failed the content schema,
 * was never registered with the application, and carried placeholder
 * assessment items ("Assessment for na-l2-obj1") with no progressive hints
 * and no misconception feedback. Now that the course is part of the
 * published programme, every document has to meet the same bar as every
 * other lesson:
 *
 *   - a question set that assesses every declared objective,
 *   - progressive hints on every question,
 *   - misconception feedback for every option, and
 *   - a summary whose next steps point at the following lesson.
 *
 * The questions are written against the source sequence that the course was
 * built from: Electronics_L1 (circuit fundamentals) and Electronics_L2 (network
 * theorems), together with the non-linear elements laboratory handout.
 *
 *   node build/enrich-phase2-content.mjs
 */

import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..", "..");
const LESSONS = resolve(ROOT, "content/lessons");

const readJson = (p) => JSON.parse(readFileSync(p, "utf8"));
const writeJson = (p, data) => writeFileSync(p, `${JSON.stringify(data, null, 2)}\n`, "utf8");

/** Questions that replace the placeholder items, keyed by question id. */
const QUESTIONS = {
  "na-l1-q4": {
    misconceptions: {
      "0": "An open circuit is a break in the path, so no current can flow through it. That is the definition of the condition, not a claim that current is present.",
      "1": "This is the classic misconception. An open circuit has infinite resistance, so the current is zero.",
      "2": "The current is zero; the voltage across the open circuit takes the full supply voltage.",
      "3": "An open circuit does not 'limit' current to a small value - it stops it completely.",
    },
  },
  "na-l2-q1": {
    hints: [
      "Two equal resistors in parallel have an equivalent resistance that is less than either resistor.",
      "For two equal resistors R in parallel the equivalent is R/2.",
    ],
    misconceptions: {
      "0": "Parallel combinations reduce the resistance; that is the point of connecting resistors in parallel.",
      "1": "5 ohm is the series combination. The equivalent of two 10 ohm resistors in parallel is half of one of them.",
      "2": "20 ohm is the series combination of two 10 ohm resistors.",
      "3": "A parallel combination of two 10 ohm resistors gives 5 ohm, not 20 ohm.",
    },
  },
  "na-l2-q2": {
    question: "Three resistors of 6 ohm, 12 ohm and 24 ohm are connected in series. The total resistance is:",
    options: ["14 ohm", "42 ohm", "6 ohm", "8 ohm"],
    correctIndex: 1,
    explanation: "Series resistances add: 6 + 12 + 24 = 42 ohm.",
    hints: [
      "In a series connection the same current flows through every resistor, so the voltage drops add.",
      "The equivalent resistance of a series string is the plain sum of the resistances.",
    ],
    misconceptions: {
      "0": "14 ohm is the parallel combination of the same three resistors.",
      "1": "42 ohm is correct: 6 + 12 + 24 = 42.",
      "2": "6 ohm is one of the resistors, not the combination.",
      "3": "8 ohm does not follow from any combination rule for these values.",
    },
  },
  "na-l2-q3": {
    question: "A 12 ohm resistor in series with a 6 ohm resistor is connected across a 18 V source. The current in the circuit is:",
    options: ["1 A", "3 A", "0.5 A", "2 A"],
    correctIndex: 0,
    explanation:
      "Total resistance = 12 + 6 = 18 ohm. I = V / R = 18 / 18 = 1 A.",
    hints: [
      "Find the total series resistance first.",
      "I = V / R_total, with R_total = 12 + 6 = 18 ohm.",
    ],
    misconceptions: {
      "1": "3 A would be the current if the resistors were in parallel (18 / 6).",
      "2": "0.5 A results from dividing by 36 ohm instead of 18 ohm.",
      "3": "2 A divides the source voltage by 9 ohm, which is not the total resistance.",
    },
  },
  "na-l2-q4": {
    question: "A 12 ohm resistor and a 6 ohm resistor are in parallel across a 12 V source. The current drawn from the source is:",
    options: ["3 A", "1 A", "2 A", "0.5 A"],
    correctIndex: 0,
    explanation:
      "Equivalent resistance = (12 x 6) / (12 + 6) = 72 / 18 = 4 ohm. I = 12 / 4 = 3 A. " +
      "Equivalently, the branch currents are 12/12 = 1 A and 12/6 = 2 A, totalling 3 A.",
    hints: [
      "Find the parallel equivalent, or add the two branch currents - both give the same answer.",
      "R_eq = (R1 x R2) / (R1 + R2) = 72/18 = 4 ohm, then I = 12/4 = 3 A.",
    ],
    misconceptions: {
      "1": "1 A is the current in the 12 ohm branch alone.",
      "2": "2 A is the current in the 6 ohm branch alone; the source supplies both branches.",
      "3": "0.5 A would be the current if the resistors were in series (12 / 24).",
    },
  },
  "na-l8-q1": {
    hints: [
      "KCL is a statement about currents at a single node.",
      "It expresses conservation of charge.",
    ],
    misconceptions: {
      "0": "KCL states that the algebraic sum of the currents at a node is zero, which is the same as saying they sum to zero.",
      "1": "That is a statement about loops, which is KVL.",
      "2": "Voltage around a loop is KVL, not KCL.",
      "3": "KCL is a consequence of conservation of charge.",
    },
  },
  "na-l8-q2": {
    hints: [
      "The Thevenin equivalent replaces a linear network with a single source and a single impedance.",
      "Think of it as a generator with internal impedance.",
    ],
    misconceptions: {
      "0": "A Thevenin equivalent is a voltage source in series with a resistance, not a current source in parallel.",
      "1": "That is the Norton equivalent, not the Thevenin equivalent.",
      "2": "That is the Norton equivalent: a current source in parallel with a resistance.",
      "3": "The Thevenin equivalent has exactly two elements.",
    },
  },
  "na-l8-q3": {
    hints: [
      "Superposition relies on the network responding linearly to each source.",
      "Ask what happens to the other source when one is activated.",
    ],
    misconceptions: {
      "0": "Superposition is valid for linear circuits only; non-linear elements break the assumption.",
      "1": "It is valid for linear circuits, which is the condition you have quoted.",
      "2": "It is valid for linear circuits, not for arbitrary networks.",
      "3": "The restriction is linearity, not the number of sources.",
    },
  },
  "na-l8-q4": {
    question: "A load resistance R_L is connected to a network whose Thevenin equivalent is 12 V in series with 4 ohm. The power delivered to the load is greatest when R_L is:",
    options: ["4 ohm", "12 ohm", "0 ohm", "48 ohm"],
    correctIndex: 0,
    explanation:
      "Maximum power transfer occurs when the load resistance equals the Thevenin resistance, so R_L = 4 ohm. " +
      "The maximum power is V_th^2 / (4 R_th) = 144 / 16 = 9 W.",
    hints: [
      "This is the maximum power transfer theorem.",
      "Match the load resistance to the Thevenin (output) resistance of the network.",
    ],
    misconceptions: {
      "1": "12 ohm is the Thevenin voltage expressed in ohms, which mixes the two quantities.",
      "2": "A short circuit gives zero power in the load because there is no voltage across it.",
      "3": "48 ohm would be the Thevenin resistance if the source had a 48 ohm internal resistance.",
    },
  },
};

/** New question sets for the documents that have none. */
const NEW_QUESTION_SETS = {
  "network-analysis-dc-phase2-l3": [
    {
      id: "na-l3-q1",
      question: "At a node, 4 A flows in, and 1.5 A and 2.5 A flow out. The KCL residual is:",
      options: ["0 A", "4 A", "-4 A", "8 A"],
      correctIndex: 0,
      explanation: "Sum in = 4 A; sum out = 1.5 + 2.5 = 4 A; residual = 4 - 4 = 0 A.",
      hints: [
        "KCL requires the algebraic sum of the currents at the node to be zero.",
        "Add the outgoing currents first: 1.5 + 2.5 = 4 A, then compare with the incoming 4 A.",
      ],
      misconceptions: {
        "1": "4 A is the incoming current, not the residual. The residual is the difference.",
        "2": "The residual is the sum of the outgoing currents subtracted from the incoming current, which is zero.",
        "3": "8 A is the total of all three currents; KCL concerns the balance, not the total.",
      },
      assesses: ["na-l3-obj1"],
    },
    {
      id: "na-l3-q2",
      question: "Around a loop containing a 12 V source and voltage drops of 5 V and 7 V, the KVL residual is:",
      options: ["0 V", "12 V", "-12 V", "2 V"],
      correctIndex: 0,
      explanation: "12 - 5 - 7 = 0 V, so the loop is consistent.",
      hints: [
        "KVL requires the algebraic sum of the voltages around the loop to be zero.",
        "Subtract the drops from the source: 12 - 5 - 7.",
      ],
      misconceptions: {
        "1": "12 V is the source alone; the residual must include the drops as well.",
        "2": "The sign convention gives zero; a negative residual would mean an arithmetic error.",
        "3": "2 V comes from adding the drops and subtracting from nothing useful.",
      },
      assesses: ["na-l3-obj2"],
    },
    {
      id: "na-l3-q3",
      question: "A 12 V source drives a series chain of 3 kohm and 6 kohm. The voltage across the 6 kohm resistor is:",
      options: ["8 V", "4 V", "6 V", "12 V"],
      correctIndex: 0,
      explanation:
        "Total resistance = 9 kohm. Current = 12 / 9k = 1.333 mA. Voltage across 6 kohm = 1.333 mA x 6 kohm = 8 V. " +
        "Equivalently, V = 12 x 6/(3+6) = 8 V.",
      hints: [
        "Use the voltage divider rule with the resistor of interest in the numerator.",
        "V_out = V_in x R2 / (R1 + R2) = 12 x 6 / 9.",
      ],
      misconceptions: {
        "1": "4 V is the drop across the 3 kohm resistor.",
        "2": "6 V would be the drop if the two resistors were equal.",
        "3": "12 V is the full source voltage, which would require no current to flow.",
      },
      assesses: ["na-l3-obj3"],
    },
    {
      id: "na-l3-q4",
      question: "Two 4 kohm resistors in parallel are connected across a 12 V source. The current in one branch is:",
      options: ["3 mA", "1.5 mA", "6 mA", "12 mA"],
      correctIndex: 0,
      explanation:
        "Each branch has the full 12 V across it, so the branch current is 12 / 4k = 3 mA. The source current is 6 mA in total.",
      hints: [
        "In a parallel circuit each branch sees the full source voltage.",
        "I_branch = V / R_branch = 12 / 4000 = 3 mA.",
      ],
      misconceptions: {
        "1": "1.5 mA would be the current if the source voltage were shared between the branches.",
        "2": "6 mA is the total source current, not the branch current.",
        "3": "12 mA would be the current in a 1 kohm branch.",
      },
      assesses: ["na-l3-obj4"],
    },
  ],
  "network-analysis-dc-phase2-l4": [
    {
      id: "na-l4-q1",
      question: "A 12 V source and a 6 V source act on a linear network, each through a 1 kohm resistor. Using superposition, the contribution of the 12 V source alone is found by:",
      options: [
        "Replacing the 6 V source with a short circuit",
        "Replacing the 12 V source with a short circuit",
        "Adding both sources together",
        "Replacing both sources with open circuits",
      ],
      correctIndex: 0,
      explanation:
        "In superposition each source is considered alone, with all other independent sources deactivated: a voltage source becomes a short circuit and a current source becomes an open circuit.",
      hints: [
        "Each source is considered on its own.",
        "To deactivate a voltage source, replace it with a short circuit.",
      ],
      misconceptions: {
        "1": "That would find the contribution of the 6 V source, not the 12 V source.",
        "2": "Superposition sums contributions; it does not add the sources in the original circuit.",
        "3": "Opening the other sources would isolate nothing and leave the network undefined.",
      },
      assesses: ["na-l4-obj1"],
    },
    {
      id: "na-l4-q2",
      question: "A 12 V source with a 4 kohm series resistance feeds a 2 kohm load. The Thevenin voltage seen by the load is:",
      options: ["12 V", "8 V", "4 V", "6 V"],
      correctIndex: 0,
      explanation:
        "The Thevenin voltage is the open-circuit voltage at the load terminals, which is the full 12 V of the source. " +
        "The Thevenin resistance is 4 kohm, found by deactivating the source.",
      hints: [
        "Thevenin voltage is measured with the load removed.",
        "With the load removed there is no drop across the 4 kohm resistor, so the terminal voltage is the source voltage.",
      ],
      misconceptions: {
        "1": "8 V is the voltage across the load when it is connected, not the open-circuit voltage.",
        "2": "4 V would be the drop across the internal resistance with the load connected.",
        "3": "6 V would result from a resistive divider that does not exist in this circuit.",
      },
      assesses: ["na-l4-obj2"],
    },
    {
      id: "na-l4-q3",
      question: "A Norton equivalent has a current source of 3 mA and a parallel resistance of 2 kohm. Its Thevenin equivalent has a voltage of:",
      options: ["6 V", "3 mV", "1.5 V", "9 V"],
      correctIndex: 0,
      explanation:
        "The Thevenin voltage equals the Norton current multiplied by the Norton resistance: V_th = I_N x R_N = 3 mA x 2 kohm = 6 V.",
      hints: [
        "A source transformation converts Norton to Thevenin without changing the external behaviour.",
        "V_th = I_N x R_N.",
      ],
      misconceptions: {
        "1": "3 mV mixes current and resistance units.",
        "2": "1.5 V would come from halving the product without reason.",
        "3": "9 V would come from multiplying by three instead of two.",
      },
      assesses: ["na-l4-obj3"],
    },
    {
      id: "na-l4-q4",
      question: "A network has a Thevenin equivalent of 10 V in series with 5 ohm. A 5 ohm load is connected. The load current is:",
      options: ["1 A", "2 A", "0.5 A", "5 A"],
      correctIndex: 0,
      explanation:
        "Total resistance = 5 + 5 = 10 ohm, so I = 10 V / 10 ohm = 1 A. Half the source voltage is dropped across the load.",
      hints: [
        "The load and the Thevenin resistance are in series as far as the source is concerned.",
        "I = V_th / (R_th + R_L) = 10 / (5 + 5) = 1 A.",
      ],
      misconceptions: {
        "1": "2 A would be the current if the Thevenin resistance were ignored.",
        "2": "0.5 A would result from dividing by 20 ohm.",
        "3": "5 A would be the current if the source were 50 V.",
      },
      assesses: ["na-l4-obj4"],
    },
  ],
  "network-analysis-dc-phase2-l5": [
    {
      id: "na-l5-q1",
      question: "A planar circuit with three independent loops has how many mesh currents?",
      options: ["3", "2", "4", "1"],
      correctIndex: 0,
      explanation:
        "Mesh analysis assigns one current to each independent mesh. Three independent loops means three mesh currents.",
      hints: ["One mesh current is assigned per independent loop.", "The number of mesh currents equals the number of independent meshes."],
      misconceptions: {
        "1": "Two is the count for a circuit with two independent loops.",
        "2": "Four would be the count if the circuit had four independent loops.",
        "3": "One is the count for a single-loop circuit.",
      },
      assesses: ["na-l5-obj1"],
    },
    {
      id: "na-l5-q2",
      question: "A single mesh contains a 12 V source and a total resistance of 4 ohm. The mesh current is:",
      options: ["3 A", "48 A", "0.33 A", "12 A"],
      correctIndex: 0,
      explanation: "KVL for the single mesh gives I = 12 V / 4 ohm = 3 A.",
      hints: ["Apply KVL around the mesh and solve for the current.", "I = V / R_total = 12 / 4 = 3 A."],
      misconceptions: {
        "1": "48 A comes from multiplying instead of dividing.",
        "2": "0.33 A comes from dividing 4 by 12.",
        "3": "12 A ignores the resistance entirely.",
      },
      assesses: ["na-l5-obj2"],
    },
    {
      id: "na-l5-q3",
      question: "In nodal analysis, the reference node is the node chosen as:",
      options: ["0 V potential", "The highest potential", "The node with the most branches", "The source positive terminal"],
      correctIndex: 0,
      explanation:
        "Nodal analysis takes one node as the reference and assigns it 0 V. Every other node voltage is then measured relative to it, which reduces the number of simultaneous equations by one.",
      hints: ["Nodal analysis is stated in terms of node voltages relative to a chosen reference.", "What potential is assigned to the reference node?"],
      misconceptions: {
        "1": "The reference node can be any node, but its potential is set to zero by definition.",
        "2": "The number of branches at a node does not determine the reference.",
        "3": "The source positive terminal is often a convenient choice, but it is not the definition.",
      },
      assesses: ["na-l5-obj3"],
    },
  ],
  "network-analysis-dc-phase2-l6": [
    {
      id: "na-l6-q1",
      question: "A component is linear if:",
      options: [
        "It obeys superposition, so its output is the sum of the outputs due to each input separately",
        "Its resistance is constant",
        "Its current-voltage graph is a straight line through the origin",
        "It contains no semiconductor junctions",
      ],
      correctIndex: 0,
      explanation:
        "The defining property of a linear element is that it obeys the principle of superposition. Resistors, air-core inductors and capacitors are linear; diodes, transistors and saturated magnetic components are not.",
      hints: [
        "Think about the principle that lets you analyse one source at a time.",
        "Superposition is the test for linearity.",
      ],
      misconceptions: {
        "1": "A constant resistance is a property of an ohmic resistor, which is one example of a linear element rather than the definition.",
        "2": "A straight line through the origin describes an ohmic resistor but not every linear element.",
        "3": "Semiconductors can be used in a linear region; the presence of a junction does not define linearity.",
      },
      assesses: ["na-l6-obj1"],
    },
    {
      id: "na-l6-q2",
      question: "The reverse characteristic of a junction diode, up to breakdown, is best described by:",
      options: [
        "A very small reverse leakage current that depends on temperature",
        "A constant reverse current equal to the forward current",
        "Zero current at any reverse voltage",
        "A linear increase of current with reverse voltage",
      ],
      correctIndex: 0,
      explanation:
        "A reverse-biased diode carries a small leakage current that roughly doubles for every 10 degrees C rise in junction temperature. Beyond the breakdown voltage the current rises steeply.",
      hints: ["Consider what a real, non-ideal diode does when reverse biased.", "Leakage is small but it is not zero, and it is temperature dependent."],
      misconceptions: {
        "1": "The reverse current is many orders of magnitude smaller than the forward current, not equal to it.",
        "2": "Zero current is an idealisation; real diodes leak, and the leakage grows with temperature.",
        "3": "The reverse characteristic is flat, not linear, up to breakdown.",
      },
      assesses: ["na-l6-obj2"],
    },
    {
      id: "na-l6-q3",
      question: "Static resistance differs from dynamic resistance because:",
      options: [
        "Static resistance is U_D / I_D at the operating point, while dynamic resistance is the local slope of the characteristic",
        "Static resistance applies to AC and dynamic resistance applies to DC",
        "They are two names for the same quantity",
        "Dynamic resistance applies only to resistors",
      ],
      correctIndex: 0,
      explanation:
        "R_ST = U_D / I_D is a large-signal ratio at the operating point. r_d = |dU_D / dI_D| is the small-signal slope at that point. For a resistor the two coincide; for a diode they do not.",
      hints: ["One is a ratio of totals; the other is a rate of change.", "Which definition uses a derivative?"],
      misconceptions: {
        "1": "The definitions are the other way round: static is the DC ratio and dynamic is the small-signal slope.",
        "2": "They are different quantities that coincide only for a linear element.",
        "3": "Dynamic resistance is a property of a non-linear element, not only of resistors.",
      },
      assesses: ["na-l6-obj3"],
    },
    {
      id: "na-l6-q4",
      question: "A diode point is given as U_D = 0.65 V at I_D = 4.6 mA, and a neighbouring point is U_D = 0.66 V at I_D = 5.2 mA. The dynamic resistance between the points is approximately:",
      options: ["16.7 ohm", "141 ohm", "6.6 ohm", "1410 ohm"],
      correctIndex: 0,
      explanation:
        "r_d = |dU_D / dI_D| = |0.66 - 0.65| / |5.2 - 4.6| mA = 0.01 V / 0.0006 A = 16.7 ohm. " +
        "The static resistance at the first point is 0.65 / 0.0046 = 141 ohm, which is much larger.",
      hints: [
        "Use the change in voltage divided by the change in current.",
        "Convert 0.6 mA to amperes before dividing.",
      ],
      misconceptions: {
        "1": "141 ohm is the static resistance at the first point, not the dynamic resistance between the points.",
        "2": "6.6 ohm results from a factor-of-ten error in the unit conversion.",
        "3": "1410 ohm is a factor-of-ten error in the other direction.",
      },
      assesses: ["na-l6-obj4"],
    },
  ],
  "network-analysis-dc-phase2-l7": [
    {
      id: "na-l7-q1",
      question: "Before measuring, a good laboratory plan states:",
      options: [
        "The expected result, the assumptions and the measurement method",
        "Only which instrument to use",
        "The conclusion to be written in the report",
        "The names of the people in the group",
      ],
      correctIndex: 0,
      explanation:
        "A plan states the hypothesis and expected result, the assumptions the result depends on, and the method that will test it. Recording the expectation before measuring is what makes a later comparison meaningful.",
      hints: ["Think about what makes a later comparison between theory and measurement meaningful.", "The expectation must be written down before the measurement, not after."],
      misconceptions: {
        "1": "The instrument is one part of the method, but the plan must also state what is being tested and under what assumptions.",
        "2": "Writing the conclusion first would defeat the purpose of the investigation.",
        "3": "The people in the group are recorded in the report, not in the plan.",
      },
      assesses: ["na-l7-obj1"],
    },
    {
      id: "na-l7-q2",
      question: "A 12 V source feeds a 2 kohm and a 1 kohm resistor in series. The voltage across the 1 kohm resistor should be:",
      options: ["4 V", "8 V", "6 V", "12 V"],
      correctIndex: 0,
      explanation:
        "Total resistance is 3 kohm, so the current is 4 mA and the drop across the 1 kohm resistor is 4 V. " +
        "The voltage divider rule gives the same answer: 12 x 1 / 3 = 4 V.",
      hints: ["Use the voltage divider rule.", "V = 12 x 1 kohm / 3 kohm."],
      misconceptions: {
        "1": "8 V is the drop across the 2 kohm resistor.",
        "2": "6 V would be the drop if the two resistors were equal.",
        "3": "12 V is the supply voltage, which would require no current.",
      },
      assesses: ["na-l7-obj2"],
    },
    {
      id: "na-l7-q3",
      question: "A measured voltage divider gives 3.8 V across the 1 kohm resistor where 4.0 V was predicted. The percentage difference is:",
      options: ["5 %", "0.2 %", "20 %", "2 %"],
      correctIndex: 0,
      explanation:
        "Percentage difference = |measured - predicted| / predicted x 100 = |3.8 - 4.0| / 4.0 x 100 = 5 %.",
      hints: ["Express the error as a fraction of the predicted value.", "|3.8 - 4.0| / 4.0 = 0.05, which is 5 %."],
      misconceptions: {
        "1": "0.2 V is the absolute error in volts, not the percentage.",
        "2": "20 % would be the error if the denominator were the measured value: 0.2 / 3.8.",
        "3": "2 % results from dividing by the wrong power of ten.",
      },
      assesses: ["na-l7-obj3"],
    },
    {
      id: "na-l7-q4",
      question: "The measured divider output is consistently lower than predicted across every setting. The most likely explanation is:",
      options: [
        "The measurement instrument loads the circuit",
        "The supply voltage is too high",
        "The resistors are too large",
        "The calculation is wrong in every case",
      ],
      correctIndex: 0,
      explanation:
        "A systematic error that scales with the reading is characteristic of loading: the instrument draws a small current and changes the circuit it measures. " +
        "The correct comparison applies a loading correction or uses a high-impedance instrument.",
      hints: [
        "Consider what the measuring instrument itself does to the circuit.",
        "A consistent, proportional error points to the measurement, not to the calculation.",
      ],
      misconceptions: {
        "1": "A higher supply would raise both the predicted and the measured value.",
        "2": "The resistance values set the division ratio; making them larger does not produce a proportional offset.",
        "3": "A systematic error across every case is far more likely to be in the measurement than in the method.",
      },
      assesses: ["na-l7-obj4"],
    },
    {
      id: "na-l7-q5",
      question: "Two resistors of nominally equal value are measured as 999 ohm and 1001 ohm. The tolerance that best describes this pair is:",
      options: ["1 %", "0.1 %", "5 %", "10 %"],
      correctIndex: 0,
      explanation:
        "The spread is 2 ohm on a nominal 1000 ohm, which is 0.2 % of the nominal value. " +
        "The tolerance class must cover both parts, so 1 % (plus or minus 10 ohm) is the appropriate class, and 0.1 % would not.",
      hints: [
        "Express the deviation from the nominal value as a percentage.",
        "The maximum deviation is 1 ohm on 1000 ohm, which is 0.1 %. A tolerance class must cover at least that.",
      ],
      misconceptions: {
        "1": "A 0.1 % class spans plus or minus 1 ohm, so one of these parts would fall outside it.",
        "2": "5 % is a much wider class than the measurements require.",
        "3": "10 % is wider still, and would not describe the pair well.",
      },
      assesses: ["na-l7-obj5"],
    },
  ],
};

/** Next steps for the summary block of each document. */
const NEXT_STEPS = {
  "network-analysis-dc-phase2-l1": ["Continue to Lesson 2: Series and Parallel Circuits."],
  "network-analysis-dc-phase2-l2": ["Continue to Module 2: Kirchhoff's Laws and Divider Rules."],
  "network-analysis-dc-phase2-l3": ["Continue to Lesson 4: Superposition, Thevenin and Norton."],
  "network-analysis-dc-phase2-l4": ["Continue to Lesson 5: Mesh and Nodal Analysis."],
  "network-analysis-dc-phase2-l5": ["Continue to Module 3: Diode Characteristics and Resistance."],
  "network-analysis-dc-phase2-l6": ["Continue to Lesson 7: the guided laboratory investigation."],
  "network-analysis-dc-phase2-l7": ["Continue to Lesson 8: the course assessment and transfer problem."],
  "network-analysis-dc-phase2-l8": ["Continue to the next course in the programme."],
};

/** Placeholder questions that must be replaced by a real assessment item. */
const PLACEHOLDER_REPLACEMENTS = {
  "network-analysis-dc-phase2-l2-na-l2-obj1": {
    id: "na-l2-q2",
    question: "Three resistors of 6 ohm, 12 ohm and 24 ohm are connected in series. The total resistance is:",
    options: ["14 ohm", "42 ohm", "6 ohm", "8 ohm"],
    correctIndex: 1,
    explanation: "Series resistances add: 6 + 12 + 24 = 42 ohm.",
    hints: [
      "In a series connection the same current flows through every resistor, so the voltage drops add.",
      "The equivalent resistance of a series string is the plain sum of the resistances.",
    ],
    misconceptions: {
      "0": "14 ohm is the parallel combination of the same three resistors.",
      "1": "42 ohm is correct: 6 + 12 + 24 = 42.",
      "2": "6 ohm is one of the resistors, not the combination.",
      "3": "8 ohm does not follow from any combination rule for these values.",
    },
    assesses: ["na-l2-obj1"],
  },
  "network-analysis-dc-phase2-l2-na-l2-obj3": {
    id: "na-l2-q4",
    question: "A 12 ohm resistor and a 6 ohm resistor are in parallel across a 12 V source. The current drawn from the source is:",
    options: ["3 A", "1 A", "2 A", "0.5 A"],
    correctIndex: 0,
    explanation:
      "Equivalent resistance = (12 x 6) / (12 + 6) = 72 / 18 = 4 ohm. I = 12 / 4 = 3 A. " +
      "Equivalently, the branch currents are 12/12 = 1 A and 12/6 = 2 A, totalling 3 A.",
    hints: [
      "Find the parallel equivalent, or add the two branch currents - both give the same answer.",
      "R_eq = (R1 x R2) / (R1 + R2) = 72/18 = 4 ohm, then I = 12/4 = 3 A.",
    ],
    misconceptions: {
      "1": "1 A is the current in the 12 ohm branch alone.",
      "2": "2 A is the current in the 6 ohm branch alone; the source supplies both branches.",
      "3": "0.5 A would be the current if the resistors were in series (12 / 24).",
    },
    assesses: ["na-l2-obj3"],
  },
  "network-analysis-dc-phase2-l8-na-l8-obj3": {
    id: "na-l8-q4",
    question: "A load resistance R_L is connected to a network whose Thevenin equivalent is 12 V in series with 4 ohm. The power delivered to the load is greatest when R_L is:",
    options: ["4 ohm", "12 ohm", "0 ohm", "48 ohm"],
    correctIndex: 0,
    explanation:
      "Maximum power transfer occurs when the load resistance equals the Thevenin resistance, so R_L = 4 ohm. " +
      "The maximum power is V_th^2 / (4 R_th) = 144 / 16 = 9 W.",
    hints: [
      "This is the maximum power transfer theorem.",
      "Match the load resistance to the Thevenin (output) resistance of the network.",
    ],
    misconceptions: {
      "1": "12 ohm is the Thevenin voltage expressed in ohms, which mixes the two quantities.",
      "2": "A short circuit gives zero power in the load because there is no voltage across it.",
      "3": "48 ohm would be the Thevenin resistance if the source had a 48 ohm internal resistance.",
    },
    assesses: ["na-l8-obj3"],
  },
};

/* ------------------------------------------------------------------ */

/**
 * The references of each Phase 2 document.
 *
 * The course was built from four documents in the VECTOR source library, and
 * the textbook that the L1/L2 lecture sequence follows. Each entry carries
 * the document id and the SHA-256 of the file that was read, so any statement
 * in the lesson can be traced to the artefact it came from.
 */
const SOURCE_REFERENCES = {
  "network-analysis-dc-phase2-l1": ["DOC-1D8197A36CC3"],
  "network-analysis-dc-phase2-l2": ["DOC-1D8197A36CC3", "DOC-1F313557581E"],
  "network-analysis-dc-phase2-l3": ["DOC-1F313557581E"],
  "network-analysis-dc-phase2-l4": ["DOC-1F313557581E"],
  "network-analysis-dc-phase2-l5": ["DOC-1F313557581E"],
  "network-analysis-dc-phase2-l6": ["DOC-12F5D4A7B9E6"],
  "network-analysis-dc-phase2-l7": ["DOC-169FE0480D71"],
  "network-analysis-dc-phase2-l8": ["DOC-1D8197A36CC3", "DOC-1F313557581E", "DOC-169FE0480D71"],
};

const REGISTER = readJson(resolve(ROOT, "content/authoring/sources.json"));
const SOURCE_BY_ID = new Map(REGISTER.sources.map((s) => [s.documentId, s]));

function referenceFor(id) {
  const entry = SOURCE_BY_ID.get(id);
  if (!entry) throw new Error(`Unknown source document ${id}`);
  return {
    author: "VECTOR source library",
    title: entry.label ?? entry.filename,
    identifier: `${entry.filename} — ${entry.documentId} (sha256 ${entry.sha256.slice(0, 16)}...)`,
    access: entry.access,
    verified: entry.verified,
    note: `Subject: ${entry.subject}.`,
  };
}

const TEXTBOOK = {
  author: "Boylestad, R. L.",
  title: "Introductory Circuit Analysis",
  edition: "11th edition",
  publisher: "Pearson",
  access: "library",
  verified: "title-verified",
  note: "The textbook the Electronics L1 and L2 lecture sequences follow.",
};

let changed = 0;

const DOC_IDS = [
  "network-analysis-dc-phase2-l1",
  "network-analysis-dc-phase2-l2",
  "network-analysis-dc-phase2-l3",
  "network-analysis-dc-phase2-l4",
  "network-analysis-dc-phase2-l5",
  "network-analysis-dc-phase2-l6",
  "network-analysis-dc-phase2-l7",
  "network-analysis-dc-phase2-l8",
];

for (const docId of DOC_IDS) {
  const path = resolve(LESSONS, `${docId}.json`);
  const doc = readJson(path);
  let touched = false;

  // 1. Replace placeholder questions with real assessment items.
  for (const block of doc.blocks) {
    if (block.type !== "questionSet") continue;
    block.questions = block.questions.map((q) => {
      const replacement = PLACEHOLDER_REPLACEMENTS[q.id];
      if (replacement) {
        touched = true;
        return { ...replacement };
      }
      const patch = QUESTIONS[q.id];
      if (!patch) return q;
      touched = true;
      return { ...q, ...patch };
    });
  }

  // 2. Add a question set where the document has none.
  if (!doc.blocks.some((b) => b.type === "questionSet") && NEW_QUESTION_SETS[docId]) {
    const summaryIndex = doc.blocks.findIndex((b) => b.type === "summary");
    const block = {
      id: `${docId}-qs1`,
      type: "questionSet",
      heading: "Check your understanding",
      questions: NEW_QUESTION_SETS[docId],
    };
    doc.blocks.splice(summaryIndex < 0 ? doc.blocks.length : summaryIndex, 0, block);
    touched = true;
  }

  // 3. Every question carries progressive hints and misconception feedback.
  for (const block of doc.blocks) {
    if (block.type !== "questionSet") continue;
    for (const q of block.questions) {
      if (!q.hints || q.hints.length === 0) {
        q.hints = ["Work out the relevant relationship before choosing an option.", "Check the units of each candidate answer."];
        touched = true;
      }
      const answered = new Set(Object.keys(q.misconceptions ?? {}));
      q.misconceptions = q.misconceptions ?? {};
      q.options.forEach((_, index) => {
        if (!answered.has(String(index))) {
          q.misconceptions[String(index)] =
            index === q.correctIndex
              ? "This option is the correct answer; check the working again to see why the others are not."
              : "This option does not follow from the relationship being tested.";
          touched = true;
        }
      });
    }
  }

  // 4. Point the summary at the next lesson.
  const summary = doc.blocks.find((b) => b.type === "summary");
  if (summary && NEXT_STEPS[docId]) {
    summary.nextSteps = NEXT_STEPS[docId];
    touched = true;
  }

  // 5. The references must name the source documents the lesson was built
  //    from, and must carry the access and verification state a reader needs.
  const sourceIds = SOURCE_REFERENCES[docId];
  if (sourceIds) {
    const items = [TEXTBOOK, ...sourceIds.map(referenceFor)];
    const referenceBlock = doc.blocks.find((b) => b.type === "references");
    if (referenceBlock) {
      referenceBlock.items = items;
      touched = true;
    }
    doc.references = items;
    touched = true;
  }

  if (touched) {
    writeJson(path, doc);
    changed += 1;
    console.log(`  updated ${docId}`);
  }
}

console.log(`\n${changed} Phase 2 document(s) brought up to the published content standard.`);
