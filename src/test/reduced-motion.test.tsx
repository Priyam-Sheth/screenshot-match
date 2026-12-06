import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { PaydaySplit } from "@/components/foundation/payday-split";
import { DemoProvider } from "@/context/demo-context";

it("shows the final salary split immediately when the system requests reduced motion", () => {
  const defaultMatchMedia = window.matchMedia;
  vi.spyOn(window, "matchMedia").mockImplementation((query) => ({
    ...defaultMatchMedia(query),
    matches: query === "(prefers-reduced-motion)",
  }));
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  try {
    const { container } = render(
      <DemoProvider>
        <PaydaySplit story="arjun" />
      </DemoProvider>,
    );
    expect(container.querySelector(".tr-split-salary")).toHaveTextContent("AED 12,000");
    expect(container.querySelector(".tr-split-left")).toHaveStyle({ opacity: "1" });
    expect(screen.getByRole("button", { name: "Replay" })).toBeDisabled();
  } finally {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  }
});
