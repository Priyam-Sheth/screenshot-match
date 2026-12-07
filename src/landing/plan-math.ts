import { initialPlan } from "@/data/app-demo";
import { calculateFees, exampleFeeRates } from "@/data/scenarios";
import { planTransferFee } from "@/state/payday-plan";

export const receiptInvestment = 100_000;

export function receiptAmounts() {
  const amounts = calculateFees(receiptInvestment);
  return {
    order: amounts.plan,
    conversion: amounts.conversion,
    monthlyFund: amounts.fund,
    annualFund: Math.round(receiptInvestment * exampleFeeRates.annualFund),
    total: amounts.total,
  };
}

export type RentCheques = 1 | 2 | 4 | 12;

export type MonthInputs = {
  salary: number;
  rent: number;
  cheques: RentCheques;
  family: number;
  school: number;
};

export const defaultMonth: MonthInputs = {
  salary: 1_200_000,
  rent: 5_400_000,
  cheques: 4,
  family: 100_000,
  school: 0,
};

export const monthBounds = {
  salary: [500_000, 6_000_000],
  rent: [0, 36_000_000],
  family: [0, 1_000_000],
  school: [0, 20_000_000],
} as const;

const starter = initialPlan("arjun");

export function calculateMonth({ salary, rent, family, school, cheques }: MonthInputs) {
  const rentPerPayday = Math.ceil(rent / 12);
  const schoolPerPayday = Math.ceil(school / 4);
  const fixed = rentPerPayday + schoolPerPayday + family;
  const bills = Math.min(salary, rentPerPayday + schoolPerPayday);
  const requestedFee = planTransferFee({ ...starter, family });
  const familyAllocation = Math.min(family, Math.max(0, salary - bills - requestedFee));
  const transferFee = planTransferFee({ ...starter, family: familyAllocation });
  const room = salary - bills - familyAllocation - transferFee;
  const safety = Math.min(starter.safety, room);
  const grow = Math.min(starter.grow, room - safety);
  const spend = salary - bills - familyAllocation - safety - grow;
  return {
    parts: { bills, family: familyAllocation, safety, grow, spend },
    rentPerPayday,
    schoolPerPayday,
    chequeAmount: Math.ceil(rent / cheques),
    transferFee,
    shortfall: Math.max(0, fixed + requestedFee - salary),
    impossible: fixed + requestedFee > salary,
  };
}

export const landingDraftKey = "tr-uae-landing-draft";

export function readMonthInputs(value: unknown): MonthInputs | null {
  if (typeof value !== "object" || value === null) return null;
  const input = value as Partial<MonthInputs>;
  const { salary, rent, cheques, family, school } = input;
  if (
    salary === undefined ||
    rent === undefined ||
    family === undefined ||
    school === undefined ||
    (cheques !== 1 && cheques !== 2 && cheques !== 4 && cheques !== 12)
  )
    return null;
  const values = { salary, rent, family, school };
  for (const key of ["salary", "rent", "family", "school"] as const) {
    const [min, max] = monthBounds[key];
    if (!Number.isSafeInteger(values[key]) || values[key] < min || values[key] > max) return null;
  }
  return { ...values, cheques };
}
