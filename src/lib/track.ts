export const analyticsEvents = [
  "landing_cta_clicked",
  "story_selected",
  "trust_viewed",
  "starter_plan_viewed",
  "proposal_viewed",
  "why_opened",
  "pot_edited",
  "shadow_started",
  "approve_opened",
  "plan_approved",
  "plan_cancelled",
  "month_skipped",
  "limits_saved",
] as const;
export type AnalyticsEvent = (typeof analyticsEvents)[number];
export function track(
  event: AnalyticsEvent,
  props: Readonly<Record<string, string | number | boolean | null>> = {},
): void {
  console.info("[Prototype]", event, props);
}
