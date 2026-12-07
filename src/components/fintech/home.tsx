import { useCopy, useLanguage } from "@/i18n/language";
import { useCallback, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowDownLeft } from "@phosphor-icons/react/dist/csr/ArrowDownLeft";
import { ArrowUpRight } from "@phosphor-icons/react/dist/csr/ArrowUpRight";
import { Eye } from "@phosphor-icons/react/dist/csr/Eye";
import { EyeSlash } from "@phosphor-icons/react/dist/csr/EyeSlash";
import { MagnifyingGlass } from "@phosphor-icons/react/dist/csr/MagnifyingGlass";
import { useReducedMotion } from "framer-motion";
import * as motion from "framer-motion/m";
import {
  AmountText,
  Button,
  Group,
  IconButton,
  ListRow,
  Monogram,
  NavBar,
  SectionHeader,
  Sheet,
  Stepper,
} from "@/components/ui/app-kit";
import { potIds, potWhy, profiles, type SetAsideId } from "@/data/app-demo";
import { potNames, scenarios } from "@/data/scenarios";
import { holdingsValue, setAsideValue, useAppStore, useWallet, walletTotal } from "@/state/store";
import { demoDates } from "@/data/demo-month";
import { gregorianDate } from "@/lib/uae-dates";
import { AccountChart } from "./chart";
import { MidMonthCheck } from "./mid-month-check";
import { Action, DetailLine, Empty, Screen, TransactionRow } from "./shared";

