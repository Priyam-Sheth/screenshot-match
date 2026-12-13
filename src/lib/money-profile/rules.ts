import { currencyRates, initialPlan, type PlanParts } from "@/data/app-demo";
import type { Story } from "@/data/scenarios";
import { estimateBudget, type BudgetAnswers } from "./budget";

export const profileSteps = [
  "found",
  "situation",
  "goal",
  "outcomes",
  "understanding",
  "preferences",
] as const;
export const investingSteps = [
  "main-need",
  "starter-portfolio",
  "workspace",
  "invest-modes",
  "analyst-desk",
  "ai-brief",
  "support",
  "support-type",
  "managers",
  "manager-contact",
  "explore",
  "property",
  "both",
] as const;
export type ProfileStep = (typeof profileSteps)[number];
export type Stability = "steady" | "fine" | "could-change" | "changing";
export type Dependant = "self" | "uae" | "abroad" | "other";
export type Goal = "safety" | "home" | "education" | "retire" | "grow" | "unsure";
export type Horizon = "short" | "medium" | "long" | "extended";
export type GoalCurrency = "AED" | "INR" | "PKR" | "USD" | "EUR" | "GBP";
export type Mix = "Steady" | "Balanced" | "Growth";
export type Reaction = "sell-all" | "sell-some" | "wait" | "buy";
export type Experience = "bank" | "gold" | "funds" | "shares" | "crypto" | "property" | "none";
export type Help = "self" | "explain" | "adviser";
export type ProfileCheck = "income" | "behaviour" | "milestone" | "yearly";

export type ProfileFacts = {
  salary: number;
  payday: number;
  rent: number;
  rentCheques: number;
  rentDue?: string;
  rentNext?: number;
  schoolDue?: string;
  schoolNext?: number;
  schoolSetAside?: number;
  family: number;
  usualBills: number;
  everydaySpend?: number;
  schoolMonthly?: number;
  cushionMonths: number;
};

export type ProfileAnswers = {
  source?: "connected" | "manual" | "tarif-demo" | undefined;
  capturedOn?: string | undefined;
  facts: ProfileFacts;
  budget?: BudgetAnswers;
  budgetDay?: string;
  edited?: (keyof ProfileFacts)[];
  stability?: Stability | undefined;
  dependants?: Dependant[] | undefined;
  goal?: Goal | undefined;
  horizon?: Horizon | undefined;
  staying?: "yes" | "no" | "unsure" | undefined;
  currency?: GoalCurrency | undefined;
  mix?: Mix | undefined;
  mixOverride?: Mix | undefined;
  reaction?: Reaction | undefined;
  experience?: Experience[];
  diversification?: number;
  pastReturns?: number;
  halal?: "yes" | "no" | "later" | undefined;
  help?: Help | undefined;
  notYet?: boolean;
  growOverride?: number;
};

export type MoneyProfile = {
  draft?: ProfileAnswers | undefined;
  saved?: ProfileAnswers;
  resumeAt?: ProfileStep | undefined;
  investmentDecision?: "explore" | "later" | undefined;
  ongoingSupport?: "self" | "ai" | "professional" | "both" | undefined;
  demoManager?: string | undefined;
  savedProperties?: string[];
  workspaceAlerts?: Record<string, number>;
  chatPortfolio?: string[];
  demoAgents?: { id: string; name: string; role: "research" | "risk" | "manager" }[];
  fundOrderCompleted?: boolean;
  check?: ProfileCheck | undefined;
  dismissedChecks?: ProfileCheck[];
};

const factsByStory: Record<Story, ProfileFacts> = {
  arjun: {
    salary: 1_200_000,
    payday: 28,
    rent: 5_400_000,
    rentCheques: 4,
    rentDue: "2027-01-15",
    rentNext: 1_350_000,
    family: 150_000,
    usualBills: 130_000,
    everydaySpend: 330_000,
    cushionMonths: 0.8,
  },
  farah: {
    salary: 2_800_000,
    payday: 28,
    rent: 1_000_000,
    rentCheques: 0,
    schoolDue: "2027-01-04",
    schoolNext: 2_800_000,
    family: 450_000,
    usualBills: 200_000,
    everydaySpend: 200_000,
    schoolMonthly: 700_000,
    cushionMonths: 4,
  },
};

