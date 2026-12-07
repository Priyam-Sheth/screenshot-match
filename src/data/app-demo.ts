import { scenarios, type PotId, type Story } from "./scenarios";
import { demoIdentities } from "./uae-identity";
import { shiftDay } from "@/lib/uae-dates";
import { seedBigPayments } from "@/lib/big-payments";
import { goldPrice } from "@/lib/gold";

export type AssetKind = "Stocks" | "ETFs" | "Gold";
type Instrument = readonly [
  ticker: string,
  name: string,
  kind: AssetKind,
  currency: "AED" | "USD",
  price: number,
  halal?: boolean,
];
const instruments: readonly Instrument[] = [
  ["ISAC", "iShares MSCI World", "ETFs", "USD", 9237],
  ["ISWD", "Sharia-screened global ETF", "ETFs", "USD", 5743, true],
  ["AAPL", "Apple", "Stocks", "USD", 27431, true],
  ["EMAAR", "Emaar Properties", "Stocks", "AED", 942, true],
  ["XAU", "Gold per gram", "Gold", "AED", goldPrice, true],
  ["VOO", "Vanguard S&P 500", "ETFs", "USD", 61873],
  ["MSFT", "Microsoft", "Stocks", "USD", 48621],
  ["NVDA", "NVIDIA", "Stocks", "USD", 18642],
  ["AMZN", "Amazon", "Stocks", "USD", 23196],
  ["GOOGL", "Alphabet", "Stocks", "USD", 29274],
  ["TSLA", "Tesla", "Stocks", "USD", 42918],
  ["META", "Meta Platforms", "Stocks", "USD", 67108],
  ["AVGO", "Broadcom", "Stocks", "USD", 37632],
  ["AMD", "Advanced Micro Devices", "Stocks", "USD", 21987],
  ["INTC", "Intel", "Stocks", "USD", 3961],
  ["ORCL", "Oracle", "Stocks", "USD", 20972],
  ["ADBE", "Adobe", "Stocks", "USD", 33726],
  ["NFLX", "Netflix", "Stocks", "USD", 10786],
  ["COST", "Costco Wholesale", "Stocks", "USD", 95137],
  ["V", "Visa", "Stocks", "USD", 35183],
  ["MA", "Mastercard", "Stocks", "USD", 57241],
  ["DEWA", "Dubai Electricity and Water Authority", "Stocks", "AED", 257],
  ["SALIK", "Salik", "Stocks", "AED", 574],
  ["DIB", "Dubai Islamic Bank", "Stocks", "AED", 816],
  ["ADNOCGAS", "ADNOC Gas", "Stocks", "AED", 321],
  ["ADNOCDIST", "ADNOC Distribution", "Stocks", "AED", 368],
  ["ALDAR", "Aldar Properties", "Stocks", "AED", 834],
  ["AIRARABIA", "Air Arabia", "Stocks", "AED", 413],
  ["DU", "Emirates Integrated Telecommunications", "Stocks", "AED", 929],
  ["FAB", "First Abu Dhabi Bank", "Stocks", "AED", 1783],
  ["ENBD", "Emirates NBD", "Stocks", "AED", 2467],
  ["QQQ", "Invesco Nasdaq 100", "ETFs", "USD", 62258],
  ["VTI", "Vanguard Total Stock Market", "ETFs", "USD", 33284],
  ["VXUS", "Vanguard Total International Stock", "ETFs", "USD", 7364],
  ["BND", "Vanguard Total Bond Market", "ETFs", "USD", 7452],
  ["SPSK", "Global Sukuk ETF", "ETFs", "USD", 1829, true],
  ["SPUS", "Sharia-screened US equity ETF", "ETFs", "USD", 4861, true],
  ["GLD", "SPDR Gold Shares", "Gold", "USD", 39174],
  ["IAU", "iShares Gold Trust", "Gold", "USD", 8176],
  ["VWO", "Vanguard Emerging Markets", "ETFs", "USD", 5362],
];

