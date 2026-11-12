import { describe, it, expect } from "vitest";
import { CourseSchema } from "../schemas/course";
import p from "../content/courses/solar-pv-pilot.json";
describe("pilot course", () => {
  it("valid", () => { expect(CourseSchema.safeParse(p).success).toBe(true); });
});
