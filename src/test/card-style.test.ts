import { beforeEach, describe, expect, it } from "vitest";
import { defaultCardStyle } from "@/data/card-style";
import { demoDates } from "@/data/demo-month";
import { appSessionKey, useAppStore } from "@/state/store";

const app = () => useAppStore.getState();
beforeEach(() => app().reset());

describe("card styles", () => {
  it("uses the supplied defaults per persona and persists a chosen finish through a reload", async () => {
    expect(defaultCardStyle("arjun")).toBe("Black");
    expect(defaultCardStyle("farah")).toBe("Desert Gold");
    app().setStory("farah");
    const card = app().wallets.farah.card;
    app().updateWallet({ card: { ...card, style: "Pearl" } });
    const saved = sessionStorage.getItem(appSessionKey)!;
    app().reset();
    sessionStorage.setItem(appSessionKey, saved);
    await useAppStore.persist.rehydrate();
    expect(app().wallets.farah.card).toEqual({ ...card, style: "Pearl" });
    expect(app().wallets.arjun.card.style).toBeUndefined();
    app().setDemoDate(demoDates.midMonth);
    expect(app().wallets.farah.card.style).toBe("Pearl");
  });
});
