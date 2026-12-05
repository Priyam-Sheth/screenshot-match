import type { Fils, HalalChoice, PotId, Story } from "@/data/scenarios";
export type TextSize = 100 | 115 | 130;
export interface ApprovedPlan {
  story: Story;
  pots: Record<PotId, Fils>;
}
export interface DemoSettings {
  reduceMotion: boolean;
  reduceTransparency: boolean;
  textSize: TextSize;
  halal: HalalChoice;
  story: Story;
  approvedPlan: ApprovedPlan | null;
  skippedMonth: boolean;
}
export const demoSessionKey = "trade-republic-uae-demo";
export function freshDemoSettings(): DemoSettings {
  return {
    reduceMotion: false,
    reduceTransparency: false,
    textSize: 100,
    halal: "not sure",
    story: "arjun",
    approvedPlan: null,
    skippedMonth: false,
  };
}
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
function isStory(value: unknown): value is Story {
  return value === "arjun" || value === "farah";
}
function isApprovedPlan(value: unknown): value is ApprovedPlan {
  if (!isRecord(value) || !isStory(value["story"]) || !isRecord(value["pots"])) return false;
  const pots = value["pots"];
  return ["bills", "home", "safety", "grow"].every(
    (key) =>
      typeof pots[key] === "number" && Number.isSafeInteger(pots[key]) && Number(pots[key]) >= 0,
  );
}
export function restoreDemoSettings(raw: string | null): DemoSettings {
  if (!raw) return freshDemoSettings();
  try {
    const value: unknown = JSON.parse(raw);
    if (
      !isRecord(value) ||
      typeof value["reduceMotion"] !== "boolean" ||
      typeof value["reduceTransparency"] !== "boolean" ||
      ![100, 115, 130].includes(Number(value["textSize"])) ||
      !["yes", "no", "not sure"].includes(String(value["halal"])) ||
      !isStory(value["story"]) ||
      typeof value["skippedMonth"] !== "boolean" ||
      !(value["approvedPlan"] === null || isApprovedPlan(value["approvedPlan"]))
    )
      return freshDemoSettings();
    return {
      reduceMotion: value["reduceMotion"],
      reduceTransparency: value["reduceTransparency"],
      textSize: value["textSize"] as TextSize,
      halal: value["halal"] as HalalChoice,
      story: value["story"],
      approvedPlan: value["approvedPlan"],
      skippedMonth: value["skippedMonth"],
    };
  } catch {
    return freshDemoSettings();
  }
}
