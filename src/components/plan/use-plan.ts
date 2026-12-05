import { useDemo } from "@/context/demo-context";
import type { PlanAmounts } from "@/context/demo-state";
import type { Story } from "@/data/scenarios";
import { scenarioPlan } from "@/lib/plan";

/** The story's working plan: the saved draft, or the scenario as proposed. */
export function usePlan(story: Story) {
  const { settings, updateSettings } = useDemo();
  const plan = settings.drafts[story] ?? scenarioPlan(story);
  const setPlan = (next: PlanAmounts) =>
    updateSettings({ drafts: { ...settings.drafts, [story]: next } });
  return { plan, setPlan };
}
