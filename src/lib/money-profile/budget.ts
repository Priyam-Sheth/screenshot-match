import type { ProfileFacts } from "./rules";

export type BudgetAnswers = {
  extraIncome?: number | undefined;
  extraExpenses?: number | undefined;
  incoming?: { amount?: number | undefined; month?: string | undefined };
  outgoing?: { amount?: number | undefined; month?: string | undefined };
};

export function budgetMonths(day: string) {
  const [year, month] = day.split("-").map(Number);
  return Array.from({ length: 12 }, (_, index) =>
    new Date(Date.UTC(year!, month! - 1 + index, 1)).toISOString().slice(0, 7),
  );
}

export function estimateBudget(facts: ProfileFacts, answers: BudgetAnswers, day: string) {
  const rent = facts.rentCheques > 0 ? Math.round(facts.rent / 12) : facts.rent;
  const monthlyIncome = facts.salary + (answers.extraIncome ?? 0);
  const everydaySpend = (facts.everydaySpend ?? 0) + (answers.extraExpenses ?? 0);
  const billsAndFamily = rent + facts.family + facts.usualBills + (facts.schoolMonthly ?? 0);
  const monthlyExpenses = billsAndFamily + everydaySpend;
  const schoolRemaining = Math.max(0, (facts.schoolNext ?? 0) - (facts.schoolSetAside ?? 0));
  const months = budgetMonths(day).map((month) => {
    const incoming = answers.incoming?.month === month ? (answers.incoming.amount ?? 0) : 0;
    const outgoing = answers.outgoing?.month === month ? (answers.outgoing.amount ?? 0) : 0;
    const school =
      !facts.schoolMonthly && facts.schoolDue?.slice(0, 7) === month ? schoolRemaining : 0;
    return {
      month,
      income: monthlyIncome + incoming,
      expenses: monthlyExpenses + outgoing + school,
    };
  });
  const [current, ...upcoming] = months;
  let futureBalance = 0;
  let reserve = 0;
  for (const month of upcoming) {
    futureBalance += month.income - month.expenses;
    reserve = Math.max(reserve, -futureBalance);
  }
  const balance = current!.income - current!.expenses - reserve;
  const cashFlowMonths = months.map((entry) => ({
    ...entry,
    expenses:
      entry.expenses +
      (facts.rentCheques > 0 && facts.rentDue
        ? entry.month === facts.rentDue.slice(0, 7)
          ? (facts.rentNext ?? rent) - rent
          : 0
        : 0) +
      (facts.schoolMonthly && facts.schoolDue?.slice(0, 7) === entry.month
        ? schoolRemaining - facts.schoolMonthly
        : 0),
  }));
  return {
    current: current!,
    months,
    cashFlowMonths,
    everydaySpend,
    billsAndFamily,
    reserve,
    balance,
    recurringSurplus: Math.max(0, monthlyIncome - monthlyExpenses),
  };
}
