import type { Story } from "./scenarios";
import type { Transaction } from "./app-demo";

export const demoDates = {
  preview: "2026-12-25",
  payday: "2026-12-28",
  schoolFees: "2027-01-04",
  midMonth: "2027-01-11",
  rent: "2027-01-15",
  recap: "2027-01-27",
} as const;

export type DemoDate = (typeof demoDates)[keyof typeof demoDates];
export const demoMoments = [
  { label: "Preview", day: demoDates.preview },
  { label: "Payday", day: demoDates.payday },
  { label: "School fees", day: demoDates.schoolFees },
  { label: "Mid-month", day: demoDates.midMonth },
  { label: "Rent cheque", day: demoDates.rent },
  { label: "Recap", day: demoDates.recap },
] as const;

export function presenterMoments(story: Story) {
  const otherPersonaDate = story === "arjun" ? demoDates.schoolFees : demoDates.rent;
  return demoMoments.filter(({ day }) => day !== otherPersonaDate);
}

type SpendFixture = readonly [merchant: string, category: string, day: string, fils: number];
const spending: Record<Story, readonly SpendFixture[]> = {
  arjun: [
    ["Carrefour", "Groceries", "2026-12-30", 50218],
    ["Careem", "Transport", "2027-01-04", 45800],
    ["Talabat", "Dining", "2027-01-09", 68200],
    ["Carrefour", "Groceries", "2027-01-14", 49226],
    ["Careem", "Transport", "2027-01-19", 38200],
    ["Spinneys", "Groceries", "2027-01-25", 49600],
  ],
  farah: [
    ["Carrefour", "Groceries", "2026-12-30", 54182],
    ["Talabat", "Dining", "2027-01-04", 28000],
    ["Careem", "Transport", "2027-01-09", 37000],
    ["Spinneys", "Groceries", "2027-01-14", 41800],
    ["Talabat", "Dining", "2027-01-24", 27450],
  ],
};

export function monthSpending(story: Story): Transaction[] {
  return spending[story].map(([title, category, date, amount], index) => ({
    id: `month-card-${story}-${index}`,
    title,
    category,
    date,
    amount: -amount,
    time: "2:41 PM",
    descriptor: `${title.toUpperCase()} DUBAI AE`,
    hue: 150,
    monogram: title.slice(0, 2).toUpperCase(),
    kind: "Card",
  }));
}
