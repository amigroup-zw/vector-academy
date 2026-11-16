import { describe, it, expect } from "vitest";
import { asciiToLatex, typeset, typesetInline, richText, inlineRichText, escapeText } from "../src/ui/math";

describe("asciiToLatex converter", () => {
  const cases: Array<[string, string]> = [
    ["V = W / Q", "V = \\frac{W}{Q}"],
    ["W = Q * V", "W = Q \\cdot V"],
    ["I = Q / t", "I = \\frac{Q}{t}"],
    ["V = I * R", "V = I \\cdot R"],
    ["P = V * I = I^2 * R = V^2 / R", "P = V \\cdot I = I^{2} \\cdot R = \\frac{V^{2}}{R}"],
    ["R = rho * L / A", "R = \\rho \\cdot \\frac{L}{A}"],
    ["R_total = R1 + R2 + ... + Rn", "R_{total} = R_{1} + R_{2} + \\dots + Rn"],
    ["1/R_T = 1/R_1 + 1/R_2", "\\frac{1}{R_{T}} = \\frac{1}{R_{1}} + \\frac{1}{R_{2}}"],
    ["V_T = E - I * r", "V_{T} = E - I \\cdot r"],
    ["P_max = E^2 / (4 * r)", "P_{max} = E^{2} / (4 \\cdot r)"],
    ["R(T) = R0 * (1 + alpha * (T - T0))", "R(T) = R_{0} \\cdot (1 + \\alpha \\cdot (T - T_{0}))"],
    ["V_read = V * (R2 || R_m) / (R1 + (R2 || R_m))", "V_{read} = V \\cdot (R_{2} \\parallel R_{m}) / (R_{1} + (R_{2} \\parallel R_{m}))"],
    ["Sum(I_in) = Sum(I_out)", "\\sum I_{in} = \\sum I_{out}"],
    ["I = Q / t (equivalently Q = I * t)", "I = \\frac{Q}{t} \\quad \\left(\\text{equivalently }Q = I \\cdot t\\right)"],
  ];

  for (const [input, expected] of cases) {
    it(`converts "${input}"`, () => {
      expect(asciiToLatex(input)).toBe(expected);
    });
  }
});

describe("typeset", () => {
  it("renders KaTeX HTML", () => {
    const html = typeset("V = \\frac{W}{Q}", { display: true });
    expect(html).toContain("katex");
    expect(html).toContain("frac");
  });

  it("renders inline math", () => {
    const html = typesetInline("I = \\frac{Q}{t}");
    expect(html).toContain("katex");
  });

  it("renders matrices and determinants", () => {
    const matrix = typeset("\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}", { display: true });
    expect(matrix).toContain("bmatrix");
    const determinant = typeset("\\begin{vmatrix} a & b \\\\ c & d \\end{vmatrix}", { display: true });
    expect(determinant).toContain("vmatrix");
  });

  it("renders aligned multi-line derivations", () => {
    const html = typeset("\\begin{aligned} V &= IR \\\\ P &= VI \\end{aligned}", { display: true });
    expect(html).toContain("aligned");
  });

  it("renders summation, integration and piecewise", () => {
    expect(typeset("\\sum_{i=1}^{n} i")).toContain("katex");
    expect(typeset("\\int_{0}^{T} G(t)\\,dt")).toContain("katex");
    expect(typeset("f(x)=\\begin{cases} x & x\\ge 0 \\\\ -x & x<0 \\end{cases}")).toContain("katex");
  });

  it("degrades gracefully on invalid input without throwing", () => {
    const html = typeset("\\badcommand{");
    expect(html.length).toBeGreaterThan(0);
  });

  it("never injects raw angle brackets from content", () => {
    const html = typeset("<script>alert(1)</script>");
    expect(html).not.toContain("<script>");
  });
});

describe("inline math in prose", () => {
  it("typesets explicit $...$ delimiters", () => {
    const html = inlineRichText("Use $V = \\frac{W}{Q}$ to find V.");
    expect(html).toContain("katex");
    expect(html).toContain("Use ");
  });

  it("auto-detects the common X = Y equation", () => {
    const html = richText("Apply V = I*R to the loop.");
    expect(html).toContain("katex");
  });

  it("escapes surrounding prose", () => {
    const html = richText("A < B is true when V = I*R holds.");
    expect(html).toContain("A &lt; B");
  });
});

describe("escapeText", () => {
  it("escapes HTML specials", () => {
    expect(escapeText('<a b="c">&')).toBe("&lt;a b=&quot;c&quot;&gt;&amp;");
  });
});
