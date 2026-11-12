import { describe, it, expect } from "vitest";
import { CourseSchema } from "../schemas/course";
import c2 from "../content/courses/dc-power-systems.json";
import c3 from "../content/courses/switching-protection.json";
import c4 from "../content/courses/measurement-instrumentation.json";

describe("new courses schema", () => {
  it("dc-power-systems valid", () => { expect(CourseSchema.safeParse(c2).success).toBe(true); });
  it("switching-protection valid", () => { expect(CourseSchema.safeParse(c3).success).toBe(true); });
  it("measurement-instrumentation valid", () => { expect(CourseSchema.safeParse(c4).success).toBe(true); });
});
