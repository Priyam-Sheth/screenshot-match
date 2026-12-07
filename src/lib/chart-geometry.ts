import { scaleLinear } from "d3-scale";
import { area, curveMonotoneX, line } from "d3-shape";
import { samplePrices, type PricePoint } from "./chart-series";

export function chartGeometry(
  points: readonly PricePoint[],
  width: number,
  height: number,
  reference?: number,
) {
  const sampled = samplePrices(points);
  const values = points.map((point) => point.value);
  if (reference !== undefined) values.push(reference);
  const low = Math.min(...values);
  const high = Math.max(...values);
  const margin = Math.max(1, (high - low) * 0.08);
  const x = scaleLinear()
    .domain([points[0]!.time, points.at(-1)!.time])
    .range([0, width]);
  const y = scaleLinear()
    .domain([low - margin, high + margin])
    .range([height, 0]);
  return {
    x,
    y,
    stroke:
      line<PricePoint>()
        .x((point) => x(point.time))
        .y((point) => y(point.value))
        .curve(curveMonotoneX)(sampled) ?? "",
    fill:
      area<PricePoint>()
        .x((point) => x(point.time))
        .y0(height)
        .y1((point) => y(point.value))
        .curve(curveMonotoneX)(sampled) ?? "",
  };
}