export function Home() {
  const t = useCopy();
  const language = useLanguage();
  const story = useAppStore((state) => state.story);
  const demoNow = useAppStore((state) => state.demoNow);
  const signed = useAppStore((state) => state.preapprovals[state.story]);
  const hidden = useAppStore((state) => state.hiddenAmounts);
  const reduced = useAppStore((state) => state.reduceMotion);
  const systemReduced = useReducedMotion();
  const hide = useAppStore((state) => state.setPreferences);
  const wallet = useWallet();
  const queued = demoNow < demoDates.payday && Boolean(signed);
  const total = walletTotal(wallet);
  const daysUntilPayday = (Date.parse(demoDates.payday) - Date.parse(demoNow)) / 86_400_000;
  const [live, setLive] = useState<{ source: number; value: number }>();
  const updateLive = useCallback(
    (source: number, value: number) =>
      setLive((current) =>
        current?.source === source && current.value === value
          ? current
          : source === value
            ? undefined
            : { source, value },
      ),
    [],
  );
  const investmentValue = holdingsValue(wallet) + (live?.source === total ? live.value - total : 0);
  return (
    <main className="fs-page">
      <NavBar
        inbox
        leading={
          <IconButton label="Profile" to="/app/profile">
            <Monogram text={profiles[story].initials} neutral />
          </IconButton>
        }
      >
        <IconButton
          label="Search investments"
          to="/app/invest/search"
          state={{ searchOrigin: "/app/home" }}
        >
          <MagnifyingGlass aria-hidden="true" />
        </IconButton>
      </NavBar>
      <h1 className="sr-only">{t("Home")}</h1>
      <AccountChart
        value={total}
        movement={story === "arjun" ? 18240 : 28863}
        label="Total value"
        onLiveValue={updateLive}
        roll
        action={
          <IconButton
            label={hidden ? "Show amounts" : "Hide amounts"}
            onClick={() => hide({ hiddenAmounts: !hidden })}
          >
            {hidden ? <EyeSlash /> : <Eye />}
          </IconButton>
        }
      />
      <MidMonthCheck />
      <Group>
        <ListRow
          title="Available to spend"
          subtitle={
            wallet.halalInvesting
              ? t("Profit on cash (Islamic) · {rate} expected (Example)", {
                  rate: "\u20663.10%\u2069",
                })
              : undefined
          }
          trailing={<AmountText value={wallet.cash} roll />}
        />
        <ListRow
          title="Set aside"
          subtitle="Bills and Safety"
          trailing={<AmountText value={setAsideValue(wallet)} roll />}
        />
        <ListRow
          title="Investments"
          trailing={<AmountText value={investmentValue} roll />}
          to="/app/invest"
        />
      </Group>
      <div className="fs-actions">
        <Action to="/app/payments/add" secondary>
          <ArrowDownLeft className="fs-directional" size={18} /> {t("Add money")}
        </Action>
        <Action to="/app/payments/send" secondary>
          <ArrowUpRight className="fs-directional" size={18} /> {t("Send")}
        </Action>
      </div>
      <section className="fs-group">
        <SectionHeader>{t("Set aside pots")}</SectionHeader>
        <motion.ul
          className="fs-pots-grid"
          {...(!reduced && !systemReduced ? { layoutId: "allocation" } : {})}
        >
          {potIds.map((id) => (
            <motion.li key={id} {...(!reduced && !systemReduced ? { layoutId: `pot-${id}` } : {})}>
              <Link to="/app/home/pot/$pot" params={{ pot: id }}>
                <strong>{t(potNames[id])}</strong>
                <AmountText value={wallet.pots[id]} roll />
                <progress
                  aria-label={t("{name} target", { name: t(potNames[id]) })}
                  value={Math.min(wallet.pots[id], wallet.targets[id])}
                  max={wallet.targets[id] || 1}
                />
              </Link>
            </motion.li>
          ))}
          {wallet.bigPayments.map((payment) => (
            <motion.li
              key={payment.id}
              {...(!reduced && !systemReduced ? { layoutId: `pot-${payment.id}` } : {})}
            >
              <Link to="/app/payday/big-payments/$payment" params={{ payment: payment.id }}>
                <strong>{t(payment.name)}</strong>
                <AmountText value={payment.balance} roll />
                <progress
                  aria-label={t("{name} target", { name: t(payment.name) })}
                  value={Math.min(payment.balance, payment.amount)}
                  max={payment.amount}
                />
              </Link>
            </motion.li>
          ))}
        </motion.ul>
        <Action to="/app/payday/big-payments/add" secondary>
          {t("Add a big payment")}
        </Action>
      </section>
      {wallet.zakatPot && (
        <Group>
          <ListRow
            title="Zakat pot"
            subtitle={t("Due {date}", { date: gregorianDate(wallet.zakatPot.due, language) })}
            trailing={<AmountText value={wallet.zakatPot.amount} />}
            to={wallet.halalInvesting ? "/app/settings/zakat" : undefined}
          />
        </Group>
      )}
      <Group title="Payday">
        <ListRow
          title={
            wallet.approved
              ? "December plan approved"
              : wallet.planHeld
                ? "Plan on hold"
                : queued
                  ? t("Approved · runs {date}", {
                      date: gregorianDate(demoDates.payday, language, {
                        weekday: "short",
                        year: undefined,
                      }),
                    })
                  : wallet.salaryPosted
                    ? "Salary is available to spend"
                    : t("Payday in {days} days", { days: Math.max(0, daysUntilPayday) })
          }
          subtitle={
            wallet.approved ? (
              <>
                <AmountText value={scenarios[story].salary} /> {t("split")}
              </>
            ) : queued ? (
              "Nothing moves until your salary arrives."
            ) : wallet.salaryPosted ? (
              "Your plan is waiting for approval"
            ) : (
              "Plan ready to review"
            )
          }
          to={wallet.approved ? "/app/payday/done" : "/app/payday/preview"}
        />
        {queued && (
          <ListRow title="Cancel" onClick={() => useAppStore.getState().cancelPreapproval()} />
        )}
      </Group>
      <Group title="Recent">
        {wallet.history
          .filter((item) => item.kind !== "Pots")
          .slice(0, 4)
          .map((transaction) => (
            <TransactionRow key={transaction.id} transaction={transaction} />
          ))}
        <ListRow title="See all" to="/app/payments/transactions" />
      </Group>
    </main>
  );
}
export function PotDetail({ pot }: { pot: SetAsideId }) {
  const t = useCopy();
  const wallet = useWallet();
  const reduced = useAppStore((state) => state.reduceMotion);
  const systemReduced = useReducedMotion();
  const [destination, setDestination] = useState<SetAsideId | "cash">("cash");
  const [amount, setAmount] = useState(0);
  const [target, setTarget] = useState(wallet.targets[pot] / 100);
  const [sheet, setSheet] = useState<"move" | "target" | null>(null);
  const [notice, setNotice] = useState("");
  const history = wallet.history.filter((item) => item.pot === pot);
  return (
    <Screen title={potNames[pot]} back="/app/home">
      <motion.p
        className="fs-price-title"
        {...(!reduced && !systemReduced ? { layoutId: `pot-${pot}` } : {})}
      >
        <AmountText value={wallet.pots[pot]} roll />
      </motion.p>
      <dl>
        <DetailLine label="Target">
          <AmountText value={wallet.targets[pot]} />
        </DetailLine>
        <DetailLine label="For">{potWhy[pot]}</DetailLine>
      </dl>
      <div className="fs-actions">
        <Button
          onClick={() => {
            setAmount(0);
            setSheet("move");
          }}
        >
          {t("Move money")}
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            setTarget(wallet.targets[pot] / 100);
            setSheet("target");
          }}
        >
          {t("Edit target")}
        </Button>
      </div>
      <p role="status" className="fs-muted">
        {t(notice)}
      </p>
      <Group title="History">
        {history.map((item) => (
          <TransactionRow key={item.id} transaction={item} />
        ))}
      </Group>
      {!history.length && <Empty text="No movements in this pot." />}
      <Sheet
        title={sheet === "target" ? "Edit target" : "Move money"}
        open={sheet !== null}
        onOpenChange={(open) => {
          if (!open) setSheet(null);
        }}
      >
        {sheet === "target" ? (
          <>
            <Stepper
              label="Target in dirhams"
              value={target}
              min={0}
              max={100000}
              step={0.01}
              onChange={setTarget}
            />
            <Button
              onClick={() => {
                useAppStore.getState().updateWallet({
                  targets: { ...wallet.targets, [pot]: Math.round(target * 100) },
                });
                setSheet(null);
                setNotice("Target updated");
              }}
            >
              {t("Save target")}
            </Button>
          </>
        ) : (
          <>
            <label className="fs-field">
              {t("Destination")}
              <select
                value={destination}
                onChange={(event) => setDestination(event.target.value as SetAsideId | "cash")}
              >
                <option value="cash">{t("Cash")}</option>
                {potIds
                  .filter((id) => id !== pot)
                  .map((id) => (
                    <option key={id} value={id}>
                      {t(potNames[id])}
                    </option>
                  ))}
              </select>
            </label>
            <Stepper
              label="Amount in dirhams"
              value={amount}
              min={0}
              max={wallet.pots[pot] / 100}
              step={0.01}
              onChange={setAmount}
            />
            <Button
              disabled={!amount}
              onClick={() => {
                if (useAppStore.getState().move(pot, destination, Math.round(amount * 100))) {
                  setSheet(null);
                  setNotice("Money moved");
                }
              }}
            >
              {t("Move money")}
            </Button>
          </>
        )}
      </Sheet>
    </Screen>
  );
}
