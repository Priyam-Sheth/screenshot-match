import { salaryTransaction } from "@/data/app-demo";
import { demoDates, monthSpending, type DemoDate } from "@/data/demo-month";
import type { Story } from "@/data/scenarios";
import { shiftDay } from "@/lib/uae-dates";
import { nextBigPaymentDate } from "@/lib/big-payments";
import { spendingPace, spendToDate } from "@/lib/spend-pace";
import { applyPaydayPlan, planRemainder, type Preapproval } from "./payday-plan";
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

function clearDuePayments(wallet: Wallet, day: string) {
  let next = wallet;
  for (const payment of wallet.bigPayments) {
    if (payment.due > day) continue;
    if (payment.paused || payment.balance < payment.amount) {
      if (payment.due === day) {
        next = {
          ...next,
          notifications: [
            {
              id: `due-${payment.id}-${day}`,
              title: "{payment} is due today",
              body: "Check the balance and funding in your pot.",
              data: { payment: payment.name },
              path: `/app/payday/big-payments/${payment.id}`,
              time: [10, 18],
              read: false,
            },
            ...next.notifications,
          ],
        };
      }
      continue;
    }
    const id = `cleared-${payment.id}-${day}`;
    const title =
      payment.kind === "rent"
        ? "Rent cheque cleared"
        : payment.kind === "school"
          ? "Term 2 school fees paid"
          : "Big payment cleared";
    const body = "Paid to {payee} from your {pot} pot.";
    const note: Notification = {
      id,
      title,
      body,
      data: { payee: payment.payee || payment.name, pot: payment.name },
      path: `/app/payday/big-payments/${payment.id}`,
      amount: payment.amount,
      time: [10, 18],
      read: false,
    };
    const cheque = /^\d+$/.test(payment.cheque)
      ? String(Number(payment.cheque) + 1)
      : payment.cheque;
    next = {
      ...next,
      bigPayments: next.bigPayments.map((item) =>
        item.id === payment.id
          ? {
              ...item,
              balance: payment.balance - payment.amount,
              cleared: [
                ...payment.cleared,
                {
                  day,
                  amount: payment.amount,
                  ...(payment.cheque ? { cheque: payment.cheque } : {}),
                },
              ],
              cheque,
              due: nextBigPaymentDate(payment.due, payment.perYear),
            }
          : item,
      ),
      history: [
        {
          id,
          date: day,
          time: "10:18 AM",
          title,
          category: payment.kind === "rent" ? "Housing" : "Education",
          monogram: payment.name.slice(0, 2).toUpperCase(),
          hue: 42,
          descriptor: payment.payee,
          amount: -payment.amount,
          kind: "Transfers",
          paymentPot: payment.id,
          paymentDue: payment.due,
        },
        ...next.history,
      ],
      notifications: [note, ...next.notifications],
    };
  }
  return next;
}

type ReplayOptions = { preapproval: Preapproval | undefined; lowerSalary: boolean };
export function replayMonth(
  story: Story,
  wallet: Wallet,
  from: DemoDate,
  to: DemoDate,
  options: ReplayOptions,
): Wallet {
  let next = wallet;
  const spending = monthSpending(story);
  for (let day = shiftDay(from, 1); day <= to; day = shiftDay(day, 1)) {
    if (day === demoDates.payday && !next.salaryPosted) {
      const fixture = salaryTransaction(story, day);
      const expected = { ...fixture, amount: next.expectedSalary ?? fixture.amount };
      const actual = Math.max(0, expected.amount - (options.lowerSalary ? 60_000 : 0));
      const salary = { ...expected, amount: actual };
      let notice: Notification = {
        id: salary.id,
        title: "Salary landed",
        body: "Your December plan is ready.",
        path: "/app/payday/preview",
        amount: salary.amount,
        time: [9, 41],
        read: false,
      };
      next = {
        ...next,
        cash: next.cash + salary.amount,
        salaryPosted: true,
        receivedSalary: actual,
        history: [salary, ...next.history],
      };
      const signed = options.preapproval;
      if (actual < expected.amount) {
        next = { ...next, planHeld: true };
        notice = {
          ...notice,
          title: "Your salary was {amount} lower than expected.",
          body: "Your plan is on hold. Review it.",
          amount: expected.amount - actual,
        };
      } else if (signed && !next.approved) {
        const applied =
          !next.paused &&
          signed.amount === actual &&
          applyPaydayPlan(
            story,
            next,
            day,
            signed.draft,
            signed.signedOn,
            signed.goldAllocation ?? 0,
            signed.portfolio,
          );
        if (applied) {
          next = applied;
          notice = {
            ...notice,
            title: "Salary landed · December plan done",
            body: "{amount} split as approved.",
            path: "/app/payday/done",
          };
        } else {
          next = { ...next, planHeld: true };
          notice = { ...notice, body: "Your plan is on hold. Review it." };
        }
      }
      next = { ...next, notifications: [notice, ...next.notifications] };
    }
    for (const transfer of next.transfers) {
      if (
        transfer.arrived ||
        !transfer.arrivalDate ||
        transfer.arrivalDate > day ||
        (day === demoDates.payday && transfer.id === next.planTransferId)
      )
        continue;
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
    next = clearDuePayments(next, day);
    for (const transaction of spending) {
      if (transaction.date !== day || next.cash + transaction.amount < 0) continue;
      next = {
        ...next,
        cash: next.cash + transaction.amount,
        history: [transaction, ...next.history],
      };
    }
    if (day === demoDates.midMonth && !next.approved) {
      next = {
        ...next,
        notifications: [
          {
            id: "mid-month-spend-review",
            title: "Halfway through the month.",
            body: "See what you’ve spent so far.",
            path: "/app/home",
            time: [14, 41],
            read: false,
          },
          ...next.notifications,
        ],
      };
    } else if (day === demoDates.midMonth) {
      const amount = spendToDate(next.history, day);
      const budget = planRemainder(story, next);
      const { status } = spendingPace(amount, budget, day);
      next = {
        ...next,
        notifications: [
          {
            id: "mid-month-check",
            title: "Halfway through the month.",
            body: "{amount} of {budget} spent · {pace}.",
            amount,
            budget,
            data: {
              pace:
                status === "over"
                  ? "over budget"
                  : status === "ahead"
                    ? "a bit ahead of pace"
                    : "on track",
            },
            path: "/app/home",
            time: [14, 41],
            read: false,
          },
          ...next.notifications,
        ],
      };
    }
    if (day === demoDates.recap) {
      next = {
        ...next,
        notifications: [
          {
            id: "january-recap",
            title: "Your January in review is ready.",
            body: "See the full month in one recap.",
            path: "/app/payday/recap",
            time: [14, 41],
            read: false,
          },
          ...next.notifications,
        ],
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
    ...("halfwayDismissed" in active ? { halfwayDismissed: active.halfwayDismissed } : {}),
    ...("goldAllocation" in active ? { goldAllocation: active.goldAllocation } : {}),
    ...("profilePortfolio" in active ? { profilePortfolio: active.profilePortfolio } : {}),
    ...(!snapshot.salaryPosted && active.profilePortfolio
      ? { expectedSalary: active.expectedSalary }
      : {}),
    paused: active.paused,
    draft: snapshot.approved ? snapshot.draft : active.draft,
    ...(!snapshot.approved && active.skippedParts ? { skippedParts: active.skippedParts } : {}),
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
  options: ReplayOptions,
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
    options,
  );
  return { wallet, calendar: { current: target, snapshots: { ...snapshots, [target]: wallet } } };
}
