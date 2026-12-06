export type Story = "arjun" | "farah";
export type HalalChoice = "yes" | "no" | "not sure";
export type Fils = number;
export type PotId = "bills" | "home" | "safety" | "grow";
export interface LineItem {
  readonly name: string;
  readonly amount: Fils;
  readonly note?: string;
}
export interface Scenario {
  readonly id: Story;
  readonly name: string;
  readonly salary: Fils;
  readonly payday: string;
  readonly bank?: string;
  readonly pots: Readonly<Record<PotId, Fils>>;
  readonly bills: readonly LineItem[];
  readonly home: readonly LineItem[];
  readonly protected: readonly LineItem[];
  readonly safetyBalance: Fils;
  readonly safetyTarget: Fils;
  readonly safetyMonths: number;
  readonly leftToSpend: Fils;
  readonly growRange?: { readonly min: Fils; readonly max: Fils; readonly step: Fils };
}
export const arjunStarterRange = { min: 10_000, max: 50_000, step: 5_000 } as const;
export const scenarios: Readonly<Record<Story, Scenario>> = {
  arjun: {
    id: "arjun",
    name: "Arjun",
    salary: 1_200_000,
    payday: "28 Dec 2026",
    bank: "Your salary account",
    pots: { bills: 580_000, home: 150_000, safety: 120_000, grow: 20_000 },
    bills: [
      { name: "Rent", amount: 450_000 },
      { name: "Utilities and phone", amount: 65_000 },
      { name: "Transport", amount: 65_000 },
    ],
    home: [{ name: "Family transfer", amount: 150_000 }],
    protected: [],
    safetyBalance: 400_000,
    safetyTarget: 1_740_000,
    safetyMonths: 3,
    leftToSpend: 330_000,
    growRange: arjunStarterRange,
  },
  farah: {
    id: "farah",
    name: "Farah",
    salary: 2_800_000,
    payday: "28 Dec 2026",
    pots: { bills: 1_900_000, home: 450_000, safety: 150_000, grow: 100_000 },
    bills: [
      { name: "Rent", amount: 950_000 },
      { name: "School fees", amount: 400_000, note: "monthly share" },
      { name: "Groceries", amount: 250_000 },
      { name: "Car and transport", amount: 180_000 },
      { name: "Utilities", amount: 120_000 },
    ],
    home: [
      { name: "Family transfer", amount: 200_000 },
      { name: "Trip home fund", amount: 250_000 },
    ],
    protected: [
      { name: "Rent", amount: 950_000 },
      { name: "School fees", amount: 400_000, note: "monthly share" },
      { name: "Trip home fund", amount: 250_000 },
      { name: "Family transfer", amount: 200_000 },
    ],
    safetyBalance: 2_200_000,
    safetyTarget: 5_700_000,
    safetyMonths: 3,
    leftToSpend: 200_000,
  },
};
export const potNames: Readonly<Record<PotId, string>> = {
  bills: "Bills",
  home: "Home",
  safety: "Safety",
  grow: "Grow",
};
export const outcomeAssumptions = { months: 12, bad: 0.95, typical: 1.04, good: 1.08 } as const;
export const exampleFeeRates = { plan: 0, conversion: 0.0025, annualFund: 0.002 } as const;
export const funds = {
  standard: "Global equity fund",
  halal: "Sharia-screened global equity fund",
  example: true,
} as const;
export function fundFor(choice: HalalChoice): string {
  return choice === "no" ? funds.standard : funds.halal;
}
export const defaultLimits = {
  aloneUpTo: 50_000,
  growAlwaysAsks: true,
  adviserAbove: 1_000_000,
} as const;
export interface Limits {
  aloneUpTo: Fils;
  growAlwaysAsks: boolean;
  adviserAbove: Fils;
}
export interface ActivityEntry {
  readonly date: string;
  readonly actor: "Copilot" | "You" | "Adviser";
  readonly action: string;
  readonly amount?: Fils;
  readonly pot?: PotId;
  readonly reason: string;
}
export const activityLogSeed: readonly ActivityEntry[] = [
  {
    date: "28 Nov 2026",
    actor: "Copilot",
    action: "Moved",
    amount: 120_000,
    pot: "safety",
    reason: "Safety is below 3 months of essentials.",
  },
  {
    date: "28 Nov 2026",
    actor: "You",
    action: "Approved November plan",
    reason: "Approved with passcode.",
  },
  {
    date: "14 Nov 2026",
    actor: "Copilot",
    action: "Kept",
    amount: 20_000,
    pot: "grow",
    reason: "Your limit asks me before adding more to Grow.",
  },
];
export function assertFils(amount: Fils): void {
  if (!Number.isSafeInteger(amount) || amount < 0)
    throw new RangeError("Use a nonnegative whole number of fils.");
}
export function calculateOutcomes(monthlyGrow: Fils) {
  assertFils(monthlyGrow);
  const paidIn = monthlyGrow * outcomeAssumptions.months;
  const outcome = (ratio: number) => {
    const value = Math.round(paidIn * ratio);
    return { value, change: value - paidIn };
  };
  return {
    example: true,
    paidIn,
    bad: outcome(outcomeAssumptions.bad),
    typical: outcome(outcomeAssumptions.typical),
    good: outcome(outcomeAssumptions.good),
  };
}
export function calculateFees(monthlyGrow: Fils, convertedAmount: Fils = monthlyGrow) {
  assertFils(monthlyGrow);
  assertFils(convertedAmount);
  const conversion = Math.round(convertedAmount * exampleFeeRates.conversion);
  const fund = Math.round((monthlyGrow * exampleFeeRates.annualFund) / 12);
  return { example: true, plan: exampleFeeRates.plan, conversion, fund, total: conversion + fund };
}
export function movePermission(
  amount: Fils,
  destination: PotId,
  actor: "copilot" | "you" = "copilot",
  limits: Limits = defaultLimits,
): "alone" | "ask" | "adviser" {
  assertFils(amount);
  if ((actor === "copilot" || destination === "grow") && amount > limits.adviserAbove)
    return "adviser";
  if (actor === "you") return "alone";
  if ((destination === "grow" && limits.growAlwaysAsks) || amount > limits.aloneUpTo)
    return "ask";
  return "alone";
}
