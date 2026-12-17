import { describe, expect, it } from "vitest";
import { getDashboardSamples } from "../getDashboardSamples";
import { dashboardFixture } from "../mocks/dashboardFixture";

describe("getDashboardSamples", () => {
  it("returns the dashboard samples fixture", async () => {
    const result = await getDashboardSamples();
    expect(result).toEqual(dashboardFixture);
    expect(result.length).toBeGreaterThan(0);
  });
});
