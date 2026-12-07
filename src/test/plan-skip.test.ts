import { beforeEach, describe, expect, it } from "vitest";
import { demoDates } from "@/data/demo-month";
import { januaryDraft, skippedGrowOutcome } from "@/state/plan-skip";
import { planRemainder, useAppStore } from "@/state/store";

const app = () => useAppStore.getState();
const active = () => app().wallets[app().story];
beforeEach(() => app().reset());

describe("skipping a December plan part", () => {
  it.each(["arjun", "farah"] as const)(
    "returns to the original January allocations for %s",
    (story) => {
      app().setStory(story);
      const { cash, history, draft } = active();
      const spend = planRemainder(story, active());
      expect(app().skipPart("grow")).toBe(true);
      expect(app().skipPart("safety")).toBe(true);
      expect(active()).toMatchObject({ cash, history, draft: { ...draft, grow: 0, safety: 0 } });
      expect(planRemainder(story, active())).toBe(spend + draft.grow + draft.safety);
      expect(app().preapprovePlan()).toBe(true);
      app().setDemoDate(demoDates.midMonth);
      expect(active().approved).toBe(true);
      expect(active().draft).toEqual({ ...draft, grow: 0, safety: 0 });
      expect(januaryDraft(active())).toEqual(draft);
      expect(active().history.filter((tx) => tx.id === "plan-grow")).toHaveLength(0);
      expect(active().history.filter((tx) => tx.id === "plan-pot-safety")).toHaveLength(0);
    },
  );

  it("protects Bills and Family, supports undo, and locks an approved schedule", () => {
    expect(app().skipPart("bills")).toBe(false);
    expect(app().skipPart("family")).toBe(false);
    const original = active().draft;
    expect(app().skipPart("grow")).toBe(true);
    expect(app().skipPart("grow")).toBe(false);
    app().updatePart("grow", 10_000);
    expect(active().draft.grow).toBe(0);
    expect(app().restorePart("grow")).toBe(true);
    expect(active().draft).toEqual(original);
    expect(app().preapprovePlan()).toBe(true);
    expect(app().skipPart("grow")).toBe(false);
  });

  it("computes just one missed contribution in the existing five-year example", () => {
    expect(skippedGrowOutcome(20_000, "Cautious")).toBe(19_200);
    expect(skippedGrowOutcome(100_000, "Growth")).toBe(87_000);
    expect(skippedGrowOutcome(0, "Cautious")).toBe(0);
  });
});
