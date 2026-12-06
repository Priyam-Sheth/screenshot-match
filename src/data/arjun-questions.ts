export const goals = [
  "A safety net",
  "A goal in 1 to 3 years",
  "Long term, 5 years or more",
] as const;
export const horizons = ["Within a year", "In 1 to 5 years", "Not for 5 years or more"] as const;

export interface ArjunAnswers {
  goal?: (typeof goals)[number];
  horizon?: (typeof horizons)[number];
}

export function restoreArjunAnswers(value: unknown): ArjunAnswers {
  if (!value || typeof value !== "object") return {};
  const saved = value as Record<string, unknown>;
  const goal = goals.find((option) => option === saved["goal"]);
  const horizon = horizons.find((option) => option === saved["horizon"]);
  return { ...(goal && { goal }), ...(horizon && { horizon }) };
}
