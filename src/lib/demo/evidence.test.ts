import { describe, expect, it } from "vitest";
import { assessEvidence } from "./evidence";

describe("snapshot evidence decisions", () => {
  it.each([
    [null, "USD", "2025-12-31", "Value missing"],
    [Number.NaN, "USD", "2025-12-31", "Value missing"],
    [250, null, "2025-12-31", "Unit unverified"],
    [250, "USD", null, "Period unverified"],
  ])("withholds a fact when a required field is missing", (value, unit, period, label) => {
    expect(assessEvidence(value, unit, period)).toMatchObject({ display: false, label });
  });

  it("keeps a reported zero when its unit and period are supplied", () => {
    expect(assessEvidence(0, "USD", "2025-12-31")).toMatchObject({
      display: true,
      label: "Snapshot fact",
    });
  });
});
