# 9. One Fully Developed Worked Engineering Problem

## Problem statement
A 12 V DC supply must drive a panel indicator LED rated 3.3 V at 20 mA. Design the series current-limiting resistor: value, power rating, tolerance and verification. State what would make the design wrong.

## 1. Understand the problem
- Load: LED, nominal forward voltage V_F = 3.3 V at I_F = 20 mA.
- Supply: V_S = 12 V (assume regulated; state this).
- Unknown: R, its power rating, tolerance, and verification method.
- Constraint: the LED current must be close to 20 mA; the resistor must not overheat; the design must tolerate supply and LED variation.

## 2. Known information
| Quantity | Value | Source |
|---|---|---|
| Supply voltage V_S | 12 V | Given |
| LED forward voltage V_F | 3.3 V | Datasheet (illustrative) |
| LED forward current I_F | 20 mA | Datasheet (illustrative) |
| Ambient temperature | 40 °C max (enclosed panel) | Assumed |
| Resistor derating | 50 % | Design rule |

## 3. Unknowns
R (Ω), P_R (W), rated power (W), tolerance (%), and the worst-case current range.

## 4. Model / diagram
Series circuit: supply → resistor → LED → return. Let R be the resistor, V_R the voltage across it.

```
V_S = V_R + V_F
I = I_F through both
V_R = V_S - V_F
R = V_R / I
P_R = V_R * I
```

## 5. Assumptions
- The supply is regulated at 12 V (±5 % worst case, stated).
- The LED is modelled by its nominal V_F at the operating current; V_F varies with current and temperature (real behaviour noted).
- The resistor is ohmic over the range.
- Ambient temperature ≤ 40 °C; resistor case temperature ≤ rating limit.

## 6. Governing principles
- KVL around the loop: V_S = V_R + V_F.
- Ohm's law for the resistor: V_R = I R.
- Power in the resistor: P = V_R I.

## 7. Derive / rearrange
V_R = 12 − 3.3 = 8.7 V.
R = 8.7 / 0.020 = 435 Ω.
P_R = 8.7 × 0.020 = 0.174 W.

## 8. Calculate with units
- R = 435 Ω.
- P_R = 0.174 W.

## 9. Dimensional check
- V_R / I = V / A = Ω. ✓
- V_R × I = V × A = W. ✓

## 10. Physical plausibility
- 435 Ω is a sensible value for dropping ~9 V at 20 mA.
- 0.174 W is small; a 0.25 W part would run near its limit in a 40 °C enclosure, so derate.
- Required rated power = 0.174 / 0.5 = 0.348 W → select a 0.5 W (or 0.6 W) part.
- Nearest standard value: 430 Ω or 470 Ω (E24). 430 Ω is closer to 435 Ω (−1.1 %); 470 Ω gives I = 8.7/470 = 18.5 mA (−7.5 %). Select 430 Ω for current accuracy, or 470 Ω if a slightly dimmer, cooler LED is acceptable. State the choice and its consequence.

## 11. Interpret the result
With R = 430 Ω: I = 8.7/430 = 20.2 mA (within LED tolerance). P_R = 8.7 × 0.0202 = 0.176 W, below the derated 0.25 W of a 0.5 W part. Tolerance: use ±1 % (or ±5 % for cost) and check worst case. With ±5 % on 430 Ω (408.5–451.5 Ω) and V_S ±5 % (11.4–12.6 V), worst-case current ≈ (12.6−3.3)/408.5 = 22.8 mA (still within a typical LED's 30 mA max) and best case ≈ (11.4−3.3)/451.5 = 17.9 mA. Both acceptable. If the LED V_F varies ±0.3 V, recompute; the resistor value is not critical here, which is itself a useful engineering conclusion.

## 12. Limitations and alternative approaches
- The LED V_F is not constant; it falls with temperature and rises with current. For precision, use the datasheet curve and iterate.
- If efficiency matters, a series resistor wastes ~0.18 W continuously; a constant-current driver is the alternative for battery-powered designs.
- If the supply is unregulated (e.g. rectified AC), the resistor must be rated for the peak voltage, not the average.
- Verification: build, measure the resistor voltage and the LED current with a multimeter, compare with prediction; check resistor temperature after 10 minutes at maximum ambient.

## Assessment hook
Ask the learner to repeat the design for V_S = 24 V and state which quantity changes most. (Answer: V_R doubles, so R and P_R both double; the LED current stays the same if R is rescaled.)
