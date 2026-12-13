import { create } from "zustand";
import type { AppLanguage } from "@/i18n/language";
import type { UaePassVerification } from "@/data/uae-identity";
import { transferDates } from "@/lib/uae-dates";
import { demoDates, demoMoments, type DemoDate } from "@/data/demo-month";
import { initialCalendar, materialiseDemoDate, rememberDemoDate } from "./demo-replay";
import { appSessionKey } from "./session-key";
import { januaryDraft, januaryStarts, skippableParts, type SkippedParts } from "./plan-skip";
import type { CardStyle } from "@/data/card-style";
import type { ZakatPot } from "@/lib/zakat";
import { requestAani, resolveAani, sendAani } from "./aani";
import { aaniTransaction, seedAani, type AaniShare, type AaniTransfer } from "@/data/aani";
import {
  addGoldHolding,
  goldAllocationOptions,
  goldGrams,
  goldMinimum,
  goldSpread,
  goldTicker,
  type GoldAllocation,
} from "@/lib/gold";
import { seedBigPayments, type BigPayment } from "@/lib/big-payments";
import {
  newProfile,
  recommendPlan,
  type MoneyProfile,
  type ProfileAnswers,
} from "@/lib/money-profile/rules";
import {
  applyPaydayPlan,
  fitPlanToSalary,
  planRemainder,
  planWithinLimits,
  salaryFor,
  transferFee,
  type Preapproval,
} from "./payday-plan";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  aedPrice,
  assetByTicker,
  currencyRates,
  demoHistory,
  demoRecipients,
  initialPlan,
  potIds,
  type Asset,
  type Recipient,
  type PlanPartId,
  type PlanParts,
  type SetAsideId,
  type Transaction,
} from "@/data/app-demo";
import {
  defaultLimits,
  scenarios,
  type HalalChoice,
  type Limits,
  type Story,
} from "@/data/scenarios";

export type Holding = { ticker: string; units: number; cost: number };
export type SavingsPlan = { ticker: string; amount: number; paused: boolean };
export type Managed = { risk: "Cautious" | "Balanced" | "Growth" | "Adventurous"; halal: boolean };
export type Transfer = {
  id: string;
  recipient: Recipient;
  amount: number;
  received: number;
  fee: number;
  rate: number;
  arrived: boolean;
  scheduled: boolean;
  monthly: boolean;
  arrivalDate?: string;
};
export type Notification = {
  id: string;
  title: string;
  body: string;
  data?: Readonly<Record<string, string>>;
  path: string;
  read: boolean;
  amount?: number;
  budget?: number;
  time?: readonly [number, number];
};
export type Wallet = {
  uaePass?: UaePassVerification;
  cash: number;
  holdings: Holding[];
  managedBalance: number;
  goldAllocation?: GoldAllocation;
  zakatPot?: ZakatPot;
  appliedGoldAllocation?: GoldAllocation;
  pots: Record<SetAsideId, number>;
  bigPayments: BigPayment[];
  targets: Record<SetAsideId, number>;
  draft: PlanParts;
  history: Transaction[];
  savings: SavingsPlan[];
  watchlist: string[];
  recentSearches: string[];
  recipients: Recipient[];
  transfers: Transfer[];
  aani?: AaniTransfer[];
  notifications: Notification[];
  card: {
    style?: CardStyle;
    frozen: boolean;
    online: boolean;
    contactless: boolean;
    limit: number;
    ordered: boolean;
    wallet: boolean;
  };
  bank: string | null;
  approved: boolean;
  skipped: boolean;
  skippedParts?: SkippedParts;
  connected: boolean;
  salaryPosted: boolean;
  receivedSalary?: number;
  expectedSalary?: number;
  approvedOn?: string;
  appliedOn?: string;
  planHeld?: boolean;
  halfwayDismissed?: boolean;
  planTransferId: string | null;
  managed: Managed | null;
  profilePortfolio?: Managed;
  limits: Limits;
  halal: HalalChoice;
  halalInvesting?: boolean;
  paused: boolean;
};

const moneyIsValid = (amount: number) => Number.isSafeInteger(amount) && amount >= 0;
const stockValue = (entry: Holding) => {
  const asset = assetByTicker(entry.ticker);
  return asset ? Math.round(entry.units * aedPrice(asset)) : 0;
};
export const holdingsValue = (wallet: Wallet) =>
  wallet.managedBalance + wallet.holdings.reduce((sum, entry) => sum + stockValue(entry), 0);
export const potsValue = (pots: Wallet["pots"]) => potIds.reduce((sum, pot) => sum + pots[pot], 0);
export const setAsideValue = (wallet: Wallet) =>
  potsValue(wallet.pots) +
  wallet.bigPayments.reduce((sum, payment) => sum + payment.balance, 0) +
  (wallet.zakatPot?.amount ?? 0);
