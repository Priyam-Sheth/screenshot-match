import { useMemo, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { FaceDialog } from "@/components/layouts/app-device";
import { AmountText, Button, Group, Sheet, Switch } from "@/components/ui/app-kit";
import { useCopy, useLanguage } from "@/i18n/language";
import { goldPrice, goldTicker, gramLabel } from "@/lib/gold";
import { gregorianDate } from "@/lib/uae-dates";
import { useLivePrice } from "@/lib/use-live-price";
import { estimateZakat } from "@/lib/zakat";
import { orderValue, useAppStore, useWallet } from "@/state/store";
import { Action, DetailLine, NumberField, Screen } from "./shared";

const terms =
  "This is an estimate. Rules vary between schools of thought. Please confirm with a qualified scholar or the UAE Zakat Fund.";
const validAmount = (value: string) => /^\d{0,8}(\.\d{0,2})?$/.test(value);
const parseAmount = (value: string) => (validAmount(value) ? Math.round(Number(value) * 100) : 0);

export function ZakatEstimate() {
  const t = useCopy();
  const language = useLanguage();
  const wallet = useWallet();
  const day = useAppStore((state) => state.demoNow);
  const reduced = useAppStore((state) => state.reduceMotion);
  const systemReduced = useReducedMotion();
  const [excluded, setExcluded] = useState<string[]>([]);
  const [assets, setAssets] = useState("");
  const [debts, setDebts] = useState("");
  const [quote, setQuote] = useState<number | null>(null);
  const [due, setDue] = useState("");
  const [face, setFace] = useState(false);
  const [notice, setNotice] = useState("");
  const base = useMemo(() => ({ time: Date.parse(day), value: goldPrice }), [day]);
  const enabled = wallet.halalInvesting === true;
  const prices = useLivePrice(base, enabled && quote === null && !reduced && !systemReduced);
  const price = prices?.at(-1)?.value ?? goldPrice;
  const gold = wallet.holdings.find((item) => item.ticker === goldTicker);
  const goldValue = Math.round((gold?.units ?? 0) * price);
  const investments = wallet.holdings
    .filter((item) => item.ticker !== goldTicker)
    .reduce((sum, item) => sum + orderValue(item), wallet.managedBalance);
  const groups = [
    { key: "cash", label: "Cash", amount: wallet.cash, hint: "Cash available in your account." },
    {
      key: "safety",
      label: "Safety",
      amount: wallet.pots.safety,
      hint: "The balance in your emergency pot.",
    },
    {
      key: "bills",
      label: "Bills",
      amount: wallet.pots.bills,
      hint: "Exclude amounts you owe soon if you treat them as liabilities.",
    },
    ...wallet.bigPayments.map((item) => ({
      key: item.id,
      label: item.name,
      amount: item.balance,
      hint: "Exclude amounts you owe soon if you treat them as liabilities.",
    })),
    ...(wallet.zakatPot
      ? [
          {
            key: "zakat",
            label: "Zakat pot",
            amount: wallet.zakatPot.amount,
            hint: "Money still in your account, set aside for zakat.",
          },
        ]
      : []),
    {
      key: "invest",
      label: "Investments",
      amount: investments,
      hint: "The current value of your investments, excluding your gold holding.",
    },
    {
      key: "gold",
      label: "Gold",
      amount: goldValue,
      hint: t("{grams} g valued at the illustrative 24-karat price.", {
        grams: gramLabel(gold?.units ?? 0),
      }),
    },
  ];
  const values = groups.filter((item) => !excluded.includes(item.key)).map((item) => item.amount);
  const estimate = estimateZakat([...values, parseAmount(assets)], parseAmount(debts), price);
  const available = wallet.cash + (wallet.zakatPot?.amount ?? 0);

  if (!enabled)
    return (
      <Screen title="Zakat estimate" back="/app/settings/halal">
        <p>{t(terms)}</p>
        <Action to="/app/settings/halal">{t("Open Halal investing")}</Action>
      </Screen>
    );
  return (
    <Screen title="Zakat estimate" back="/app/settings/halal">
      <p className="fs-zakat-disclaimer fs-muted">{t(terms)}</p>
      <p>{t("Include the eligible wealth you held for a lunar year.")}</p>
      <Group title="Your assets">
        {groups.map(({ key, label, amount, hint }) => (
          <li key={key} className="fs-zakat-row">
            <div>
              <div className="fs-zakat-values">
                <strong>{t(label)}</strong>
                <AmountText value={amount} />
              </div>
              <p className="fs-muted" id={`zakat-hint-${key}`}>
                {t(hint)}
              </p>
            </div>
            <Switch
              aria-label={t("Include {name}", { name: t(label) })}
              aria-describedby={`zakat-hint-${key}`}
              checked={!excluded.includes(key)}
              onCheckedChange={(checked) =>
                setExcluded((current) =>
                  checked ? current.filter((value) => value !== key) : [...current, key],
                )
              }
            />
          </li>
        ))}
      </Group>
      <div className="fs-fields">
        <NumberField
          label="Other assets in dirhams"
          value={assets}
          setValue={setAssets}
          {...(!validAmount(assets)
            ? { error: "Enter a valid amount to two decimal places." }
            : {})}
        />
        <NumberField
          label="Debts in dirhams"
          value={debts}
          setValue={setDebts}
          {...(!validAmount(debts) ? { error: "Enter a valid amount to two decimal places." } : {})}
        />
        <p className="fs-muted">
          {t(
            "Count each debt once. If you excluded an owed pot, leave that same amount out of debts.",
          )}
        </p>
      </div>
      <dl className="fs-block">
        <DetailLine label="Nisab · Example">
          <bdi>{t("85 g")}</bdi> × <AmountText value={price} /> ={" "}
          <AmountText value={estimate.nisab} />
        </DetailLine>
        <DetailLine label="Eligible wealth">
          <AmountText value={estimate.eligible} />
        </DetailLine>
      </dl>
      <section className="fs-pace">
        <h2>{t(estimate.above ? "Above nisab" : "Below nisab")}</h2>
        <p className="fs-muted">
          {estimate.above ? (
            <>
              {t("Estimated zakat")} <AmountText value={estimate.amount} /> <bdi>(2.5%)</bdi>
            </>
          ) : (
            t("No zakat due on these assets")
          )}
        </p>
      </section>
      {wallet.zakatPot && (
        <dl className="fs-block">
          <DetailLine label="Zakat pot">
            <AmountText value={wallet.zakatPot.amount} />
          </DetailLine>
          <DetailLine label="Due date">{gregorianDate(wallet.zakatPot.due, language)}</DetailLine>
        </dl>
      )}
      {estimate.above && (
        <Button
          disabled={!validAmount(assets) || !validAmount(debts)}
          onClick={() => {
            setNotice("");
            setDue(wallet.zakatPot?.due ?? "");
            setQuote(estimate.amount);
          }}
        >
          {t("Set aside in a Zakat pot")}
        </Button>
      )}
      <p role="status" className="fs-muted">
        {t(notice)}
      </p>
      <Sheet
        title="Set aside in a Zakat pot"
        open={quote !== null && !face}
        onOpenChange={(open) => {
          if (!open && !face) setQuote(null);
        }}
        restoreFocus={!face}
      >
        {quote !== null && (
          <>
            <p className="fs-price-title">
              <AmountText value={quote} />
            </p>
            <label className="fs-field">
              {t("Due date")}
              <input
                type="date"
                dir="ltr"
                min={day}
                value={due}
                onChange={(event) => setDue(event.target.value)}
              />
            </label>
            {quote > available && (
              <p className="fs-error">{t("Add cash before setting this amount aside.")}</p>
            )}
            <Button disabled={!due || due < day || quote > available} onClick={() => setFace(true)}>
              {t("Confirm Zakat pot")}
            </Button>
            <p className="fs-muted">{t(terms)}</p>
          </>
        )}
      </Sheet>
      {face && (
        <FaceDialog
          onCancel={() => setFace(false)}
          onConfirm={() => {
            const saved = quote !== null && useAppStore.getState().saveZakatPot(quote, due);
            setNotice(saved ? "Zakat pot saved" : "Review the amount and due date.");
            setQuote(null);
            setFace(false);
          }}
        />
      )}
    </Screen>
  );
}
