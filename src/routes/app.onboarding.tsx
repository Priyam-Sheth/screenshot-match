import { createFileRoute, lazyRouteComponent } from "@tanstack/react-router";

export type OnboardingStep =
  | "welcome"
  | "request"
  | "declined"
  | "email"
  | "email-next"
  | "details"
  | "tax"
  | "funds"
  | "pep"
  | "ready";

const steps: readonly OnboardingStep[] = [
  "welcome",
  "request",
  "declined",
  "email",
  "email-next",
  "details",
  "tax",
  "funds",
  "pep",
  "ready",
];

export const Route = createFileRoute("/app/onboarding")({
  validateSearch: (
    search: Record<string, unknown>,
  ): {
    step?: OnboardingStep;
    mode?: "signin";
  } => ({
    ...(steps.includes(search["step"] as OnboardingStep)
      ? { step: search["step"] as OnboardingStep }
      : {}),
    ...(search["mode"] === "signin" ? { mode: "signin" } : {}),
  }),
  component: lazyRouteComponent(
    () => import("@/components/fintech/uae-pass-onboarding"),
    "UaePassOnboarding",
  ),
});
