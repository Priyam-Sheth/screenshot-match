import { lazy, Suspense, useState, type CSSProperties, type PointerEvent } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowDownLeft } from "@phosphor-icons/react/dist/csr/ArrowDownLeft";
import { ArrowUpRight } from "@phosphor-icons/react/dist/csr/ArrowUpRight";
import { CalendarCheck } from "@phosphor-icons/react/dist/csr/CalendarCheck";
import { ChartLineUp } from "@phosphor-icons/react/dist/csr/ChartLineUp";
import { Copy } from "@phosphor-icons/react/dist/csr/Copy";
import { DotsThree } from "@phosphor-icons/react/dist/csr/DotsThree";
import { Eye } from "@phosphor-icons/react/dist/csr/Eye";
import { EyeSlash } from "@phosphor-icons/react/dist/csr/EyeSlash";
import { GraduationCap } from "@phosphor-icons/react/dist/csr/GraduationCap";
import { HandHeart } from "@phosphor-icons/react/dist/csr/HandHeart";
import { House } from "@phosphor-icons/react/dist/csr/House";
import { MagnifyingGlass } from "@phosphor-icons/react/dist/csr/MagnifyingGlass";
import { Moon } from "@phosphor-icons/react/dist/csr/Moon";
import { PiggyBank } from "@phosphor-icons/react/dist/csr/PiggyBank";
import { Receipt } from "@phosphor-icons/react/dist/csr/Receipt";
import { ShieldCheck } from "@phosphor-icons/react/dist/csr/ShieldCheck";
import { Wallet } from "@phosphor-icons/react/dist/csr/Wallet";
import { CardTexture } from "@/components/foundation/card-front";
import {
  AmountText,
  Button,
  Group,
  IconButton,
  ListRow,
  Monogram,
  NavBar,
  Sheet,
} from "@/components/ui/app-kit";
import { potIds, profiles } from "@/data/app-demo";
import { defaultCardStyle } from "@/data/card-style";
import { demoDates } from "@/data/demo-month";
import { potNames } from "@/data/scenarios";
import { useCopy, useLanguage } from "@/i18n/language";
import { homeContext, type HomeContext } from "@/lib/home-context";
import { gregorianDate } from "@/lib/uae-dates";
import { estimateBudget } from "@/lib/money-profile/budget";
import { holdingsValue, setAsideValue, useAppStore, useWallet, walletTotal } from "@/state/store";
import { Sparkline } from "./sparkline";
import { Performance } from "./percent-display";
import { percentOf, rateText } from "@/lib/format/percent";
import { Action, CopyValue, TransactionRow } from "./shared";
import "./home.css";

const potIcons = { bills: Receipt, safety: ShieldCheck };
const MidMonthCheck = lazy(async () => ({
  default: (await import("./mid-month-check")).MidMonthCheck,
}));
const MoneyProfileCheck = lazy(() => import("./money-profile-check"));
const moreActions = [
  ["Card", "/app/payments/card"],
  ["Statements", "/app/profile/documents"],
  ["Big payments", "/app/payday/big-payments"],
  ["Invest", "/app/invest"],
  ["Gold", "/app/invest/asset/XAU"],
] as const;