export const assets = instruments.map(([ticker, name, kind, currency, price, halal], index) => ({
  ticker,
  name,
  kind,
  currency,
  price,
  halal: Boolean(halal),
  exchange:
    ticker === "XAU"
      ? "Spot gold"
      : currency === "AED"
        ? ["ADNOCGAS", "ADNOCDIST", "ALDAR", "FAB"].includes(ticker)
          ? "ADX"
          : "DFM"
        : kind === "ETFs" || kind === "Gold"
          ? "NYSE Arca"
          : ["V", "MA", "ORCL"].includes(ticker)
            ? "NYSE"
            : "Nasdaq",
  change: (index % 5 === 3 ? -1 : 1) * (0.32 + ((index * 47 + 152) % 418) / 100),
  annualCost: kind === "Stocks" ? 0 : ticker === "ISWD" ? 0.3 : 0.2,
}));
export type Asset = (typeof assets)[number];
export const assetByTicker = (ticker: string) => assets.find((asset) => asset.ticker === ticker);
export const usdToAed = 3.6725;
export const aedPrice = (asset: Asset) => asset.price * (asset.currency === "USD" ? usdToAed : 1);
export const potIds = ["bills", "safety"] as const;
export type SetAsideId = (typeof potIds)[number];
export const planPartIds = ["bills", "family", "safety", "grow"] as const;
export const planPartTones = ["#151515", "#535b62", "#7d776d", "#8d9a8b", "#b2b2b2", "#d0d0d0"];
export type PlanPartId = (typeof planPartIds)[number];
export type PlanParts = Record<PlanPartId, number>;
export const planPartNames: Record<PlanPartId, string> = {
  bills: "Bills",
  family: "Family",
  safety: "Safety",
  grow: "Grow",
};
export const planPartWhy: Record<PlanPartId, string> = {
  bills: "Upcoming bills",
  family: "Transfer to your saved recipient",
  safety: "3 months of essentials",
  grow: "Investment into your linked portfolio",
};
export const potWhy = { bills: planPartWhy.bills, safety: planPartWhy.safety };
export function initialPlan(story: Story): PlanParts {
  const { bills, home, safety, grow } = scenarios[story].pots;
  return { bills, family: home, safety, grow };
}

const merchants = [
  ["Carrefour", "Groceries", "CF", 130, "CARREFOUR MOE DUBAI AE", 18742],
  ["Spinneys", "Groceries", "SP", 98, "SPINNEYS UMM SUQEIM DUBAI AE", 14863],
  ["Talabat", "Dining", "T", 32, "TALABAT UAE DUBAI AE", 6825],
  ["Careem", "Transport", "C", 160, "CAREEM RIDES DUBAI AE", 4837],
  ["Noon", "Shopping", "N", 62, "NOON.COM DUBAI AE", 9636],
  ["ENOC", "Transport", "E", 150, "ENOC STATION 1032 DUBAI AE", 12547],
  ["Salik", "Transport", "S", 192, "SALIK TOLL DUBAI AE", 400],
  ["DEWA", "Utilities", "D", 83, "DEWA BILL PAYMENT DUBAI AE", 37652],
  ["du", "Utilities", "DU", 196, "DU POSTPAID DUBAI AE", 21052],
  ["Etisalat by e&", "Utilities", "E&", 126, "ETISALAT AUTOPAY ABU DHABI AE", 22841],
  ["Dubizzle", "Shopping", "DZ", 4, "DUBIZZLE AE DUBAI", 3900],
  ["VOX Cinemas", "Entertainment", "VX", 222, "VOX CINEMAS MOE DUBAI AE", 8460],
  ["Starbucks Dubai Mall", "Dining", "SB", 136, "STARBUCKS DUBAI MALL AE", 2518],
  ["Kibsons", "Groceries", "K", 73, "KIBSONS ONLINE DUBAI AE", 16492],
] as const;