export function newProfile(story: Story): ProfileAnswers {
  return { facts: { ...factsByStory[story] } };
}

export function defaultProfile(story: Story): ProfileAnswers {
  const common = {
    ...newProfile(story),
    source: "connected",
    capturedOn: "2026-12-25",
    budget: {},
    budgetDay: "2026-12-25",
    diversification: 0,
  } as const;
  return story === "arjun"
    ? {
        ...common,
        stability: "fine",
        dependants: ["abroad"],
        goal: "home",
        horizon: "long",
        staying: "no",
        currency: "INR",
        mix: "Balanced",
        reaction: "wait",
        experience: ["bank", "gold"],
        pastReturns: 0,
        halal: "later",
        help: "explain",
      }
    : {
        ...common,
        stability: "steady",
        dependants: ["uae", "abroad"],
        goal: "education",
        horizon: "extended",
        staying: "unsure",
        currency: "PKR",
        mix: "Steady",
        reaction: "sell-some",
        experience: ["bank", "gold", "funds"],
        pastReturns: 1,
        halal: "no",
        help: "adviser",
      };
}

export const horizonYears: Record<Horizon, number> = { short: 1, medium: 2, long: 5, extended: 7 };
export const mixes = ["Steady", "Balanced", "Growth"] as const;
export const outcomeRates: Record<Mix, { typical: number; bad: number }> = {
  Steady: { typical: 0.03, bad: -0.04 },
  Balanced: { typical: 0.05, bad: -0.12 },
  Growth: { typical: 0.07, bad: -0.25 },
};

export function profileOutcomes(grow: number, horizon: Horizon = "short") {
  const months = horizonYears[horizon] * 12;
  return mixes.map((mix) => {
    const { bad, typical } = outcomeRates[mix];
    const compound = (badYear: boolean) => {
      let total = 0;
      for (let month = 0; month < months; month++) {
        const annual = badYear && month >= months - 12 ? bad : typical;
        total = total * Math.pow(1 + annual, 1 / 12) + grow;
      }
      return Math.round(total);
    };
    return { mix, months, paid: grow * months, bad: compound(true), typical: compound(false) };
  });
}

export function profileUnderstanding(answers: ProfileAnswers) {
  const complete =
    Boolean(answers.experience?.length) &&
    answers.diversification !== undefined &&
    answers.pastReturns !== undefined;
  const needsExplanation =
    !answers.experience?.includes("funds") ||
    answers.diversification !== 0 ||
    answers.pastReturns !== 0;
  return { complete, needsExplanation };
}

export function willingnessStepComplete(step: ProfileStep, answers: ProfileAnswers) {
  switch (step) {
    case "goal":
      return Boolean(answers.goal && answers.horizon && answers.staying && answers.currency);
    case "outcomes":
      return Boolean(answers.mix && answers.reaction);
    case "understanding":
      return profileUnderstanding(answers).complete;
    case "preferences":
      return answers.halal !== undefined;
    default:
      return true;
  }
}

export function firstFundStep(profile: MoneyProfile | undefined) {
  if (profile?.fundOrderCompleted) return "ready";
  const answer = profile?.saved ?? profile?.draft;
  const understanding = answer && profileUnderstanding(answer);
  return !understanding?.complete
    ? "questions"
    : understanding.needsExplanation
      ? "warning"
      : "ready";
}

export function confirmedProfileCheck(
  answers: ProfileAnswers,
  event: ProfileCheck,
): ProfileAnswers {
  if (event === "income") return { ...answers, stability: "changing" };
  if (event === "behaviour") return { ...answers, mix: "Steady" };
  if (event === "milestone")
    return {
      ...answers,
      facts: { ...answers.facts, cushionMonths: Math.max(3, answers.facts.cushionMonths) },
    };
  return answers;
}

function monthlyRent(facts: ProfileFacts) {
  return facts.rentCheques > 0 ? Math.round(facts.rent / 12) : facts.rent;
}

