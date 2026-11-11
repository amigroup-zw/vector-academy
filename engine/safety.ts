export type SafetyStateName =
  | "energised"
  | "isolated"
  | "isolation_verified";

export interface SafetyEvent {
  type: "supply_identified" | "supply_isolated" | "isolation_verified" | "unsafe_measurement" | "voltage_absence_checked";
  timestamp: string;
  details: Record<string, unknown>;
}

export class SafetyController {
  state: SafetyStateName = "energised";
  supplyIdentified = false;
  isolated = false;
  verified = false;
  events: SafetyEvent[] = [];

  private now(): string { return new Date().toISOString(); }

  identifySupply(details: Record<string, unknown> = {}): void {
    this.supplyIdentified = true;
    this.events.push({ type: "supply_identified", timestamp: this.now(), details });
  }

  isolateSupply(details: Record<string, unknown> = {}): void {
    this.isolated = true;
    this.state = "isolated";
    this.verified = false;
    this.events.push({ type: "supply_isolated", timestamp: this.now(), details });
  }

  // check absence of voltage at provided measured values (volts)
  verifyIsolation(measuredVoltages: number[], threshold = 1): boolean {
    const allLow = measuredVoltages.every((v) => Math.abs(v) <= threshold);
    if (allLow && this.isolated) {
      this.verified = true;
      this.state = "isolation_verified";
      this.events.push({ type: "isolation_verified", timestamp: this.now(), details: { measuredVoltages, threshold, result: "pass" } });
      return true;
    }
    this.events.push({ type: "isolation_verified", timestamp: this.now(), details: { measuredVoltages, threshold, result: "fail" } });
    return false;
  }

  canMeasureResistance(): boolean {
    return this.isolated && this.verified;
  }

  canMeasureContinuity(): boolean {
    return this.isolated && this.verified;
  }

  recordUnsafeMeasurement(details: Record<string, unknown>): void {
    this.events.push({ type: "unsafe_measurement", timestamp: this.now(), details });
  }

  reset(): void {
    this.state = "energised";
    this.supplyIdentified = false;
    this.isolated = false;
    this.verified = false;
    this.events = [];
  }
}