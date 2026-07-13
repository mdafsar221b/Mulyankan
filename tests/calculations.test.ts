import { describe, expect, it } from "vitest";
import { calculateExpectedAmount, calculateOutstanding, calculatePotentialEarnings, calculateProgress } from "@/lib/calculations";

describe("calculation rules", () => {
  it("calculates expected amount by rate type", () => {
    expect(calculateExpectedAmount("Per copy", 500, 10)).toBe(500);
    expect(calculateExpectedAmount("Per question", 50, 10)).toBe(500);
    expect(calculateExpectedAmount("Fixed amount", 750, 10)).toBe(750);
    expect(calculateExpectedAmount("Custom", 0, 10, 900)).toBe(900);
  });

  it("never returns negative outstanding amount", () => {
    expect(calculateOutstanding(10000, 6000)).toBe(4000);
    expect(calculateOutstanding(10000, 12000)).toBe(0);
  });

  it("calculates potential earnings only from pending work", () => {
    expect(calculatePotentialEarnings([
      { status: "Assigned", expectedAmount: 500 },
      { status: "In Progress", expectedAmount: 700 },
      { status: "Completed", expectedAmount: 800 },
    ])).toBe(1200);
  });

  it("rounds copy progress", () => {
    expect(calculateProgress(5, 10)).toBe(50);
    expect(calculateProgress(2, 3)).toBe(67);
    expect(calculateProgress(0, 0)).toBe(0);
  });
});
