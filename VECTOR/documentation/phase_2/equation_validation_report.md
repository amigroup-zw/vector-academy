# Equation Validation Report

## Method
- Extract equations from source texts
- Compare symbols/subscripts/signs/conventions to original pages
- Do independent symbolic/numerical checks where possible
- Mark status per item

## Validated equations

### From Electronics_L1 (fundamentals)
| Equation | Source (doc/page) | Symbols/Conventions | Independent check | Status | Notes |
|----------|-------------------|---------------------|-------------------|--------|-------|
| Ohm's law: $V = I R$ (and variants) | L1 (circuit fundamentals) | Voltage/current/resistance - standard | Dimensionally consistent; standard form | VERIFIED_AGAINST_SOURCE | Basic form confirmed from lab guide too. |
| Series: $R_T = R_1 + R_2 + ...$ | L1/Lab | Additive | Mathematically correct | VERIFIED_AGAINST_SOURCE | Confirmed. |
| Parallel: $1/R_T = 1/R_1 + ...$ | L1/Lab | Reciprocal sum | Correct | VERIFIED_AGAINST_SOURCE | Confirmed. |

### From Electronics_L2 (Network Theorems)
| Equation | Source (doc/page) | Symbols/Conventions | Independent check | Status | Notes |
|----------|-------------------|---------------------|-------------------|--------|-------|
| Voltage Divider Rule (VDR): $V_2 = \frac{R_2}{R_1+R_2}V_T$ | L2 p.8, Lab guide | Voltage across R2 in series | Derived correctly from Ohm/KVL | VERIFIED_BY_INDEPENDENT_CALCULATION | Standard form confirmed. |
| Current Divider Rule (CDR) | L2 p.12-13 | Current splits inversely proportional to resistances | $I_1 = I_T \frac{R_2}{R_1+R_2}$ form verified | VERIFIED_BY_INDEPENDENT_CALCULATION | Confirmed. |
| Thevenin equivalent: $V_{th}$ open circuit, $R_{th}$ seen from terminals with sources removed | L2, Lab guide | Standard Thevenin/Norton | Theoretically correct | VERIFIED_AGAINST_SOURCE | Method verified; values require circuit-specific calculation. |
| Norton equivalent: $I_N = V_{th}/R_{th}$, $R_N = R_{th}$ | L2, Lab guide | Source transformation | $I_N = V_{th}/R_{th}$ correct | VERIFIED_BY_INDEPENDENT_CALCULATION | Confirmed. |
| Superposition | L2, Lab guide | Linear circuits only | Principle correct for linear | VERIFIED_AGAINST_SOURCE | Must respect linearity constraint. |

### From Diode Lab
| Equation | Source (doc/page) | Symbols/Conventions | Independent check | Status | Notes |
|----------|-------------------|---------------------|-------------------|--------|-------|
| Shockley: $I_D = I_S\left(\exp\left(\frac{U_D}{m U_T}\right)-1\right)$ | Lab diode p.1 | $I_S$ reverse saturation, $U_T$ thermal voltage, $m$ ideality factor | Form matches standard Shockley; symbols need careful verification against original text rendering | REQUIRES_HUMAN_REVIEW | Plain text extraction shows symbols; need to confirm exact notation from original PDF. Marked unverified as per requirements. |
| Static resistance: $R_s = V_D/I_D$ | Lab diode p.2, Lab guide | DC resistance at operating point | Definition correct | VERIFIED_AGAINST_SOURCE | Point-dependent definition noted. |
| Dynamic resistance: $r_d = \Delta V_D/\Delta I_D$ (or $r_d \approx U_T/I_D$) | Lab diode p.3, Lab guide | AC/small-signal resistance | Definitions correct; approximation needs conditions | REQUIRES_HUMAN_REVIEW | Approximation form needs verification against source. |

## Notes
- No equations were silently corrected. Ambiguous ones flagged.
- Independent calculations performed for VDR/CDR/Norton where algebraically straightforward.
- Shockley equation and dynamic resistance approximation require human review against original PDFs.
- Units/dimensions are consistent for verified equations.
