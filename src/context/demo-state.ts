import {
  defaultLimits,
  scenarios,
  type Fils,
  type HalalChoice,
  type Limits,
  type PotId,
  type Story,
} from "@/data/scenarios";
import { restoreArjunAnswers, type ArjunAnswers } from "@/data/arjun-questions";
export function defaultProtectedItems(): ProtectedItem[] {
  return scenarios.farah.protected.map((item, index) => ({
    id: `seed-${index}`,
    name: item.name,
    amount: item.amount,
    ...(item.note ? { note: item.note } : {}),
    on: true,
  }));
}
export type TextSize = 100 | 115 | 130;
export interface PlanAmounts {
  pots: Record<PotId, Fils>;
  leftToSpend: Fils;
}
export interface ApprovedPlan extends PlanAmounts {
  story: Story;
}
export interface ProtectedItem {
  id: string;
  name: string;
  amount: Fils;
  note?: string;
  on: boolean;
}
export type Connection = "altareq" | "manual" | null;
export interface DemoSettings {
  reduceMotion: boolean;
  reduceTransparency: boolean;
  textSize: TextSize;
  halal: HalalChoice;
  story: Story;
  approvedPlan: ApprovedPlan | null;
  skippedMonth: boolean;
  drafts: Partial<Record<Story, PlanAmounts>>;
  protectedItems: ProtectedItem[];
  connection: Connection;
  arjunAnswers: ArjunAnswers;
  limits: Limits;
  copilotPaused: boolean;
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
    drafts: {},
    protectedItems: defaultProtectedItems(),
    connection: null,
    arjunAnswers: {},
    limits: { ...defaultLimits },
    copilotPaused: false,
  };
}
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
function isStory(value: unknown): value is Story {
  return value === "arjun" || value === "farah";
}
const isFils = (v: unknown): v is Fils =>
  typeof v === "number" && Number.isSafeInteger(v) && v >= 0;
function restoreLimits(value: unknown): Limits {
  if (!isRecord(value)) return { ...defaultLimits };
  return {
    aloneUpTo: isFils(value["aloneUpTo"]) ? value["aloneUpTo"] : defaultLimits.aloneUpTo,
    growAlwaysAsks:
      typeof value["growAlwaysAsks"] === "boolean"
        ? value["growAlwaysAsks"]
        : defaultLimits.growAlwaysAsks,
    adviserAbove: isFils(value["adviserAbove"])
      ? value["adviserAbove"]
      : defaultLimits.adviserAbove,
  };
}
function isPlanAmounts(value: unknown): value is PlanAmounts {
  if (!isRecord(value) || !isRecord(value["pots"]) || !isFils(value["leftToSpend"])) return false;
  const pots = value["pots"];
  return ["bills", "home", "safety", "grow"].every((key) => isFils(pots[key]));
}
function isApprovedPlan(value: unknown): value is ApprovedPlan {
  return isRecord(value) && isStory(value["story"]) && isPlanAmounts(value);
}
function restoreDrafts(value: unknown): Partial<Record<Story, PlanAmounts>> {
  if (!isRecord(value)) return {};
  const out: Partial<Record<Story, PlanAmounts>> = {};
  for (const story of ["arjun", "farah"] as const) {
    const d = value[story];
    if (isPlanAmounts(d)) out[story] = { pots: { ...d.pots }, leftToSpend: d.leftToSpend };
  }
  return out;
}
function restoreProtected(value: unknown): ProtectedItem[] {
  if (!Array.isArray(value)) return defaultProtectedItems();
  const ok = value.every(
    (i) =>
      isRecord(i) &&
      typeof i["id"] === "string" &&
      typeof i["name"] === "string" &&
      isFils(i["amount"]) &&
      typeof i["on"] === "boolean",
  );
  return ok ? (value as ProtectedItem[]) : defaultProtectedItems();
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
      drafts: restoreDrafts(value["drafts"]),
      protectedItems: restoreProtected(value["protectedItems"]),
      connection:
        value["connection"] === "altareq" || value["connection"] === "manual"
          ? value["connection"]
          : null,
      arjunAnswers: restoreArjunAnswers(value["arjunAnswers"]),
      limits: restoreLimits(value["limits"]),
      copilotPaused: value["copilotPaused"] === true,
    };
  } catch {
    return freshDemoSettings();
  }
}
