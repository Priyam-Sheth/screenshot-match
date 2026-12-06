import { afterEach, describe, expect, it, vi } from "vitest";
import { haptic } from "@/lib/haptics";

afterEach(() => vi.unstubAllGlobals());

describe("haptics", () => {
  it("does nothing safely on a desktop or when navigation APIs are absent", () => {
    const vibrate = vi.fn();
    vi.stubGlobal("navigator", { userAgent: "Chrome Windows", vibrate });
    haptic("tick");
    expect(vibrate).not.toHaveBeenCalled();
    vi.stubGlobal("navigator", undefined);
    expect(() => haptic("select")).not.toThrow();
  });

  it("uses a short Android vibration and tolerates a denied call", () => {
    const vibrate = vi.fn(() => {
      throw new Error("Permission denied");
    });
    vi.stubGlobal("navigator", { userAgent: "Chrome Android", vibrate });
    expect(() => haptic("confirm")).not.toThrow();
    expect(vibrate).toHaveBeenCalledWith(12);
  });
});
