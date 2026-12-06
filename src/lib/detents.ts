const candidates = [0, 100, 200, 500, 1000, 2000, 5000, 10_000, 20_000, 50_000];

export function amountDetents(max: number) {
  return [...candidates.filter((candidate) => candidate < max), max];
}

export function nearestDetent(value: number, detents: readonly number[]) {
  return detents.reduce(
    (nearest, point) => (Math.abs(point - value) < Math.abs(nearest - value) ? point : nearest),
    detents[0] ?? 0,
  );
}
