import { describe, expect, it } from "vitest";
import { amountDetents, nearestDetent } from "@/lib/detents";

describe("amount slider detents", () => {
  it("keeps the meaningful points and includes the actual cap once", () => {
    expect(amountDetents(1000)).toEqual([0, 100, 200, 500, 1000]);
    expect(amountDetents(1350)).toEqual([0, 100, 200, 500, 1000, 1350]);
  });

  it("finds the next nearest point within the slider range", () => {
    const detents = amountDetents(1000);
    expect(nearestDetent(160, detents)).toBe(200);
    expect(nearestDetent(810, detents)).toBe(1000);
    expect(nearestDetent(1200, detents)).toBe(1000);
  });
});
