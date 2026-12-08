import { demoDates } from "@/data/demo-month";
import type { Story } from "@/data/scenarios";
import { planRemainder, type Wallet } from "@/state/store";
import { spendingPace, spendToDate } from "./spend-pace";

export function homeContext(story: Story, wallet: Wallet, day: string, signed: boolean) {
  if (wallet.planHeld) return { state: "held" } as const;
  if (day === demoDates.recap) return { state: "recap" } as const;
  const paymentKind =
    story === "arjun" && day === demoDates.rent
      ? "rent"
      : story === "farah" && day === demoDates.schoolFees
        ? "school"
        : undefined;
  if (paymentKind) {
    const paid = wallet.bigPayments
      .filter(({ kind }) => kind === paymentKind)
      .flatMap(({ cleared }) => cleared)
      .find((payment) => payment.day === day);
    return { state: paymentKind, ...(paid ? { amount: paid.amount } : {}) } as const;
  }
  if (day === demoDates.midMonth) {
    const pace = wallet.approved
      ? spendingPace(spendToDate(wallet.history, day), planRemainder(story, wallet), day).status
      : undefined;
    return { state: "mid-month", pace } as const;
  }
  if (wallet.approved) return { state: "paid" } as const;
  if (wallet.salaryPosted) return { state: "review" } as const;
  if (signed && day < demoDates.payday) return { state: "signed" } as const;
  const days = Math.max(
    0,
    Math.round((Date.parse(demoDates.payday) - Date.parse(day)) / 86_400_000),
  );
  return { state: day < demoDates.preview ? "countdown" : "preview", days } as const;
}

export type HomeContext = ReturnType<typeof homeContext>;
