import { salaryTransaction } from "@/data/app-demo";
import { demoDates, monthSpending, type DemoDate } from "@/data/demo-month";
import type { Story } from "@/data/scenarios";
import { shiftDay } from "@/lib/uae-dates";
import type { Notification, Wallet } from "./store";

export type CalendarHistory = {
  current: DemoDate;
  snapshots: Partial<Record<DemoDate, Wallet>>;
};

export function initialCalendar(): Record<Story, CalendarHistory> {
  return {
    arjun: { current: demoDates.preview, snapshots: {} },
    farah: { current: demoDates.preview, snapshots: {} },
  };
}

export function replayMonth(story: Story, wallet: Wallet, from: DemoDate, to: DemoDate): Wallet {
  let next = wallet;
  const spending = monthSpending(story);
  for (let day = shiftDay(from, 1); day <= to; day = shiftDay(day, 1)) {
    if (day === demoDates.payday && !next.salaryPosted) {
      const salary = salaryTransaction(story, day);
      const notice: Notification = {
        id: salary.id,
        title: "Salary landed",
        body: "Your December plan is ready.",
        path: "/app/payday/proposal",
        amount: salary.amount,
        time: [9, 41],
        read: false,
      };
      next = {
        ...next,
        cash: next.cash + salary.amount,
        salaryPosted: true,
        history: [salary, ...next.history],
        notifications: [notice, ...next.notifications],
      };
    }
    for (const transfer of next.transfers) {
      if (transfer.arrived || !transfer.arrivalDate || transfer.arrivalDate > day) continue;
      next = {
        ...next,
        transfers: next.transfers.map((item) =>
          item.id === transfer.id ? { ...item, arrived: true } : item,
        ),
        history: next.history.map((item) =>
          item.id === transfer.id ? { ...item, pending: false } : item,
        ),
        notifications: [
          {
            id: transfer.id,
            title: "Transfer arrived",
            body: `Paid out to ${transfer.recipient.name}.`,
            path: `/app/payments/tracking/${transfer.id}`,
            time: [14, 41],
            read: false,
          },
          ...next.notifications,
        ],
      };
    }
    for (const transaction of spending) {
      if (transaction.date !== day || next.cash + transaction.amount < 0) continue;
      next = {
        ...next,
        cash: next.cash + transaction.amount,
        history: [transaction, ...next.history],
      };
    }
  }
  return next;
}

// Account preferences carry across dates. Balances, activity and execution state come from the snapshot.
function withCurrentPreferences(snapshot: Wallet, active: Wallet): Wallet {
  return {
    ...snapshot,
    ...("uaePass" in active ? { uaePass: active.uaePass } : {}),
    bank: active.bank,
    connected: active.connected,
    card: active.card,
    watchlist: active.watchlist,
    recentSearches: active.recentSearches,
    limits: active.limits,
    halal: active.halal,
    ...("halalInvesting" in active ? { halalInvesting: active.halalInvesting } : {}),
    paused: active.paused,
    draft: snapshot.approved ? snapshot.draft : active.draft,
  };
}

export function rememberDemoDate(
  calendar: CalendarHistory,
  wallet: Wallet,
  ledgerChanged: boolean,
): CalendarHistory {
  if (!ledgerChanged) return calendar;
  const snapshots = { ...calendar.snapshots, [calendar.current]: wallet };
  for (const date of Object.keys(snapshots) as DemoDate[]) {
    if (date > calendar.current) delete snapshots[date];
  }
  return { ...calendar, snapshots };
}

export function materialiseDemoDate(
  story: Story,
  active: Wallet,
  target: DemoDate,
  calendar: CalendarHistory,
  seed: () => Wallet,
) {
  if (calendar.current === target) return { wallet: active, calendar };
  const snapshots = { ...calendar.snapshots, [calendar.current]: active };
  const prior = (Object.keys(snapshots) as DemoDate[])
    .filter((day) => day <= target)
    .sort()
    .at(-1);
  const source = prior ? snapshots[prior]! : seed();
  const wallet = replayMonth(
    story,
    withCurrentPreferences(source, active),
    prior ?? demoDates.preview,
    target,
  );
  return { wallet, calendar: { current: target, snapshots: { ...snapshots, [target]: wallet } } };
}
