import { beforeEach, describe, expect, it } from "vitest";
import { equalAaniShares, findAaniContact } from "@/data/aani";
import { aaniActivity } from "@/state/aani";
import { useAppStore } from "@/state/store";

const app = () => useAppStore.getState();
const current = () => app().wallets[app().story];
beforeEach(() => app().reset());

describe("Aani demo ledger", () => {
  it("finds domestic demo numbers and moves cash only for a valid send", () => {
    expect(findAaniContact("050 112 0417")?.id).toBe("ahmed");
    expect(findAaniContact("00971 50 112 0417")?.id).toBe("ahmed");
    expect(findAaniContact("+91 50 112 0417")).toBeUndefined();
    const opening = current();
    expect(app().sendAani({ contact: "ahmed", amount: opening.cash + 1 })).toBe(false);
    expect(app().sendAani({ contact: "ahmed", amount: 12505 })).toBe(true);
    expect(current().cash).toBe(opening.cash - 12505);
    expect(current().history[0]).toMatchObject({
      amount: -12505,
      category: "Aani instant payment",
    });
    expect(aaniActivity(current())[0]).toMatchObject({ status: "sent", contact: "ahmed" });
  });

  it("creates requests without crediting cash and apportions every fils for a split", () => {
    const opening = current();
    expect(app().requestAani([{ contact: "noor", amount: 5000 }])).toBe(true);
    expect(aaniActivity(current())[0]).toMatchObject({ direction: "request", status: "pending" });
    const dinner = opening.history.find(({ kind, amount }) => kind === "Card" && amount < 0)!;
    const shares = equalAaniShares(-dinner.amount, ["ahmed", "noor", "mariam"]);
    expect(equalAaniShares(1001, ["ahmed", "noor"])).toEqual([
      { contact: "ahmed", amount: 501 },
      { contact: "noor", amount: 500 },
    ]);
    expect(app().requestAani(shares.slice(0, 2), dinner.id)).toBe(false);
    expect(app().requestAani(shares, dinner.id)).toBe(true);
    expect(app().requestAani(shares, dinner.id)).toBe(false);
    expect(aaniActivity(current()).filter((item) => item.source === dinner.id)).toHaveLength(3);
    expect(current().cash).toBe(opening.cash);
    expect(current().history).toBe(opening.history);
  });

  it("debites an accepted incoming request once and leaves cash untouched on decline", () => {
    const opening = current().cash;
    expect(app().resolveAani("aani-cab-request", true)).toBe(true);
    expect(app().resolveAani("aani-cab-request", true)).toBe(false);
    expect(current().cash).toBe(opening - 3750);
    expect(current().history[0]).toMatchObject({ id: "aani-cab-request", amount: -3750 });
    app().reset();
    expect(app().resolveAani("aani-cab-request", false)).toBe(true);
    expect(current().cash).toBe(opening);
    expect(aaniActivity(current()).find((item) => item.id === "aani-cab-request")?.status).toBe(
      "declined",
    );
  });
});