export const walletTotal = (wallet: Wallet) =>
  wallet.cash + holdingsValue(wallet) + setAsideValue(wallet);
export { transferFee, planCost, planRemainder, planTransferFee, salaryFor } from "./payday-plan";
export const orderValue = stockValue;

export function orderQuote(
  asset: Asset,
  side: "buy" | "sell",
  amount: number,
  entry: "AED" | "shares",
) {
  const price = aedPrice(asset);
  const units = entry === "shares" ? amount : Math.floor((amount / price) * 10_000) / 10_000;
  const value = Math.round(units * price);
  const execution = 0;
  const conversion = asset.currency === "USD" ? Math.round(value * 0.0025) : 0;
  const total = side === "buy" ? value + execution + conversion : value - execution - conversion;
  return {
    units,
    value,
    execution,
    conversion,
    total,
    price: Math.round(price),
    yearly: Math.round((value * asset.annualCost) / 100),
  };
}

function seedWallet(story: Story): Wallet {
  const scenario = scenarios[story];
  const recipient = demoRecipients[story][0]!;
  const rate = currencyRates[recipient.currency];
  const sampleTrade = story === "arjun" ? "ISAC" : "ISWD";
  const orderName = assetByTicker(sampleTrade)!.name;
  const pastTransfer: Transfer = {
    id: "dec-transfer",
    recipient,
    amount: recipient.last,
    fee: transferFee,
    rate,
    received: Math.round(recipient.last * rate),
    arrived: true,
    scheduled: false,
    monthly: false,
  };
  const history = (
    [
      {
        id: "dec-order",
        date: "2026-12-17",
        time: "2:32 PM",
        title: orderName,
        category: "Buy order",
        descriptor: "DECEMBER INVESTMENT ORDER",
        monogram: sampleTrade.slice(0, 2),
        hue: 183,
        amount: -31742,
        kind: "Orders",
        fee: 176,
      },
      {
        id: pastTransfer.id,
        date: "2026-12-12",
        time: "10:18 AM",
        title: recipient.name,
        category: "International transfer",
        descriptor: "UAE INTERNATIONAL TRANSFER",
        monogram: recipient.name.slice(0, 2),
        hue: 115,
        amount: -(recipient.last + transferFee),
        kind: "Transfers",
        fee: transferFee,
        rate,
      },
      ...[
        ...demoHistory(story),
        ...seedAani.filter((item) => item.status !== "pending").map(aaniTransaction),
      ].sort((a, b) => b.date.localeCompare(a.date)),
    ] satisfies Transaction[]
  ).sort((a, b) => b.date.localeCompare(a.date));
  return {
    cash: story === "arjun" ? 1_495_188 : 4_197_270,
    holdings:
      story === "arjun"
        ? [
            { ticker: "ISAC", units: 7.6184, cost: 237521 },
            { ticker: "AAPL", units: 0.6138, cost: 58325 },
          ]
        : [
            { ticker: "ISWD", units: 17.3917, cost: 337428 },
            { ticker: "XAU", units: 4.197, cost: 183906 },
          ],
    managedBalance: story === "arjun" ? 36254 : 284502,
    pots: story === "arjun" ? { bills: 89286, safety: 400862 } : { bills: 412822, safety: 2201531 },
    targets: { bills: scenario.pots.bills, safety: scenario.safetyTarget },
    draft: initialPlan(story),
    history,
    bigPayments: seedBigPayments(story),
    savings: [
      { ticker: story === "arjun" ? "ISAC" : "ISWD", amount: scenario.pots.grow, paused: false },
    ],
    watchlist: ["AAPL", "EMAAR", "XAU"],
    recentSearches: ["ISAC", "XAU"],
    recipients: demoRecipients[story].map((recipient) => ({ ...recipient })),
    transfers: [pastTransfer],
    notifications: [
      {
        id: "plan-ready",
        title: "Your December plan is ready.",
        body: "Salary expected Mon 28 Dec. Review it calmly before it lands.",
        path: "/app/payday/preview",
        read: false,
      },
      {
        id: "card-payment",
        title: "Card payment",
        body: "A card payment at Carrefour cleared.",
        path: "/app/payments/transactions",
        read: false,
      },
      {
        id: "statement",
        title: "Statement available",
        body: "Your November statement is ready.",
        path: "/app/profile/documents",
        read: true,
      },
      {
        id: "dec-order",
        title: "Order executed",
        body: orderName,
        path: "/app/payments/transaction/dec-order",
        read: true,
      },
      {
        id: pastTransfer.id,
        title: "Transfer arrived",
        body: `Paid out to ${recipient.name}.`,
        path: "/app/payments/tracking/dec-transfer",
        read: true,
      },
      {
        id: "nov-salary",
        title: "Salary landed",
        body: "Your November salary arrived by WPS transfer.",
        path: "/app/payments/transaction/salary-2026-11-28",
        read: true,
      },
    ],
    card: {
      frozen: false,
      online: true,
      contactless: true,
      limit: 250000,
      ordered: false,
      wallet: false,
    },
    bank: null,
    connected: false,
    salaryPosted: false,
    approved: false,
    skipped: false,
    planTransferId: null,
    managed: null,
    limits: { ...defaultLimits },
    halal: "not sure",
    halalInvesting: false,
    paused: false,
  };
}
const fresh = () => ({
  story: "arjun" as Story,
  language: "en" as AppLanguage,
  wallets: { arjun: seedWallet("arjun"), farah: seedWallet("farah") },
  demoNow: demoDates.preview as DemoDate,
  calendar: initialCalendar(),
  preapprovals: {} as Partial<Record<Story, Preapproval>>,
  moneyProfiles: {} as Partial<Record<Story, MoneyProfile>>,
  lowerSalary: { arjun: false, farah: false },
  reduceMotion: false,
  reduceTransparency: false,
  hiddenAmounts: false,
  faceId: true,
  notificationsEnabled: true,
  locked: true,
  banner: null as Notification | null,
  revision: 0,
  passcodeConfigured: false,
  resumeRequired: false,
  generation: 0,
});
type Snapshot = ReturnType<typeof fresh>;
type AppStore = Snapshot & {
  setPreferences: (
    patch: Partial<
      Pick<
        Snapshot,
        | "reduceMotion"
        | "reduceTransparency"
        | "hiddenAmounts"
        | "faceId"
        | "notificationsEnabled"
        | "passcodeConfigured"
        | "language"
      >
    >,
  ) => void;
  setStory: (story: Story) => void;
  setLocked: (locked: boolean) => void;
  reset: () => void;
  dismissBanner: () => void;
  jumpToPayday: () => void;
  setDemoDate: (day: DemoDate) => void;
  setLowerSalary: (lower: boolean) => void;
  preapprovePlan: () => boolean;
  cancelPreapproval: () => void;
  saveBigPayment: (payment: BigPayment) => boolean;
  moveBigPayment: (id: string, amount: number, fromCash: boolean) => boolean;
  updateWallet: (patch: Partial<Wallet>) => void;
  patchMoneyProfile: (patch: Partial<MoneyProfile>) => void;
  saveMoneyProfile: (answers: ProfileAnswers) => void;
  markRead: (id: string) => void;
  updatePart: (part: PlanPartId, amount: number) => void;
  skipPart: (part: PlanPartId) => boolean;
  restorePart: (part: PlanPartId) => boolean;
  move: (from: SetAsideId | "cash", to: SetAsideId | "cash", value: number) => boolean;
  connect: (bank: string) => void;
  addCash: (amount: number, bank: string) => boolean;
  approvePlan: () => boolean;
  placeOrder: (
    ticker: string,
    side: "buy" | "sell",
    amount: number,
    entry: "AED" | "shares",
  ) => Transaction | null;
  send: (
    recipient: Recipient,
    amount: number,
    rate: number,
    monthly: boolean,
    scheduled: boolean,
  ) => Transfer | null;
  arrive: () => boolean;
  sendAani: (share: AaniShare) => boolean;
  requestAani: (shares: AaniShare[], source?: string) => boolean;
  resolveAani: (id: string, accept: boolean) => boolean;
  buyGold: (amount: number) => boolean;
  setGoldAllocation: (percent: GoldAllocation) => boolean;
  saveZakatPot: (amount: number, due: string) => boolean;
};

