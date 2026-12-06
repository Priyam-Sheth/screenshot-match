import { describe, expect, it } from "vitest";
import { chartRanges, livePrice, pointIndex, priceSeries, samplePrices } from "@/lib/chart-series";

const demo = {
  seed: "ISAC",
  date: "2026-12-24",
  finalValue: 9237,
  dayMovement: 174,
  usd: true,
};

describe("chart prices", () => {
  it("uses stable prices on five-minute market boundaries and ends at the current amount", () => {
    const points = priceSeries({ ...demo, range: "1D" });
    expect(points).toHaveLength(79);
    expect(points).toEqual(priceSeries({ ...demo, range: "1D" }));
    expect(points[1]!.time - points[0]!.time).toBe(300_000);
    expect(points.at(-1)?.value).toBe(9237);
    expect(points).not.toEqual(priceSeries({ ...demo, seed: "AAPL", range: "1D" }));
  });

  it("scrubs the actual seeded price and clamps touches outside the graph", () => {
    const points = priceSeries({ ...demo, range: "1D" });
    const middle = pointIndex(0.5, points.length);
    expect(middle).toBe(39);
    expect(points[middle]?.time).toBe(points[0]!.time + 39 * 300_000);
    expect(points[middle]?.value).not.toBe(points.at(-1)?.value);
    expect(pointIndex(-1, points.length)).toBe(0);
    expect(pointIndex(2, points.length)).toBe(78);
  });

  it("resamples every range to a compatible morph and keeps the original endpoints", () => {
    for (const range of chartRanges) {
      const points = priceSeries({ ...demo, range });
      const sampled = samplePrices(points);
      expect(sampled).toHaveLength(80);
      expect(sampled[0]).toEqual(points[0]);
      expect(sampled.at(-1)).toEqual(points.at(-1));
    }
  });

  it("adds a small later tick without changing the prior point", () => {
    const last = { time: 200, value: 100_000 };
    expect(livePrice(last, 1)).toEqual({ time: 60_200, value: 100_035 });
    expect(last).toEqual({ time: 200, value: 100_000 });
  });
});
