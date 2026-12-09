type Point = readonly [x: number, y: number];
export type DisplayCorners = readonly [Point, Point, Point, Point];

const planDisplay = [
  [201, 202],
  [450, 203],
  [451, 743],
  [194, 741],
] as const satisfies DisplayCorners;
const growDisplay = [
  [196, 384],
  [333, 362],
  [430, 682],
  [288, 714],
] as const satisfies DisplayCorners;

export const photoDisplays = {
  "hero-person": planDisplay,
  "plan-hands": planDisplay,
  "grow-hands": growDisplay,
  "trust-person": growDisplay,
} as const satisfies Record<string, DisplayCorners>;

// Project a rectangular UI surface to the photograph's four measured corners.
export function displayMatrix([a, b, c, d]: DisplayCorners, width: number, height: number) {
  const horizontal = [b[0] - c[0], b[1] - c[1]] as const;
  const vertical = [d[0] - c[0], d[1] - c[1]] as const;
  const bend = [a[0] - b[0] + c[0] - d[0], a[1] - b[1] + c[1] - d[1]] as const;
  const determinant = horizontal[0] * vertical[1] - vertical[0] * horizontal[1];
  const g = (bend[0] * vertical[1] - vertical[0] * bend[1]) / determinant;
  const h = (horizontal[0] * bend[1] - bend[0] * horizontal[1]) / determinant;
  const values = [
    (b[0] - a[0] + g * b[0]) / width,
    (b[1] - a[1] + g * b[1]) / width,
    0,
    g / width,
    (d[0] - a[0] + h * d[0]) / height,
    (d[1] - a[1] + h * d[1]) / height,
    0,
    h / height,
    0,
    0,
    1,
    0,
    a[0],
    a[1],
    0,
    1,
  ];
  return `matrix3d(${values.join(",")})`;
}
