import { describe, it, expect } from "vitest";
import { SafetyController } from "../engine/safety";

const STATES = ["energised", "isolated", "isolation_verified"] as const;

function fresh(): SafetyController {
  return new SafetyController();
}

function toState(s: SafetyController, target: typeof STATES[number]): void {
  s.reset();
  if (target === "energised") return;
  s.identifySupply();
  s.isolateSupply();
  if (target === "isolation_verified") s.verifyIsolation([0, 0]);
}

describe("safety exhaustive state machine", () => {
  for (const state of STATES) {
    describe(`state: ${state}`, () => {
      it("identifySupply sets supplyIdentified and does not throw", () => {
        const s = fresh(); toState(s, state);
        s.identifySupply({ x: 1 });
        expect(s.supplyIdentified).toBe(true);
        expect(["energised", "isolated", "isolation_verified"]).toContain(s.state);
      });

      it("isolateSupply moves to isolated and clears verified", () => {
        const s = fresh(); toState(s, state);
        s.isolateSupply({ x: 1 });
        expect(s.isolated).toBe(true);
        expect(s.verified).toBe(false);
        expect(s.state).toBe("isolated");
      });

      it("verifyIsolation with low voltages passes only when isolated", () => {
        const s = fresh(); toState(s, state);
        const wasIsolated = s.isolated;
        const ok = s.verifyIsolation([0, 0.1]);
        if (wasIsolated) {
          expect(ok).toBe(true);
          expect(s.verified).toBe(true);
          expect(s.state).toBe("isolation_verified");
        } else {
          expect(ok).toBe(false);
          expect(s.verified).toBe(false);
        }
      });

      it("verifyIsolation with high voltages fails", () => {
        const s = fresh();
        s.reset();
        s.identifySupply();
        s.isolateSupply();
        const ok = s.verifyIsolation([5, 12]);
        expect(ok).toBe(false);
        expect(s.verified).toBe(false);
        expect(s.state).toBe("isolated");
      });

      it("canMeasureResistance/canMeasureContinuity follow isolated&&verified", () => {
        const s = fresh(); toState(s, state);
        const expected = s.isolated && s.verified;
        expect(s.canMeasureResistance()).toBe(expected);
        expect(s.canMeasureContinuity()).toBe(expected);
      });

      it("recordUnsafeMeasurement appends event without state change", () => {
        const s = fresh(); toState(s, state);
        const before = s.state;
        const beforeCount = s.events.length;
        s.recordUnsafeMeasurement({ mode: "resistance" });
        expect(s.state).toBe(before);
        expect(s.events.length).toBe(beforeCount + 1);
        expect(s.events[s.events.length - 1].type).toBe("unsafe_measurement");
      });

      it("reset returns to energised clean state", () => {
        const s = fresh(); toState(s, state);
        s.reset();
        expect(s.state).toBe("energised");
        expect(s.supplyIdentified).toBe(false);
        expect(s.isolated).toBe(false);
        expect(s.verified).toBe(false);
        expect(s.events).toEqual([]);
      });
    });
  }

  describe("illegal / disallowed measurement handling", () => {
    it("energised: resistance and continuity disallowed", () => {
      const s = new SafetyController();
      expect(s.state).toBe("energised");
      expect(s.canMeasureResistance()).toBe(false);
      expect(s.canMeasureContinuity()).toBe(false);
    });
    it("isolated but not verified: resistance and continuity disallowed", () => {
      const s = new SafetyController();
      s.identifySupply();
      s.isolateSupply();
      expect(s.state).toBe("isolated");
      expect(s.verified).toBe(false);
      expect(s.canMeasureResistance()).toBe(false);
      expect(s.canMeasureContinuity()).toBe(false);
    });
    it("verifyIsolation called while energised (not isolated) is rejected", () => {
      const s = new SafetyController();
      // not isolated
      const ok = s.verifyIsolation([0, 0]);
      expect(ok).toBe(false);
      expect(s.state).toBe("energised");
      expect(s.verified).toBe(false);
    });
    it("verifyIsolation called while isolated with mixed high voltage fails", () => {
      const s = new SafetyController();
      s.identifySupply();
      s.isolateSupply();
      const ok = s.verifyIsolation([0, 5]);
      expect(ok).toBe(false);
      expect(s.state).toBe("isolated");
    });
    it("full permission only after verified isolation", () => {
      const s = new SafetyController();
      s.identifySupply();
      s.isolateSupply();
      s.verifyIsolation([0, 0.2]);
      expect(s.state).toBe("isolation_verified");
      expect(s.canMeasureResistance()).toBe(true);
      expect(s.canMeasureContinuity()).toBe(true);
    });
    it("re-isolation after verified drops permission", () => {
      const s = new SafetyController();
      s.identifySupply();
      s.isolateSupply();
      s.verifyIsolation([0, 0]);
      expect(s.canMeasureResistance()).toBe(true);
      s.isolateSupply();
      expect(s.state).toBe("isolated");
      expect(s.verified).toBe(false);
      expect(s.canMeasureResistance()).toBe(false);
    });
  });
});
