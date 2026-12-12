import type { Managed } from "@/state/store";

const riskNames = ["Cautious", "Balanced", "Growth", "Adventurous"] as const;

export function fiveYearOutcomes(risk: Managed["risk"], monthly = 100_000, contributions = 60) {
  const index = riskNames.indexOf(risk);
  const total = contributions * monthly;
  const factors = [0.96 - index * 0.045, 1.08 + index * 0.045, 1.16 + index * 0.1];
  return ["Bad year", "Typical year", "Good year"].map((label, idx) => {
    const outcome = Math.round(total * factors[idx]!);
    return { label, outcome, change: outcome - total };
  });
}
