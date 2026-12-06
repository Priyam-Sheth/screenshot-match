export const chartRanges = ["1D", "1W", "1M", "1Y", "Max"] as const;
export type ChartRange = (typeof chartRanges)[number];
export type PricePoint = Readonly<{ time: number; value: number }>;

const day = 86_400_000;
const minute = 60_000;
const periods = { "1W": [7, 1], "1M": [30, 1], "1Y": [365, 1], Max: [1092, 7] } as const;

function randomStream(seed: string) {
  let state = 2166136261;
  for (const char of seed) state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  return () => {
    state = Math.imul(1664525, state) + 1013904223;
    return (state >>> 0) / 4294967296;
  };
}

export function priceSeries({
  seed,
  date,
  range,
  finalValue,
  dayMovement,
  volatility = 0.22,
  usd = false,
}: {
  seed: string;
  date: string;
  range: ChartRange;
  finalValue: number;
  dayMovement: number;
  volatility?: number;
  usd?: boolean;
}): PricePoint[] {
  const dateStart = Date.parse(`${date}T00:00:00Z`);
  const random = randomStream(`${seed}/${date}/${range}`);
  const intraday = range === "1D";
  const [length, stride] = intraday ? [usd ? 78 : 60, 5] : periods[range];
  const interval = stride * (intraday ? minute : day);
  const start = intraday ? dateStart + (usd ? 870 : 360) * minute : dateStart - length * day;
  const count = Math.floor((length * (intraday ? stride : 1)) / stride);
  const logWalk = [0];
  const step = volatility * Math.sqrt(intraday ? 1 / (252 * count) : stride / 365);
  for (let index = 1; index <= count; index++) {
    const normal =
      Math.sqrt(-2 * Math.log(Math.max(Number.EPSILON, random()))) *
      Math.cos(2 * Math.PI * random());
    logWalk.push(logWalk[index - 1]! + step * normal);
  }
  const initial = Math.max(
    1,
    intraday
      ? finalValue - dayMovement + dayMovement * 0.06
      : finalValue * Math.exp(-0.09 * (length / 365)),
  );
  const finalLog = Math.log(Math.max(1, finalValue) / initial);
  return logWalk.map((walk, index) => {
    const progress = index / count;
    const bridge = walk + progress * (finalLog - logWalk[count]!);
    return {
      time: start + index * interval,
      value: !finalValue
        ? 0
        : index === count
          ? finalValue
          : Math.round(initial * Math.exp(bridge)),
    };
  });
}

export function pointIndex(fraction: number, count: number) {
  return Math.round(Math.max(0, Math.min(1, fraction)) * Math.max(0, count - 1));
}

export function samplePrices(points: readonly PricePoint[], count = 80): PricePoint[] {
  return Array.from({ length: count }, (_, index) => {
    const cursor = (index * (points.length - 1)) / (count - 1);
    const before = points[Math.floor(cursor)]!;
    const after = points[Math.ceil(cursor)]!;
    const share = cursor % 1;
    return {
      time: before.time + (after.time - before.time) * share,
      value: before.value + (after.value - before.value) * share,
    };
  });
}

export function livePrice(point: PricePoint, random = Math.random()): PricePoint {
  const drift = Math.round(point.value * ((random - 0.5) * 0.0007));
  return { time: point.time + minute, value: Math.max(0, point.value + drift) };
}
