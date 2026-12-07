import type { Managed } from "@/state/store";

export type RiskAnswers = {
  horizon: number;
  loss: number;
  budget: number;
  halal: boolean;
  experience: number;
};
export const riskNames = ["Cautious", "Balanced", "Growth", "Adventurous"] as const;
export const initialRisk: RiskAnswers = {
  horizon: 1,
  loss: 1,
  budget: 20000,
  halal: false,
  experience: 1,
};
export function riskIndex(answers: RiskAnswers) {
  if (answers.horizon === 0 || answers.loss === 0) return 0;
  const score =
    answers.horizon + answers.loss + answers.experience + (answers.budget >= 50000 ? 1 : 0);
  return score >= 7 ? 3 : score >= 5 ? 2 : 1;
}
export function managedMix(risk: Managed["risk"], halal: boolean) {
  const index = riskNames.indexOf(risk);
  const [equity, defensive, gold, crypto] = [
    [25, 65, 10, 0],
    [55, 35, 10, 0],
    [75, 15, 10, 0],
    [85, 5, 5, 5],
  ][index]!;
  return [
    {
      name: halal ? "Sharia-screened equities" : "Global equities",
      value: equity!,
      color: "#171717",
    },
    { name: halal ? "Sukuk" : "Bonds", value: defensive!, color: "#5b626a" },
    { name: "Gold", value: gold!, color: "#8a7047" },
    { name: "Crypto", value: crypto!, color: "#839082" },
  ].filter((item) => item.value > 0);
}
export function fiveYearOutcomes(risk: Managed["risk"], monthly = 100_000, contributions = 60) {
  const index = riskNames.indexOf(risk);
  const total = contributions * monthly;
  const factors = [0.96 - index * 0.045, 1.08 + index * 0.045, 1.16 + index * 0.1];
  return ["Bad year", "Typical year", "Good year"].map((label, idx) => {
    const outcome = Math.round(total * factors[idx]!);
    return { label, outcome, change: outcome - total };
  });
}
