import type { PlanParts } from "@/data/app-demo";
import { fiveYearOutcomes } from "@/lib/managed";
import type { Managed, Wallet } from "./store";

export type SkippablePart = "grow" | "safety";
export type SkippedParts = Partial<Record<SkippablePart, number>>;
export const skippableParts = ["grow", "safety"] as const;
export const januaryStarts = "2027-01-01";

export function januaryDraft(wallet: Pick<Wallet, "draft" | "skippedParts">): PlanParts {
  return { ...wallet.draft, ...wallet.skippedParts };
}

export function skippedGrowOutcome(monthly: number, risk: Managed["risk"]) {
  return (
    fiveYearOutcomes(risk, monthly, 60)[0]!.outcome -
    fiveYearOutcomes(risk, monthly, 59)[0]!.outcome
  );
}
