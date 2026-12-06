import { demoDates } from "@/data/demo-month";
import type { Story } from "@/data/scenarios";

export const paymentKinds = {
  rent: "Rent cheque",
  school: "School fees",
  eid: "Eid and family celebrations",
  flight: "Flight home",
  car: "Car registration",
  other: "Something else",
} as const;
export type PaymentKind = keyof typeof paymentKinds;
export type ClearedPayment = { day: string; amount: number; cheque?: string };
export type BigPayment = {
  id: string;
  kind: PaymentKind;
  name: string;
  amount: number;
  perYear: number;
  due: string;
  monthly: number;
  balance: number;
  payee: string;
  cheque: string;
  paused: boolean;
  cleared: ClearedPayment[];
};

const arjunRent: BigPayment = {
  id: "rent",
  kind: "rent",
  name: "Rent",
  balance: 900_000,
  amount: 1_350_000,
  monthly: 450_000,
  perYear: 4,
  due: demoDates.rent,
  payee: "Al Barsha Heights Real Estate LLC",
  cheque: "1024",
  paused: false,
  cleared: [{ day: "2026-10-15", amount: 1_350_000, cheque: "1023" }],
};
const farahRent: BigPayment = {
  ...arjunRent,
  balance: 0,
  amount: 6_000_000,
  monthly: 1_000_000,
  perYear: 2,
  due: "2027-06-01",
  payee: "Dubai rental account",
  cheque: "1202",
  cleared: [{ day: "2026-12-01", amount: 6_000_000, cheque: "1201" }],
};
const schoolFees: BigPayment = {
  id: "school-fees",
  kind: "school",
  name: "School fees",
  balance: 2_100_000,
  amount: 2_800_000,
  monthly: 700_000,
  perYear: 3,
  due: demoDates.schoolFees,
  payee: "GEMS Wellington Academy",
  cheque: "",
  paused: false,
  cleared: [{ day: "2026-09-01", amount: 2_800_000 }],
};

export function seedBigPayments(story: Story): BigPayment[] {
  return (story === "arjun" ? [arjunRent] : [farahRent, schoolFees]).map((payment) => ({
    ...payment,
    cleared: payment.cleared.map((entry) => ({ ...entry })),
  }));
}

export function paydaysBefore(from: string, due: string) {
  if (from >= due) return 0;
  const date = new Date(`${from.slice(0, 7)}-28T08:00:00Z`);
  const monthDifference =
    (Number(due.slice(0, 4)) - Number(from.slice(0, 4))) * 12 +
    Number(due.slice(5, 7)) -
    Number(from.slice(5, 7));
  let count = 0;
  for (let month = 0; month <= monthDifference; month++) {
    const iso = date.toISOString().slice(0, 10);
    if (iso > from && iso <= due) count++;
    date.setUTCMonth(date.getUTCMonth() + 1);
  }
  return count;
}

export function requiredFunding(amount: number, saved: number, paydays: number) {
  return Math.ceil(Math.max(0, amount - saved) / Math.max(1, paydays));
}

export function paymentStatus(payment: BigPayment, day: string) {
  const remaining = Math.max(0, payment.amount - payment.balance);
  if (!remaining) return { state: "covered", remaining } as const;
  if (payment.paused) return { state: "paused", remaining } as const;
  const shortfall = Math.max(0, remaining - payment.monthly * paydaysBefore(day, payment.due));
  return shortfall
    ? ({ state: "short", remaining: shortfall } as const)
    : ({ state: "track", remaining } as const);
}

export function nextBigPaymentDate(day: string, perYear: number) {
  const date = new Date(`${day}T08:00:00Z`);
  const dayOfMonth = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + Math.max(1, Math.round(12 / perYear)));
  const end = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
  date.setUTCDate(Math.min(dayOfMonth, end));
  return date.toISOString().slice(0, 10);
}

export function allocateBigPayments(payments: readonly BigPayment[], amount: number) {
  let remaining = amount;
  const funding: Record<string, number> = {};
  const next = payments.map((payment) => {
    if (payment.paused) return payment;
    const share = Math.min(remaining, payment.monthly);
    remaining -= share;
    funding[payment.id] = share;
    return { ...payment, balance: payment.balance + share };
  });
  return { payments: next, remaining, funding };
}