export function recommendPlan(
  story: Story,
  profile: ProfileAnswers,
  availableSalary = profile.facts.salary,
) {
  const { facts } = profile;
  const base = initialPlan(story);
  const reference = factsByStory[story];
  const stability = profile.stability ?? "could-change";
  const target = stability === "steady" || stability === "fine" ? 3 : 6;
  const short = horizonYears[profile.horizon ?? "short"] < 3;
  const belowTarget = facts.cushionMonths < target;
  const hasDependants = profile.dependants?.some((item) => item !== "self") ?? facts.family > 0;
  // Someone below target already has the lowest investing band. Dependants mark the lower capacity within it.
  const band = belowTarget
    ? "starter"
    : facts.cushionMonths >= 6 && horizonYears[profile.horizon ?? "short"] >= 5
      ? "full"
      : "building";
  const capacity = belowTarget ? (hasDependants ? "low" : "limited") : "more";
  const [minPercent, maxPercent] =
    band === "starter"
      ? ([1, 2] as const)
      : band === "building"
        ? ([3, 5] as const)
        : ([0, 15] as const);
  const rate = band === "starter" ? 0.0167 : 0.0357;
  const minimum = Math.ceil((availableSalary * minPercent) / 100);
  const maximum = Math.floor((availableSalary * maxPercent) / 100);
  // Nearest 100 dirhams, within the band. Full uses the Building suggestion until the user picks a value.
  const roundedGrow = Math.min(
    maximum,
    Math.max(minimum, Math.round((availableSalary * rate) / 10_000) * 10_000),
  );
  const restricted = stability === "changing" && belowTarget;
  const budget =
    profile.budget && profile.budgetDay
      ? estimateBudget(facts, profile.budget, profile.budgetDay)
      : undefined;
  const budgetLimit = budget
    ? Math.max(0, Math.min(budget.balance, budget.recurringSurplus))
    : Infinity;
  const plannedGrow = restricted ? 0 : Math.min(roundedGrow, budgetLimit);
  const chosenGrow = Math.min(profile.growOverride ?? plannedGrow, budgetLimit);
  const shift = short || profile.notYet;

  const billsDue = Math.max(
    0,
    base.bills +
      monthlyRent(facts) -
      monthlyRent(reference) +
      facts.usualBills -
      reference.usualBills +
      Math.round(((facts.schoolNext ?? 0) - (reference.schoolNext ?? 0)) / 12),
  );
  // Cover bills and family before investing. Preserve headroom for everyday spending when pay falls.
  const bills = Math.min(availableSalary, billsDue);
  const family = Math.min(availableSalary - bills, facts.family);
  const remaining = availableSalary - bills - family;
  const safety = Math.min(
    remaining,
    Math.round((base.safety * target) / 3) + (shift ? chosenGrow : 0),
  );
  const grow = shift ? 0 : Math.min(Math.max(0, remaining - safety), chosenGrow);
  const plan: PlanParts = { bills, family, safety, grow };
  const mix = profile.mix ?? "Steady";
  const cap: Mix =
    profile.reaction === "sell-all" || profile.reaction === "sell-some"
      ? "Balanced"
      : !profile.reaction
        ? "Steady"
        : "Growth";
  const capped = !profile.mixOverride && mixes.indexOf(mix) > mixes.indexOf(cap);
  return {
    plan,
    spend: remaining - safety - grow,
    band,
    capacity,
    target,
    belowTarget,
    hasDependants,
    short,
    mix: profile.mixOverride ?? (capped ? cap : mix),
    adjusted: Boolean(profile.reaction) && capped,
    suggestedGrow: shift ? 0 : plannedGrow,
    maxPercent,
    overBand: !shift && grow > (restricted ? 0 : maximum),
  };
}

const exampleRates: Record<Exclude<GoalCurrency, "AED">, number> = {
  ...currencyRates,
  USD: 0.2723,
  EUR: 0.235,
  GBP: 0.205,
};

export function goalEquivalent(amount: number, currency: GoalCurrency) {
  return currency === "AED" ? amount : Math.round(amount * exampleRates[currency]);
}