export { appSessionKey } from "./session-key";

type LegacyWallet = Omit<
  Wallet,
  "pots" | "targets" | "draft" | "managedBalance" | "planTransferId"
> & {
  pots: Record<SetAsideId | "home" | "grow", number>;
  targets: Record<SetAsideId, number>;
  draft: Record<SetAsideId | "home" | "grow", number>;
  sendingHome?: boolean;
};

function migrateWallet(wallet: LegacyWallet): Wallet {
  const { pots, targets, draft, sendingHome, ...rest } = wallet;
  const planTransfer = wallet.approved && sendingHome ? wallet.transfers[0] : undefined;
  const family = wallet.approved ? (planTransfer?.amount ?? 0) : draft.home;
  return {
    ...rest,
    cash: wallet.cash + pots.home,
    managedBalance: pots.grow,
    pots: { bills: pots.bills, safety: pots.safety },
    targets: { bills: targets.bills, safety: targets.safety },
    draft: { bills: draft.bills, safety: draft.safety, grow: draft.grow, family },
    planTransferId: planTransfer?.id ?? null,
  };
}
function migrateBigPayments(wallet: Wallet, story: Story): Wallet {
  if (wallet.bigPayments) return wallet;
  let cash = wallet.cash;
  const bigPayments = seedBigPayments(story).map((payment) => {
    const balance = Math.min(payment.balance, cash);
    cash -= balance;
    return { ...payment, balance };
  });
  return { ...wallet, cash, bigPayments };
}

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => {
      const replace = (wallet: Wallet, snapshot: Partial<Snapshot> = {}) => {
        const state = get();
        const previous = state.wallets[state.story];
        const ledgerChanged =
          wallet.cash !== previous.cash ||
          wallet.approved !== previous.approved ||
          wallet.draft !== previous.draft ||
          wallet.holdings !== previous.holdings ||
          wallet.history !== previous.history ||
          wallet.transfers !== previous.transfers ||
          wallet.aani !== previous.aani ||
          wallet.bigPayments !== previous.bigPayments ||
          wallet.pots !== previous.pots ||
          wallet.zakatPot !== previous.zakatPot;
        const calendar = rememberDemoDate(state.calendar[state.story], wallet, ledgerChanged);
        set({
          wallets: { ...state.wallets, [state.story]: wallet },
          calendar: { ...state.calendar, [state.story]: calendar },
          ...snapshot,
        });
      };
      const active = () => get().wallets[get().story];
      const revision = () => ({ revision: get().revision + 1 });
      const date = () => get().demoNow;
      const row = (
        name: string,
        amount: number,
        category: string,
        kind: Transaction["kind"],
      ): Transaction => ({
        id: crypto.randomUUID(),
        date: date(),
        time: "2:32 PM",
        title: name,
        category,
        descriptor: name.toUpperCase(),
        monogram: name.slice(0, 2).toUpperCase(),
        hue: 151,
        kind,
        amount,
      });
      const note = (id: string, title: string, body: string, path: string): Notification => ({
        id,
        title,
        body,
        path,
        read: false,
        time: [14, 41],
      });
      function prepareTransfer(
        recipient: Recipient,
        amount: number,
        rate: number,
        monthly: boolean,
        scheduled: boolean,
      ) {
        const id = crypto.randomUUID();
        const calendar = transferDates(date(), scheduled);
        const transfer: Transfer = {
          id,
          recipient,
          amount,
          fee: transferFee,
          rate,
          received: Math.round(amount * rate),
          arrived: false,
          monthly,
          scheduled,
          arrivalDate: calendar.arrival,
        };
        const transaction = {
          ...row(recipient.name, -(amount + transferFee), "International transfer", "Transfers"),
          id,
          pending: true,
          rate,
          fee: transferFee,
          date: calendar.send,
        };
        return { transfer, transaction };
      }
      const showMoment = (story: Story, day: DemoDate) => {
        const state = get();
        const activeWallet = state.wallets[story];
        const { wallet, calendar } = materialiseDemoDate(
          story,
          activeWallet,
          day,
          state.calendar[story],
          () => seedWallet(story),
          { preapproval: state.preapprovals[story], lowerSalary: state.lowerSalary[story] },
        );
        const latest = wallet.notifications[0];
        const profile = state.moneyProfiles[story];
        const incomeCheck =
          profile?.saved?.source === "connected" &&
          latest?.id === "salary-2026-12-28" &&
          wallet.planHeld &&
          wallet.receivedSalary !== undefined &&
          wallet.receivedSalary < (wallet.expectedSalary ?? scenarios[story].salary) &&
          !profile.dismissedChecks?.includes("income");
        set({
          story,
          demoNow: day,
          wallets: { ...state.wallets, [story]: wallet },
          calendar: { ...state.calendar, [story]: calendar },
          ...(incomeCheck
            ? {
                moneyProfiles: { ...state.moneyProfiles, [story]: { ...profile, check: "income" } },
              }
            : {}),
          banner:
            state.notificationsEnabled &&
            latest &&
            !activeWallet.notifications.some((item) => item.id === latest.id)
              ? latest
              : null,
          ...revision(),
        });
      };
      return {
        ...fresh(),
        setPreferences: (patch) => set(patch),
        patchMoneyProfile: (patch) => {
          const { story, moneyProfiles } = get();
          set({
            moneyProfiles: { ...moneyProfiles, [story]: { ...moneyProfiles[story], ...patch } },
          });
        },
        saveMoneyProfile: (answers) => {
          const { story, preapprovals, moneyProfiles, demoNow } = get();
          const wallet = active();
          const prefs = {
            moneyProfiles: {
              ...moneyProfiles,
              [story]: { ...moneyProfiles[story], saved: answers, draft: undefined },
            },
          };
          const halal =
            answers.halal === "yes" || answers.halal === "no" ? answers.halal : wallet.halal;
          const filters = {
            halal,
            ...(answers.halal === "yes" || answers.halal === "no"
              ? { halalInvesting: answers.halal === "yes" }
              : {}),
          };
          const pending = demoNow < demoDates.payday ? preapprovals[story] : undefined;
          if (pending || wallet.approved) {
            replace(
              { ...wallet, ...filters },
              {
                ...prefs,
                ...(pending && !pending.portfolio
                  ? {
                      preapprovals: {
                        ...preapprovals,
                        [story]: {
                          ...pending,
                          portfolio: wallet.profilePortfolio ??
                            wallet.managed ?? { risk: "Balanced", halal: wallet.halal === "yes" },
                        },
                      },
                    }
                  : {}),
              },
            );
            return;
          }
          const { plan, mix } = recommendPlan(story, answers, wallet.receivedSalary);
          replace(
            {
              ...wallet,
              ...filters,
              draft: {
                ...plan,
                ...(wallet.skippedParts?.safety ? { safety: 0 } : {}),
                ...(wallet.skippedParts?.grow ? { grow: 0 } : {}),
              },
              expectedSalary: answers.facts.salary,
              profilePortfolio: {
                risk: mix === "Steady" ? "Cautious" : mix,
                halal: halal === "yes",
              },
            },
            prefs,
          );
        },
        setStory: (story) => showMoment(story, get().demoNow),
        setLocked: (locked) => set({ locked, resumeRequired: locked }),
        reset: () => set({ ...fresh(), generation: get().generation + 1 }),
        dismissBanner: () => set({ banner: null }),
        jumpToPayday: () => showMoment(get().story, demoDates.payday),
        setDemoDate: (day) => showMoment(get().story, day),
        setLowerSalary: (lower) => {
          const state = get();
          if (state.demoNow >= demoDates.payday) return;
          set({
            lowerSalary: { ...state.lowerSalary, [state.story]: lower },
            calendar: {
              ...state.calendar,
              [state.story]: rememberDemoDate(state.calendar[state.story], active(), true),
            },
          });
        },
        preapprovePlan: () => {
          const state = get();
          const wallet = active();
          const amount = salaryFor(state.story, wallet);
          if (
            state.demoNow >= demoDates.payday ||
            wallet.approved ||
            wallet.paused ||
            state.preapprovals[state.story] ||
            !planWithinLimits(wallet, wallet.draft, amount)
          )
            return false;
          set({
            preapprovals: {
              ...state.preapprovals,
              [state.story]: {
                draft: { ...wallet.draft },
                amount,
                signedOn: state.demoNow,
                goldAllocation: wallet.goldAllocation ?? 0,
                ...(wallet.profilePortfolio ? { portfolio: wallet.profilePortfolio } : {}),
              },
            },
            calendar: {
              ...state.calendar,
              [state.story]: rememberDemoDate(state.calendar[state.story], wallet, true),
            },
          });
          return true;
        },
        cancelPreapproval: () => {
          const state = get();
          if (state.demoNow >= demoDates.payday) return;
          const preapprovals = { ...state.preapprovals };
          delete preapprovals[state.story];
          set({
            preapprovals,
            calendar: {
              ...state.calendar,
              [state.story]: rememberDemoDate(state.calendar[state.story], active(), true),
            },
          });
        },
        saveBigPayment: (payment) => {
          if (get().preapprovals[get().story] && get().demoNow < demoDates.payday) return false;
          const wallet = active();
          const previous = wallet.bigPayments.find(({ id }) => id === payment.id);
          const share = (entry?: BigPayment) => (entry && !entry.paused ? entry.monthly : 0);
          const added = share(payment) - share(previous);
          if (
            !moneyIsValid(payment.amount) ||
            payment.amount === 0 ||
            !moneyIsValid(payment.monthly) ||
            !Number.isInteger(payment.perYear) ||
            payment.perYear < 1 ||
            payment.perYear > 12 ||
            !Number.isFinite(Date.parse(payment.due)) ||
            (!wallet.approved && added > planRemainder(get().story, wallet))
          )
            return false;
          const next = {
            ...payment,
            balance: previous?.balance ?? 0,
            cleared: previous?.cleared ?? [],
          };
          replace(
            {
              ...wallet,
              draft: wallet.approved
                ? wallet.draft
                : { ...wallet.draft, bills: Math.max(0, wallet.draft.bills + added) },
              bigPayments: previous
                ? wallet.bigPayments.map((item) => (item.id === next.id ? next : item))
                : [...wallet.bigPayments, next],
            },
            revision(),
          );
          return true;
        },
        moveBigPayment: (id, amount, fromCash) => {
          const wallet = active();
          const payment = wallet.bigPayments.find((entry) => entry.id === id);
          if (
            !payment ||
            !moneyIsValid(amount) ||
            !amount ||
            amount > (fromCash ? wallet.cash : payment.balance)
          )
            return false;
          const change = fromCash ? amount : -amount;
          replace(
            {
              ...wallet,
              cash: wallet.cash - change,
              bigPayments: wallet.bigPayments.map((entry) =>
                entry.id === id ? { ...entry, balance: entry.balance + change } : entry,
              ),
              history: [
                {
                  ...row(payment.name, change, fromCash ? "Set aside" : "Moved to cash", "Pots"),
                  paymentPot: id,
                },
                ...wallet.history,
              ],
            },
            revision(),
          );
          return true;
        },
        updateWallet: (patch) => replace({ ...active(), ...patch }),
        markRead: (id) => {
          const wallet = active();
          replace({
            ...wallet,
            notifications: wallet.notifications.map((item) =>
              item.id === id ? { ...item, read: true } : item,
            ),
          });
          if (get().banner?.id === id) set({ banner: null });
        },
        updatePart: (part, amount) => {
          if (!moneyIsValid(amount)) return;
          const wallet = active();
          if (
            wallet.approved ||
            skippableParts.some(
              (candidate) => candidate === part && wallet.skippedParts?.[candidate],
            ) ||
            (get().preapprovals[get().story] && get().demoNow < demoDates.payday)
          )
            return;
          const story = get().story;
          const january = januaryDraft(wallet);
          const cap =
            Math.min(
              planRemainder(story, wallet),
              planRemainder(story, {
                ...wallet,
                receivedSalary: scenarios[story].salary,
                draft: january,
              }),
            ) + wallet.draft[part];
          const floor =
            story === "farah" && (part === "family" || part === "bills")
              ? initialPlan("farah")[part]
              : 0;
          replace(
            {
              ...wallet,
              draft: { ...wallet.draft, [part]: Math.max(floor, Math.min(cap, amount)) },
            },
            revision(),
          );
        },
        skipPart: (part) => {
          const wallet = active();
          const { story, demoNow, preapprovals } = get();
          if (
            (part !== "grow" && part !== "safety") ||
            demoNow >= januaryStarts ||
            wallet.approved ||
            (demoNow < demoDates.payday && preapprovals[story]) ||
            wallet.draft[part] <= 0 ||
            (wallet.planHeld &&
              fitPlanToSalary(wallet.draft, salaryFor(story, wallet))[part] !== wallet.draft[part])
          )
            return false;
          replace(
            {
              ...wallet,
              skippedParts: { ...wallet.skippedParts, [part]: wallet.draft[part] },
              draft: { ...wallet.draft, [part]: 0 },
            },
            revision(),
          );
          return true;
        },
        restorePart: (part) => {
          const wallet = active();
          const { story, demoNow, preapprovals } = get();
          if (
            (part !== "grow" && part !== "safety") ||
            demoNow >= januaryStarts ||
            wallet.approved ||
            (demoNow < demoDates.payday && preapprovals[story])
          )
            return false;
          const skippedParts = { ...wallet.skippedParts };
          const original = skippedParts[part];
          if (!original || original > planRemainder(story, wallet)) return false;
          delete skippedParts[part];
          replace(
            { ...wallet, skippedParts, draft: { ...wallet.draft, [part]: original } },
            revision(),
          );
          return true;
        },
        move: (from, to, amount) => {
          const wallet = active();
          const balance = from === "cash" ? wallet.cash : wallet.pots[from];
          if (from === to || !moneyIsValid(amount) || !amount || amount > balance) return false;
          const pots = { ...wallet.pots };
          let cash = wallet.cash;
          if (from === "cash") cash -= amount;
          else pots[from] -= amount;
          if (to === "cash") cash += amount;
          else pots[to] += amount;
          const history = [...wallet.history];
          if (from !== "cash")
            history.unshift({ ...row("Moved out", -amount, "Pot movement", "Pots"), pot: from });
          if (to !== "cash")
            history.unshift({ ...row("Moved in", amount, "Pot movement", "Pots"), pot: to });
          replace({ ...wallet, pots, cash, history }, revision());
          return true;
        },
        connect: (bank) => replace({ ...active(), bank, connected: true }),
        addCash: (amount, bank) => {
          const wallet = active();
          if (!moneyIsValid(amount) || amount === 0 || !moneyIsValid(wallet.cash + amount))
            return false;
          replace(
            {
              ...wallet,
              cash: wallet.cash + amount,
              connected: true,
              bank,
              history: [row("Cash added", amount, "AlTareq", "Transfers"), ...wallet.history],
            },
            revision(),
          );
          return true;
        },
        approvePlan: () => {
          const wallet = active();
          const { story, demoNow } = get();
          const draft = wallet.planHeld
            ? fitPlanToSalary(wallet.draft, salaryFor(story, wallet))
            : wallet.draft;
          const applied = applyPaydayPlan(story, wallet, demoNow, draft, demoNow);
          if (!applied) return false;
          replace(applied, revision());
          return true;
        },
        placeOrder: (ticker, side, amount, entry) => {
          const asset = assetByTicker(ticker);
          if (
            !asset ||
            (ticker === goldTicker && side === "buy") ||
            !Number.isFinite(amount) ||
            amount <= 0
          )
            return null;
          const wallet = active();
          const quote = orderQuote(asset, side, amount, entry);
          const existing = wallet.holdings.find((holding) => holding.ticker === ticker);
          if (
            quote.value < 1000 ||
            (side === "buy" && quote.total > wallet.cash) ||
            (side === "sell" && quote.units > (existing?.units ?? 0))
          )
            return null;
          const units = (existing?.units ?? 0) + quote.units * (side === "buy" ? 1 : -1);
          const cost =
            side === "buy"
              ? (existing?.cost ?? 0) + quote.total
              : existing
                ? Math.round((existing.cost * units) / existing.units)
                : 0;
          const holdings = wallet.holdings.filter((holding) => holding.ticker !== ticker);
          if (units > 0.00001)
            holdings.push({ ticker, units: Math.round(units * 1e4) / 1e4, cost });
          const transaction = {
            ...row(
              asset.name,
              side === "buy" ? -quote.total : quote.total,
              side === "buy" ? "Buy order" : "Sell order",
              "Orders",
            ),
            fee: quote.execution + quote.conversion,
            note: `${quote.units.toFixed(4)} shares`,
          };
          const notification = note(
            transaction.id,
            "Order executed",
            asset.name,
            `/app/payments/transaction/${transaction.id}`,
          );
          const { story, moneyProfiles } = get();
          const fundCompleted = side === "buy" && asset.kind === "ETFs";
          replace(
            {
              ...wallet,
              holdings,
              cash: wallet.cash + transaction.amount,
              history: [transaction, ...wallet.history],
              notifications: [notification, ...wallet.notifications],
            },
            {
              ...revision(),
              ...(fundCompleted
                ? {
                    moneyProfiles: {
                      ...moneyProfiles,
                      [story]: { ...moneyProfiles[story], fundOrderCompleted: true },
                    },
                  }
                : {}),
            },
          );
          return transaction;
        },
        buyGold: (amount) => {
          const wallet = active();
          const spread = goldSpread(amount);
          const total = amount + spread;
          if (!moneyIsValid(amount) || amount < goldMinimum || total > wallet.cash) return false;
          replace(
            {
              ...wallet,
              cash: wallet.cash - total,
              holdings: addGoldHolding(wallet.holdings, amount),
              history: [
                {
                  ...row("Gold purchase", -total, "Buy order", "Orders"),
                  fee: spread,
                  goldGrams: goldGrams(amount),
                },
                ...wallet.history,
              ],
            },
            revision(),
          );
          return true;
        },
        setGoldAllocation: (percent) => {
          const state = get();
          if (
            !goldAllocationOptions.includes(percent) ||
            (state.demoNow < demoDates.payday && state.preapprovals[state.story])
          )
            return false;
          replace({ ...active(), goldAllocation: percent }, revision());
          return true;
        },
        saveZakatPot: (amount, due) => {
          const wallet = active();
          const difference = amount - (wallet.zakatPot?.amount ?? 0);
          const parsed = Date.parse(due);
          if (
            !wallet.halalInvesting ||
            !moneyIsValid(amount) ||
            !amount ||
            difference > wallet.cash ||
            !/^\d{4}-\d{2}-\d{2}$/.test(due) ||
            !Number.isFinite(parsed) ||
            new Date(parsed).toISOString().slice(0, 10) !== due ||
            due < date()
          )
            return false;
          replace(
            {
              ...wallet,
              zakatPot: { amount, due },
              cash: wallet.cash - difference,
              history: difference
                ? [row("Zakat pot", difference, "Set aside", "Pots"), ...wallet.history]
                : wallet.history,
            },
            revision(),
          );
          return true;
        },
        send: (recipient, amount, rate, monthly, scheduled) => {
          const wallet = active();
          if (
            !moneyIsValid(amount) ||
            amount < 1000 ||
            amount + transferFee > wallet.cash ||
            !Number.isFinite(rate) ||
            rate <= 0
          )
            return null;
          const { transfer, transaction } = prepareTransfer(
            recipient,
            amount,
            rate,
            monthly,
            scheduled,
          );
          replace(
            {
              ...wallet,
              cash: wallet.cash - amount - transfer.fee,
              transfers: [transfer, ...wallet.transfers],
              recipients: wallet.recipients.map((item) =>
                item.id === recipient.id ? { ...item, last: amount } : item,
              ),
              history: [transaction, ...wallet.history],
            },
            revision(),
          );
          return transfer;
        },
        sendAani: (share) => {
          const next = sendAani(active(), share, date(), crypto.randomUUID());
          if (!next) return false;
          replace(next, revision());
          return true;
        },
        requestAani: (shares, source) => {
          const next = requestAani(active(), shares, date(), crypto.randomUUID(), source);
          if (!next) return false;
          replace(next, revision());
          return true;
        },
        resolveAani: (id, accept) => {
          const next = resolveAani(active(), id, accept, date());
          if (!next) return false;
          replace(next, revision());
          return true;
        },
        arrive: () => {
          const wallet = active();
          const pending = wallet.transfers.find((transfer) => !transfer.arrived);
          if (!pending) return false;
          const banner = note(
            pending.id,
            "Transfer arrived",
            `Paid out to ${pending.recipient.name}.`,
            `/app/payments/tracking/${pending.id}`,
          );
          replace(
            {
              ...wallet,
              transfers: wallet.transfers.map((transfer) =>
                transfer.id === pending.id ? { ...transfer, arrived: true } : transfer,
              ),
              history: wallet.history.map((item) =>
                item.id === pending.id ? { ...item, pending: false } : item,
              ),
              notifications: [banner, ...wallet.notifications],
            },
            { banner: get().notificationsEnabled ? banner : null },
          );
          return true;
        },
      };
    },
    {
      name: appSessionKey,
      version: 4,
      migrate: (persisted, version) => {
        const { wallets, date, ...rest } = persisted as Omit<Partial<Snapshot>, "wallets"> & {
          date?: string;
          wallets?: Record<Story, Wallet | LegacyWallet>;
        };
        const calendar = rest.calendar ?? initialCalendar();
        const demoNow =
          rest.demoNow ??
          demoMoments.find((moment) => moment.day === date)?.day ??
          demoDates.preview;
        const migrated =
          wallets &&
          (version === 0
            ? {
                arjun: migrateWallet(wallets.arjun as LegacyWallet),
                farah: migrateWallet(wallets.farah as LegacyWallet),
              }
            : (wallets as Record<Story, Wallet>));
        if (migrated) {
          for (const story of ["arjun", "farah"] as const) {
            if (!rest.calendar && migrated[story].salaryPosted)
              calendar[story].current = demoDates.payday;
            migrated[story] = migrateBigPayments(migrated[story], story);
            const snapshots = calendar[story].snapshots;
            for (const day of Object.keys(snapshots) as DemoDate[]) {
              const entry = snapshots[day];
              if (entry) snapshots[day] = migrateBigPayments(entry, story);
            }
          }
        }
        if (rest.moneyProfiles && version < 4) {
          for (const story of ["arjun", "farah"] as const) {
            const profile = rest.moneyProfiles[story];
            const defaults = newProfile(story).facts;
            if (profile?.saved) profile.saved.facts = { ...defaults, ...profile.saved.facts };
            if (profile?.draft) profile.draft.facts = { ...defaults, ...profile.draft.facts };
          }
        }
        return { ...rest, demoNow, calendar, ...(migrated ? { wallets: migrated } : {}) };
      },
      storage: createJSONStorage(() => sessionStorage),
      skipHydration: true,
      partialize: ({
        story,
        wallets,
        demoNow,
        calendar,
        preapprovals,
        moneyProfiles,
        lowerSalary,
        reduceMotion,
        reduceTransparency,
        hiddenAmounts,
        faceId,
        notificationsEnabled,
        passcodeConfigured,
        language,
      }) => ({
        story,
        wallets,
        demoNow,
        calendar,
        preapprovals,
        moneyProfiles,
        lowerSalary,
        reduceMotion,
        reduceTransparency,
        hiddenAmounts,
        faceId,
        notificationsEnabled,
        passcodeConfigured,
        language,
      }),
    },
  ),
);

export const useWallet = () => useAppStore((state) => state.wallets[state.story]);