function lightSweep(event: PointerEvent<HTMLElement>) {
  if (
    event.pointerType !== "mouse" ||
    document.documentElement.dataset["shellMotion"] === "reduced" ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty(
    "--home-light-x",
    `${((event.clientX - left) / width) * 100}%`,
  );
  event.currentTarget.style.setProperty(
    "--home-light-y",
    `${((event.clientY - top) / height) * 100}%`,
  );
}

function HomeStatus({ context }: { context: HomeContext }) {
  const t = useCopy();
  const language = useLanguage();
  let title;
  let action;
  switch (context.state) {
    case "held":
      title = t(
        context.lowerSalary
          ? "Salary lower than expected · review your plan"
          : "Plan on hold · review your plan",
      );
      action = <Link to="/app/payday/preview">{t("Review")}</Link>;
      break;
    case "recap":
      title = t("Your January in review");
      action = <Link to="/app/payday/recap">{t("Open")}</Link>;
      break;
    case "school":
    case "rent": {
      const rent = context.state === "rent";
      title =
        context.amount === undefined ? (
          t(rent ? "Rent cheque is due" : "School fees are due")
        ) : (
          <>
            {t(rent ? "Rent cheque cleared" : "Term 2 fees paid")} ·{" "}
            <AmountText value={context.amount} />
          </>
        );
      break;
    }
    case "mid-month":
      title = t(
        context.pace === "on-track"
          ? "Halfway check · on track"
          : context.pace
            ? "Halfway check · ahead of pace"
            : "Halfway check · review your spending",
      );
      break;
    case "signed":
      title = t("Approved · runs {date}", {
        date: gregorianDate(demoDates.payday, language, {
          weekday: "short",
          year: undefined,
        }).replace(",", ""),
      });
      action = (
        <button type="button" onClick={() => useAppStore.getState().cancelPreapproval()}>
          {t("Cancel")}
        </button>
      );
      break;
    case "paid":
      title = t("Salary landed · plan done");
      action = <Link to="/app/payday/done">{t("View")}</Link>;
      break;
    case "review":
      title = t("Salary landed · review your plan");
      action = <Link to="/app/payday/preview">{t("Review")}</Link>;
      break;
    case "countdown":
      title = t("Payday in {days} days", { days: context.days });
      break;
    case "preview":
      title = t("Plan ready · payday in {days} days", { days: context.days });
      action = <Link to="/app/payday/preview">{t("Review")}</Link>;
      break;
  }
  return (
    <div aria-live="polite">
      <section className="fs-home-status" data-home-context={context.state} key={context.state}>
        <CalendarCheck size={23} aria-hidden="true" />
        <h2>{title}</h2>
        {action}
      </section>
    </div>
  );
}

function PotProgress({
  amount,
  target,
  label,
  hidden,
}: {
  amount: number;
  target: number;
  label: string;
  hidden: boolean;
}) {
  if (hidden) return null;
  const max = Math.max(1, target);
  const value = Math.min(amount, max);
  return (
    <>
      <small aria-hidden="true">
        <bdi dir="ltr">{rateText(percentOf(value, max))}</bdi>
      </small>
      <div className="fs-home-pot-track">
        <progress className="sr-only" aria-label={label} value={value} max={max} />
        <span aria-hidden="true" style={{ "--home-pot-fill": value / max } as CSSProperties} />
      </div>
    </>
  );
}

export function Home() {
  const t = useCopy();
  const language = useLanguage();
  const story = useAppStore((state) => state.story);
  const day = useAppStore((state) => state.demoNow);
  const signed = useAppStore((state) => Boolean(state.preapprovals[state.story]));
  const moneyProfile = useAppStore((state) => state.moneyProfiles[state.story]);
  const savedAnswers = moneyProfile?.saved;
  const budget =
    savedAnswers?.budget && savedAnswers.budgetDay
      ? estimateBudget(savedAnswers.facts, savedAnswers.budget, savedAnswers.budgetDay)
      : undefined;
  const profileCheck = useAppStore((state) => state.moneyProfiles[state.story]?.check);
  const hidden = useAppStore((state) => state.hiddenAmounts);
  const setPreferences = useAppStore((state) => state.setPreferences);
  const wallet = useWallet();
  const [more, setMore] = useState(false);
  const { initials, iban } = profiles[story];
  const appearance = wallet.card.style ?? defaultCardStyle(story);
  const mask = `${iban.slice(0, 4)} •••• ${iban.slice(-4)}`;
  const investmentValue = holdingsValue(wallet);
  const context = homeContext(story, wallet, day, signed);
  const todayChange = story === "arjun" ? 18240 : 28863;
  return (
    <main className="fs-page fs-home">
      <div className="fs-home-first">
        <section className="fs-home-header" data-finish={appearance} onPointerMove={lightSweep}>
          <div className="fs-home-material" aria-hidden="true">
            <CardTexture appearance={appearance} priority />
          </div>
          <NavBar
            inbox
            leading={
              <IconButton label={t("{initials} · Profile", { initials })} to="/app/profile">
                <Monogram text={initials} neutral />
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
          <div className="fs-home-balance">
            <h1>{t("Total balance")}</h1>
            <div className="fs-balance-line">
              <p className="fs-price-title">
                <AmountText value={walletTotal(wallet)} roll />
              </p>
              <IconButton
                label={hidden ? "Show amounts" : "Hide amounts"}
                onClick={() => setPreferences({ hiddenAmounts: !hidden })}
              >
                {hidden ? <EyeSlash /> : <Eye />}
              </IconButton>
            </div>
            <p className="fs-home-movement">
              <Performance
                amount={todayChange}
                base={walletTotal(wallet) - todayChange}
                period="Today"
                roll
              />
            </p>
            <div className="fs-home-account">
              <div>
                {t("Personal · Dirham account")} · <bdi dir="ltr">{mask}</bdi>
              </div>
              <CopyValue
                value={mask}
                label="Copy masked IBAN"
                icon={<Copy size={18} aria-hidden="true" />}
              />
            </div>
          </div>
        </section>
        <nav className="fs-home-actions" aria-label={t("Quick actions")}>
          <Link to="/app/payments/add">
            <span>
              <ArrowDownLeft className="fs-directional" aria-hidden="true" />
            </span>
            {t("Add money")}
          </Link>
          <Link to="/app/payments/send">
            <span>
              <ArrowUpRight className="fs-directional" aria-hidden="true" />
            </span>
            {t("Send")}
          </Link>
          <Link to="/app/payday">
            <span>
              <CalendarCheck aria-hidden="true" />
            </span>
            {t("Payday")}
          </Link>
          <Sheet
            title="More"
            open={more}
            onOpenChange={setMore}
            trigger={
              <button type="button">
                <span>
                  <DotsThree weight="bold" aria-hidden="true" />
                </span>
                {t("More")}
              </button>
            }
          >
            <Group>
              {moreActions.map(([label, to]) => (
                <ListRow key={label} title={label} to={to} onClick={() => setMore(false)} />
              ))}
              {wallet.halalInvesting && (
                <ListRow title="Zakat" to="/app/settings/zakat" onClick={() => setMore(false)} />
              )}
              <ListRow title="Help" to="/app/profile/help" onClick={() => setMore(false)} />
            </Group>
          </Sheet>
        </nav>
        {profileCheck ? (
          <div aria-live="polite">
            <Suspense fallback={<HomeStatus context={context} />}>
              <MoneyProfileCheck />
            </Suspense>
          </div>
        ) : (
          <HomeStatus context={context} />
        )}
      </div>
      <div className="fs-home-details">
        <h2 className="fs-home-invest-heading">{t("Start investing")}</h2>
        <div className="fs-actions">
          <Action to="/app/invest" secondary>
            Invest on your own
          </Action>
          <Button asChild>
            <Link
              to="/app/profile/money-profile"
              search={{ consent: !moneyProfile?.resumeAt && !savedAnswers }}
            >
              {t(
                moneyProfile?.resumeAt
                  ? "Resume questionnaire"
                  : savedAnswers
                    ? "View your investing profile"
                    : "Get investing guidance",
              )}
            </Link>
          </Button>
        </div>
        {moneyProfile?.investmentDecision === "later" && moneyProfile.saved && (
          <Group>
            <ListRow
              title="Profile saved"
              subtitle={t(
                "You can explore later. Find updates based on your profile in Notifications.",
              )}
              to="/app/notifications"
            />
            {budget && (
              <ListRow
                title="Your saved budget"
                subtitle={
                  <>
                    {t("Estimated expenses")}
                    {" · "}
                    <AmountText value={budget.current.expenses} />
                  </>
                }
                to="/app/profile/money-profile"
              />
            )}
          </Group>
        )}
        <Group title="Where your money is">
          <ListRow
            title="Available to spend"
            subtitle={
              wallet.halalInvesting ? (
                <>
                  {t("Illustrative Islamic cash profit · {rate} expected", {
                    rate: `\u20663.10%\u2069 ${t("per year")}`,
                  })}{" "}
                  · <AmountText value={Math.round(wallet.cash * 0.031)} />
                </>
              ) : undefined
            }
            leading={<Wallet aria-hidden="true" />}
            trailing={<AmountText value={wallet.cash} roll />}
          />
          <ListRow
            title="In your pots"
            leading={<PiggyBank aria-hidden="true" />}
            trailing={<AmountText value={setAsideValue(wallet)} roll />}
          />
          <ListRow
            title="Investments"
            leading={<ChartLineUp aria-hidden="true" />}
            to="/app/invest"
            trailing={
              <div className="fs-home-investment">
                <Sparkline seed="home-investments" value={investmentValue} movement={6291} />
                <span className="fs-market-amounts">
                  <AmountText value={investmentValue} roll />
                  <Performance amount={6291} base={investmentValue - 6291} period="Today" />
                </span>
              </div>
            }
          />
        </Group>
        <p className="fs-muted fs-home-equation">{t("= Total balance")}</p>
        <section className="fs-group" aria-labelledby="home-pots">
          <h2 className="fs-section-title" id="home-pots">
            {t("Your pots")}
          </h2>
          <ul className="fs-pots-grid">
            {potIds.map((id) => {
              const Icon = potIcons[id];
              return (
                <li key={id}>
                  <Link to="/app/home/pot/$pot" params={{ pot: id }}>
                    <Icon size={20} aria-hidden="true" />
                    <strong>{t(potNames[id])}</strong>
                    <AmountText value={wallet.pots[id]} roll />
                    <PotProgress
                      amount={wallet.pots[id]}
                      target={wallet.targets[id]}
                      label={t("{name} target", { name: t(potNames[id]) })}
                      hidden={hidden}
                    />
                  </Link>
                </li>
              );
            })}
            {wallet.bigPayments.map((payment) => {
              const Icon =
                payment.kind === "rent"
                  ? House
                  : payment.kind === "school"
                    ? GraduationCap
                    : payment.kind === "eid"
                      ? Moon
                      : Receipt;
              return (
                <li key={payment.id}>
                  <Link to="/app/payday/big-payments/$payment" params={{ payment: payment.id }}>
                    <Icon
                      className={payment.kind === "eid" ? "fs-eid-icon" : undefined}
                      size={20}
                      aria-hidden="true"
                    />
                    <strong>{t(payment.name)}</strong>
                    <AmountText value={payment.balance} roll />
                    <PotProgress
                      amount={payment.balance}
                      target={payment.amount}
                      label={t("{name} target", { name: t(payment.name) })}
                      hidden={hidden}
                    />
                  </Link>
                </li>
              );
            })}
            {wallet.zakatPot && (
              <li>
                <Link to="/app/settings/zakat">
                  <HandHeart size={20} aria-hidden="true" />
                  <strong>{t("Zakat pot")}</strong>
                  <AmountText value={wallet.zakatPot.amount} roll />
                  <PotProgress
                    amount={wallet.zakatPot.amount}
                    target={wallet.zakatPot.amount}
                    label={t("Zakat pot")}
                    hidden={hidden}
                  />
                  <small>
                    {t("Due {date}", { date: gregorianDate(wallet.zakatPot.due, language) })}
                  </small>
                </Link>
              </li>
            )}
          </ul>
          <Link className="fs-home-inline-link" to="/app/payday/big-payments/add">
            {t("Add a big payment")}
          </Link>
        </section>
        <Group title="Recent activity">
          {wallet.history
            .filter((item) => item.kind !== "Pots")
            .slice(0, 4)
            .map((transaction) => (
              <TransactionRow key={transaction.id} transaction={transaction} />
            ))}
          <ListRow title="See all" to="/app/payments/transactions" />
        </Group>
        {wallet.approved && !wallet.halfwayDismissed && (
          <Suspense fallback={null}>
            <MidMonthCheck />
          </Suspense>
        )}
      </div>
    </main>
  );
}
