import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it.each([
    ["/app", "/app/"],
    ["/app/home", "/app/home"],
    ["/app/onboarding", "/app/onboarding"],
    ["/app/profile/money-profile", "/app/profile/money-profile/"],
    ["/app/profile/money-profile/found", "/app/profile/money-profile/$profileStep"],
    ["/app/payday/review", "/app/payday/review"],
    ["/app/activity", "/app/activity"],
    ["/app/settings", "/app/settings/"],
    ["/app/settings/limits", "/app/settings/limits"],
  ])("opens the correct leaf for %s", (path, routeId) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes(path).at(-1)?.routeId).toBe(routeId);
  });

  const retired = [
    ["arjun", "trust"],
    ["arjun", "questions"],
    ["arjun", "starter"],
    ["farah", "connect"],
    ["farah", "payday"],
    ["farah", "protect"],
    ["invest", "risk"],
    ...["arjun", "farah"].flatMap((persona) =>
      ["proposal", "review", "shadow", "approve"].map((leaf) => [persona, leaf]),
    ),
  ];
  it.each(retired)("leaves the retired %s / %s route unmatched", (section, leaf) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    const path = ["", "app", section, leaf].join("/");
    expect(Object.values(router.routesById).some((route) => route.fullPath === path)).toBe(false);
  });
});
