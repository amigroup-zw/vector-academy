# No-kit simulator

For learners with a phone and no equipment. Route: `#/simulator`.

## Why

Most learners will not own a practice rig. Without a no-kit lane, Jobs
1–9 ask for kit before the learner can try anything. Three lanes:

1. **No kit — simulator.** Virtual rig, offline, phone-first,
   landscape-first so instructions stay beside the rig while doing it.
   Finish means **ready for supervised practice**.
2. **Shared kit — sign-off.** One rig at a centre/school/solar shop;
   group practicals and assessor sign-off on real equipment.
3. **Own kit.** Same jobs, self-paced evidence.

Simulator progress (`vector-simulator-progress-v1`) is recorded apart
from job-pack progress. It never unlocks, completes or claims an
assessor rig pass. Completion is not hands-on competence, not an
installer qualification and not a licence. Roof work, grid connection
and house wiring stay outside the course.

## Free-connect lab

Route `#/simulator?bench=free-lab`. Full bench where the learner places
every wire terminal-to-terminal (tap-tap or drag, wire colours, remove
tool): P-01/P-02 panels, C-01 PWM/MPPT controller, B-01/B-02 batteries,
F1 fuse with rating choice, S1 switch, L1/L2 lamps, I-01 inverter on an
isolated load. A nodal solver (`src/simulator/lab.ts`) computes behaviour
from the learner's actual connections: charging, lamp brightness,
series/parallel sums, controller Voc limit, reversed polarity, fuse
blow, unfused short stop, inverter DC current. Meter probes are placed
on terminals; amps is measured in a wire (series). Guided presets
(Jobs 2/3/5/6/7) feed the lab and can be rewired freely; random seeded
faults (blown fuse, corroded terminal, shaded panel, open return,
reversed panel) are diagnosed by probing. Theory + safety gate before
the bench unlocks. Landscape is the primary lab orientation:
instructions beside the bench, meter rail pinned, whole bench visible.

## Benches

- **Job 1 · Multimeter and battery checks** — rested/loaded voltage,
  interpretation bands, isolated continuity and resistance.
- **Job 2 · Wire DC lighting** — fuse/switch/lamp/return wiring,
  prove-unpowered before energising, cable voltage drop.
- **Job 3 · Panel, controller and battery** — Voc matching call,
  safe connection order, PWM vs MPPT charging, weak-sun behaviour,
  state of charge over time.
- **Job 7 core · Fault-find** — six seeded faults (blown fuse,
  corroded terminal, flat battery, open return, reversed panel,
  shaded panel). Diagnosis requires discriminating readings, not
  guesses; two different faults complete the bench.

Every bench is theory-before-touch: decision questions plus a safety
gate unlock the rig. Unsafe actions stop the bench with a reason —
amps range across a battery, resistance on a live part, unfused or
oversized-fuse energising, panel-before-battery connection, reversed
battery at the controller.

## Model and practice values

Pure model in `src/simulator/rig.ts`, traced with Ohm's law and the
job-pack labels: P-01 Voc 24.0 V / Vmp 18.0 V / Imp 2.8 A / Isc 3.0 A;
L1/L2 6 W at 12 V; 1.5 mm² cable at 0.0121 Ω/m over an 8 m route;
3 A lamp-branch fuse. Battery rested-voltage bands, charge stages,
absorption/float voltages, MPPT loss and meter thresholds are labelled
practice assumptions in the UI. Nothing here is a manufacturer rating,
a Zimbabwe regulation, a price or solar-resource data. Packs remain
`needs-practitioner-review` prototypes; the simulator needs the same
teacher + lead-installer review lanes before pilot claims.

## Proof

- `tests/simulator.test.ts` — electrical traces, meter consequences,
  fault evidence, honest claim, separate progress, navigation/pilot
  scope, landscape CSS.
- Screenshots at landscape 844×390, portrait 390 and desktop 1366,
  read by the builder before reporting.
