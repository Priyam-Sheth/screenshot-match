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
    ["/app/arjun/trust", "/app/arjun/trust"],
    ["/app/arjun/questions", "/app/arjun/questions"],
    ["/app/arjun/starter", "/app/arjun/starter"],
    ["/app/farah/connect", "/app/farah/connect"],
    ["/app/farah/payday", "/app/farah/payday"],
    ["/app/farah/protect", "/app/farah/protect"],
    ["/app/arjun/proposal", "/app/$story/proposal"],
    ["/app/farah/proposal", "/app/$story/proposal"],
    ["/app/arjun/review", "/app/$story/review"],
    ["/app/farah/review", "/app/$story/review"],
    ["/app/arjun/shadow", "/app/$story/shadow"],
    ["/app/farah/shadow", "/app/$story/shadow"],
    ["/app/arjun/approve", "/app/$story/approve"],
    ["/app/farah/approve", "/app/$story/approve"],
    ["/app/home", "/app/home"],
    ["/app/activity", "/app/activity"],
    ["/app/settings", "/app/settings/"],
    ["/app/settings/limits", "/app/settings/limits"],
  ])("opens the correct leaf for %s", (path, routeId) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes(path).at(-1)?.routeId).toBe(routeId);
  });
});
