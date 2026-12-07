import { calculateMonth, landingDraftKey, readMonthInputs } from "@/landing/plan-math";
import { demoDates } from "@/data/demo-month";
import { seedBigPayments, type BigPayment } from "@/lib/big-payments";
import { useAppStore } from "./store";

export function acceptLandingDraft() {
  let raw: string | null;
  try {
    raw = sessionStorage.getItem(landingDraftKey);
    if (!raw) return false;
    sessionStorage.removeItem(landingDraftKey);
  } catch {
    return false;
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return false;
  }
  const inputs = readMonthInputs(parsed);
  if (!inputs) return false;
  const state = useAppStore.getState();
  const wallet = state.wallets[state.story];
  if (wallet.approved || wallet.salaryPosted || state.preapprovals[state.story]) return false;
  const { parts, rentPerPayday, schoolPerPayday, chequeAmount } = calculateMonth(inputs);
  const { bills, family, safety, grow } = parts;
  const standardRent = seedBigPayments(state.story).find(({ kind }) => kind === "rent");
  const standardSchool = seedBigPayments("farah").find(({ kind }) => kind === "school");
  const schedule = wallet.bigPayments.filter(({ id }) => id !== "rent" && id !== "school-fees");
  function planPayment(base: BigPayment, amount: number, monthly: number, perYear: number) {
    const previous = wallet.bigPayments.find(({ id }) => id === base.id);
    return {
      ...base,
      amount,
      monthly,
      perYear,
      balance: previous?.balance ?? 0,
      cleared: previous?.cleared ?? [],
    };
  }
  const rent =
    standardRent && planPayment(standardRent, chequeAmount, rentPerPayday, inputs.cheques);
  const school =
    standardSchool &&
    planPayment(
      { ...standardSchool, due: demoDates.schoolFees },
      inputs.school,
      schoolPerPayday,
      3,
    );
  // Existing set-aside balances remain on the wallet, even when a new plan pauses their funding.
  if (school) schedule.unshift({ ...school, paused: !inputs.school });
  if (rent) schedule.unshift({ ...rent, paused: !inputs.rent });
  state.updateWallet({
    draft: { bills, family, safety, grow },
    expectedSalary: inputs.salary,
    bigPayments: schedule,
  });
  return true;
}
