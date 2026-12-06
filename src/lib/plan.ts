import {
  movePermission,
  scenarios,
  type Limits,
  type Fils,
  type PotId,
  type Story,
} from "@/data/scenarios";
import type { PlanAmounts, ProtectedItem } from "@/context/demo-state";
import { formatMoney } from "@/lib/money";

export const potOrder: readonly PotId[] = ["bills", "home", "safety", "grow"];

export function scenarioPlan(story: Story): PlanAmounts {
  const s = scenarios[story];
  return { pots: { ...s.pots }, leftToSpend: s.leftToSpend };
}

export function withStarterGrow(plan: PlanAmounts, grow: Fils): PlanAmounts {
  return {
    pots: { ...plan.pots, grow },
    leftToSpend: plan.leftToSpend + plan.pots.grow - grow,
  };
}

export function planTotal(plan: PlanAmounts): Fils {
  return potOrder.reduce((sum, pot) => sum + plan.pots[pot], plan.leftToSpend);
}

/** Positive: money still to place. Negative: plan exceeds the salary. */
export function planGap(story: Story, plan: PlanAmounts): Fils {
  return scenarios[story].salary - planTotal(plan);
}

export function balanceMessage(story: Story, plan: PlanAmounts): string | null {
  const gap = planGap(story, plan);
  if (gap === 0) return null;
  const amount = formatMoney(Math.abs(gap)).visible;
  return gap > 0 ? `Add ${amount} to match your salary.` : `Remove ${amount} to match your salary.`;
}

const norm = (name: string) => name.trim().toLowerCase().replace(/\s+/g, " ");

/** Names already used by another protected item, so nothing is counted twice. */
export function duplicateProtectedIds(items: readonly ProtectedItem[]): Set<string> {
  const seen = new Map<string, string>();
  const dupes = new Set<string>();
  for (const item of items) {
    const key = norm(item.name);
    const first = seen.get(key);
    if (first) dupes.add(item.id);
    else seen.set(key, item.id);
  }
  return dupes;
}

export function isProtectedNameTaken(items: readonly ProtectedItem[], name: string): boolean {
  return items.some((i) => norm(i.name) === norm(name));
}

export function aboveAdviserLimit(plan: PlanAmounts, limits: Limits): boolean {
  return movePermission(plan.pots.grow, "grow", "you", limits) === "adviser";
}
