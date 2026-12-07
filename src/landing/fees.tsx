import { Fingerprint } from "@phosphor-icons/react/dist/csr/Fingerprint";
import { Bank as Landmark } from "@phosphor-icons/react/dist/csr/Bank";
import { ListChecks } from "@phosphor-icons/react/dist/csr/ListChecks";
import { ShieldCheck } from "@phosphor-icons/react/dist/csr/ShieldCheck";
import { calculateFees, exampleFeeRates } from "@/data/scenarios";
import { transferFee } from "@/state/payday-plan";
import { goldSpread } from "@/lib/gold";
import type { LandingLocale } from "./copy";
import { LandingMoney } from "./money";
import "./fees.css";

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

const icons = [Landmark, ShieldCheck, Fingerprint, ListChecks];
export const cmaRegister = "https://uaecma.gov.ae/en/open-data/licensed-companies";

const copy = {
  en: {
    title: "Every fee in dirhams. Nothing moves without you.",
    investing: "Investing",
    receipt: "Example receipt",
    order: "Order fee",
    fx: "Currency conversion",
    fund: "Fund cost for one month",
    fundYear: "Fund cost per year",
    total: "Estimated total",
    example: "Example",
    table: "Example values",
    charge: "Fee",
    value: "Amount",
    plan: "Payday plan",
    aani: "Aani",
    family: "Money home",
    gold: "Gold price difference",
    on: "On a gold order of",
    source: "Source: Prototype fees in the app",
    trust: [
      ["CMA licence pending.", "Check the register at launch."],
      ["Your investments are held in your name", "by a regulated custodian."],
      ["Face ID,", "plus limits you set yourself."],
      ["Every plan waits", "for your approval."],
    ],
  },
  ar: {
    title: "كل الرسوم بالدرهم. وموافقتك تسبق كل حركة.",
    investing: "استثمار",
    receipt: "إيصال توضيحي",
    order: "رسم تنفيذ الأمر",
    fx: "تحويل العملة",
    fund: "تكلفة الصندوق لشهر واحد",
    fundYear: "تكلفة الصندوق سنويًا",
    total: "الإجمالي التقريبي",
    example: "مثال",
    table: "مبالغ توضيحية",
    charge: "الرسم",
    value: "المبلغ",
    plan: "خطة يوم الراتب",
    aani: "آني",
    family: "التحويل للعائلة",
    gold: "فرق سعر الذهب",
    on: "لطلب شراء ذهب بقيمة",
    source: "المصدر: رسوم النموذج التوضيحي",
    trust: [
      ["ترخيص هيئة سوق المال قيد الإصدار.", "راجع السجل عند الإطلاق."],
      ["تُحفظ استثماراتك باسمك", "لدى أمين حفظ مرخّص."],
      ["بصمة الوجه،", "وحدود تضبطها بنفسك."],
      ["تنتظر كل خطة", "موافقتك."],
    ],
  },
} as const;

export function Fees({ locale }: { locale: LandingLocale }) {
  const text = copy[locale];
  const amounts = receiptAmounts();
  const feeRows = [
    { label: text.plan, amount: 0 },
    { label: text.aani, amount: 0 },
    { label: text.family, amount: transferFee },
    { label: text.gold, amount: goldSpread(receiptInvestment) },
  ];
  return (
    <section
      id="fees"
      className="landing-section landing-fees"
      aria-labelledby="landing-fees-title"
    >
      <div className="landing-wrap">
        <h2 id="landing-fees-title">{text.title}</h2>
        <div className="landing-fees-grid">
          <div>
            <div className="landing-receipt">
              <p className="landing-source">{text.receipt}</p>
              <h3>
                {text.investing} <LandingMoney locale={locale} value={receiptInvestment} />
              </h3>
              <dl className="landing-plan-values">
                <div>
                  <dt>{text.order}</dt>
                  <dd>
                    <LandingMoney locale={locale} value={amounts.order} decimals />
                  </dd>
                </div>
                <div>
                  <dt>{text.fx}</dt>
                  <dd>
                    <LandingMoney locale={locale} value={amounts.conversion} decimals />
                  </dd>
                </div>
                <div>
                  <dt>
                    {text.fund}
                    <small className="landing-source">
                      {text.fundYear}{" "}
                      <LandingMoney locale={locale} value={amounts.annualFund} decimals />
                    </small>
                  </dt>
                  <dd>
                    <LandingMoney locale={locale} value={amounts.monthlyFund} decimals />
                  </dd>
                </div>
                <div className="landing-receipt-total">
                  <dt>
                    {text.total} <small>{text.example}</small>
                  </dt>
                  <dd>
                    ≈ <LandingMoney locale={locale} value={amounts.total} roll />
                  </dd>
                </div>
              </dl>
              <p className="landing-source">{text.source}</p>
            </div>
            <table className="landing-fee-table">
              <caption>{text.table}</caption>
              <thead>
                <tr>
                  <th scope="col">{text.charge}</th>
                  <th scope="col">{text.value}</th>
                </tr>
              </thead>
              <tbody>
                {feeRows.map(({ label, amount }, index) => (
                  <tr key={label}>
                    <th scope="row">
                      {label}
                      {index === 3 && (
                        <small className="landing-source">
                          {text.on} <LandingMoney locale={locale} value={receiptInvestment} />
                        </small>
                      )}
                    </th>
                    <td>
                      <LandingMoney locale={locale} value={amount} decimals />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="landing-source">{text.source}</p>
          </div>
          <ul className="landing-trust-rows">
            {text.trust.map(([lead, rest], index) => {
              const Icon = icons[index]!;
              return (
                <li key={lead}>
                  <Icon size={28} aria-hidden="true" />
                  <p>
                    <strong>{lead}</strong> {index === 0 ? <a href={cmaRegister}>{rest}</a> : rest}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