export type Transaction = {
  id: string;
  date: string;
  time: string;
  title: string;
  category: string;
  monogram: string;
  hue: number;
  descriptor: string;
  amount: number;
  kind: "Card" | "Transfers" | "Orders" | "Pots";
  pending?: boolean;
  pot?: PotId;
  paymentPot?: string;
  paymentDue?: string;
  rate?: number;
  fee?: number;
  goldGrams?: number;
  note?: string;
};
export const demoStart = "2026-12-24";
export function offsetDate(offset: number, from = demoStart): string {
  return shiftDay(from, offset);
}
export function demoHistory(story: Story): Transaction[] {
  const rows: Transaction[] = [];
  function card(index: number, offset: number, cycle: number) {
    const [title, category, monogram, hue, descriptor, base] = merchants[index]!;
    rows.push({
      id: `card-${index}-${offset}-${cycle}`,
      title,
      category,
      monogram,
      hue,
      descriptor,
      date: offsetDate(-offset),
      time: ["2:41 PM", "10:18 AM", "6:24 PM", "8:03 AM"][cycle % 4]!,
      amount: -(base + (index === 6 ? 0 : (cycle * 713) % 2400)),
      kind: "Card",
    });
  }
  for (let week = 0; week < 14; week++) {
    card(week % 3 === 0 ? 13 : week % 2, week * 7, week);
    card(6, week * 7 + 1, week);
    card(6, week * 7 + 3, week);
    card(6, week * 7 + 5, week);
    card([12, 4, 2, 3, 5, 11, 10][week % 7]!, week * 7 + 2, week);
  }
  for (const month of ["09", "10", "11", "12"]) {
    rows.push({
      id: `dewa-${month}`,
      date: `2026-${month}-18`,
      time: "8:03 AM",
      title: "DEWA",
      category: "Utilities",
      monogram: "D",
      hue: 83,
      descriptor: "DEWA BILL PAYMENT DUBAI AE",
      amount: -37652 - Number(month) * 89,
      kind: "Card",
    });
    card(story === "arjun" ? 8 : 9, (12 - Number(month)) * 30 + 7, Number(month));
    if (month !== "12") rows.push(salaryTransaction(story, `2026-${month}-28`));
  }
  for (const payment of seedBigPayments(story)) {
    for (const cleared of payment.cleared)
      rows.push({
        id: `cleared-${payment.id}-${cleared.day}`,
        date: cleared.day,
        time: "10:18 AM",
        title: payment.name,
        category: payment.kind === "rent" ? "Housing" : "Education",
        monogram: payment.name.slice(0, 2).toUpperCase(),
        hue: 42,
        descriptor: payment.payee,
        amount: -cleared.amount,
        kind: "Transfers",
        paymentPot: payment.id,
      });
  }
  return rows.sort((a, b) => b.date.localeCompare(a.date));
}
export function salaryTransaction(story: Story, date: string): Transaction {
  const title = `Salary (WPS) · ${demoIdentities[story].employer}`;
  return {
    id: `salary-${date}`,
    date,
    time: "9:41 AM",
    title,
    category: "WPS transfer",
    monogram: "W",
    hue: 150,
    descriptor: "WPS SALARY CREDIT",
    amount: scenarios[story].salary,
    kind: "Transfers",
  };
}

export type Recipient = {
  id: string;
  name: string;
  relationship: string;
  city: string;
  currency: "INR" | "PKR";
  last: number;
};
export const demoRecipients: Record<Story, Recipient[]> = {
  arjun: [
    {
      id: "mum",
      name: "Meera Menon",
      relationship: "Mum",
      city: "Kochi, India",
      currency: "INR",
      last: 147325,
    },
  ],
  farah: [
    {
      id: "mum",
      name: "Samina Khan",
      relationship: "Mum",
      city: "Lahore, Pakistan",
      currency: "PKR",
      last: 187450,
    },
  ],
};
export const currencyRates = { INR: 25.3, PKR: 75.3189 } as const;
export const banks = [
  "Emirates NBD",
  "ADCB",
  "FAB",
  "Mashreq",
  "Dubai Islamic Bank",
  "ENBD X",
] as const;
export const profiles = {
  arjun: {
    name: "Arjun Menon",
    initials: "AM",
    card: "4417",
    iban: "AE070331234567890001234",
    address: "Al Barsha, Dubai, UAE",
  },
  farah: {
    name: "Farah Khan",
    initials: "FK",
    card: "6923",
    iban: "AE110261725934860012639",
    address: "Mirdif, Dubai, UAE",
  },
} as const;
