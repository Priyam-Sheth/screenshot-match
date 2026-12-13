import { useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Buildings } from "@phosphor-icons/react/dist/csr/Buildings";
import { ChartLineUp } from "@phosphor-icons/react/dist/csr/ChartLineUp";
import { SquaresFour } from "@phosphor-icons/react/dist/csr/SquaresFour";
import { House } from "@phosphor-icons/react/dist/csr/House";
import { Sparkle } from "@phosphor-icons/react/dist/csr/Sparkle";
import { UserCircle } from "@phosphor-icons/react/dist/csr/UserCircle";
import { CheckCircle } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { AmountText, Button, Monogram } from "@/components/ui/app-kit";
import { useCopy } from "@/i18n/language";
import type { investingSteps, MoneyProfile } from "@/lib/money-profile/rules";
import { useAppStore } from "@/state/store";
import { StarterPortfolio } from "./money-profile-guidance";
import { InvestmentChat } from "./money-profile-chat";
import { ProMarketDesk } from "./money-profile-pro";
import { PropertyCatalog } from "./money-profile-property";
import { Action, Screen } from "./shared";

type NextStep = (typeof investingSteps)[number];
const root = "/app/profile/money-profile";
const managers = [
  {
    id: "mariam",
    name: "Mariam A.",
    initials: "MA",
    detail: "I help clients build long-term plans and explain how their positions fit their goals.",
  },
  {
    id: "omar",
    name: "Omar R.",
    initials: "OR",
    detail:
      "I work with clients exploring shares and property, with a focus on understanding each position.",
  },
] as const;
const supportOptions = [
  {
    id: "ai",
    title: "AI support",
    detail: "Chat with AI about investments and build a draft portfolio at your own pace.",
    icon: Sparkle,
  },
  {
    id: "professional",
    title: "Professional support",
    detail: "Browse example adviser profiles and choose who you’d like to speak with.",
    icon: UserCircle,
  },
  {
    id: "both",
    title: "AI + Analyst Views",
    detail:
      "Chat with AI and explore what analysts are saying, including ratings and upcoming events.",
    icon: SquaresFour,
  },
] as const;

export function InvestingNext({ step, profile }: { step: NextStep; profile: MoneyProfile }) {
  const t = useCopy();
  const navigate = useNavigate();
  const put = useAppStore((state) => state.patchMoneyProfile);
  const [selected, setSelected] = useState(profile.demoManager);
  const carousel = useRef<HTMLFieldSetElement>(null);
  const go = (profileStep: NextStep) =>
    void navigate({
      to: "/app/profile/money-profile/$profileStep",
      params: { profileStep },
    });
  const later = () => {
    put({ investmentDecision: "later" });
    void navigate({ to: "/app/home" });
  };
  const requestContact = (id: string) => {
    put({ ongoingSupport: "professional", demoManager: id });
    go("manager-contact");
  };
  if (step === "starter-portfolio" && profile.saved)
    return <StarterPortfolio answers={profile.saved} />;
  if (step === "workspace") return <ProMarketDesk />;
  if (step === "ai-brief" || step === "analyst-desk")
    return <InvestmentChat analyst={step === "analyst-desk"} />;
  if (step === "invest-modes")
    return (
      <Screen
        title="Invest your way"
        back={root + "/main-need"}
        className="money-profile-screen investment-next"
      >
        <Link to={root + "/workspace"} className="investment-tile invest-mode-primary">
          <ChartLineUp size={24} aria-hidden="true" />
          <strong>{t("Open pro workspace")}</strong>
          <span>{t("Charts, market data, technicals and alerts.")}</span>
        </Link>
        <div className="investment-grid invest-mode-options">
          <Link to={root + "/ai-brief"} className="investment-tile">
            <Sparkle size={21} aria-hidden="true" />
            <strong>{t("Use AI")}</strong>
            <span>{t("Build an AI team, install demo agents and explore a draft portfolio.")}</span>
          </Link>
          <Link to={root + "/analyst-desk"} className="investment-tile">
            <UserCircle size={21} aria-hidden="true" />
            <strong>{t("AI + Analyst Views")}</strong>
            <span>{t("Ask AI a question and compare the answer with analyst views.")}</span>
          </Link>
        </div>
        <Action to="/app/invest" secondary>
          {t("Keep it simple · Invest solo")}
        </Action>
      </Screen>
    );
  if (step === "main-need")
    return (
      <Screen
        title="What would you like to do first?"
        back={root}
        className="money-profile-screen investment-next"
      >
        <section className="investment-profile-intro">
          <h2>{t("A starter portfolio matched to you")}</h2>
          <p>{t("See what you could keep available, what you could invest and why.")}</p>
          <Action to={root + "/starter-portfolio"}>{t("View your starter portfolio")}</Action>
        </section>
        <div className="investment-grid investment-needs">
          <Link to={root + "/property"} className="investment-tile">
            <Buildings aria-hidden="true" size={26} />
            <strong>{t("Explore real estate")}</strong>
            <span>{t("Browse property shares and whole properties.")}</span>
          </Link>
          <Link to={root + "/invest-modes"} className="investment-tile">
            <ChartLineUp aria-hidden="true" size={26} />
            <strong>{t("Invest independently")}</strong>
            <span>{t("I’m ready to explore investments on my own.")}</span>
          </Link>
        </div>
        <Button variant="text" onClick={later}>
          {t("No preference yet")}
        </Button>
      </Screen>
    );
  if (step === "support")
    return (
      <Screen
        title="Ongoing support"
        back={root + "/main-need"}
        className="money-profile-screen investment-next"
      >
        <p>{t("Profile saved")}</p>
        <h2>{t("Would you like support while you explore?")}</h2>
        <Button onClick={() => go("support-type")}>{t("Yes, show me the options")}</Button>
        <Button
          variant="secondary"
          onClick={() => {
            put({ investmentDecision: "explore", ongoingSupport: "self", demoManager: undefined });
            go(profile.saved ? "explore" : "invest-modes");
          }}
        >
          {t("No, explore on my own")}
        </Button>
      </Screen>
    );
  if (step === "support-type")
    return (
      <Screen
        title="Choose your support"
        back={root + "/support"}
        className="money-profile-screen investment-next"
      >
        <div className="investment-grid investment-support">
          {supportOptions.map(({ id, title, detail, icon: Icon }) => (
            <button
              type="button"
              className="investment-tile"
              data-support={id}
              key={id}
              onClick={() => {
                put({
                  investmentDecision: "explore",
                  ongoingSupport: id,
                  ...(id !== "professional" ? { demoManager: undefined } : {}),
                });
                go(id === "ai" ? "ai-brief" : id === "professional" ? "managers" : "analyst-desk");
              }}
            >
              <Icon aria-hidden="true" size={26} />
              <strong>{t(title)}</strong>
              <span>{t(detail)}</span>
              {id === "professional" && (
                <span className="investment-tile-link">{t("Choose my manager")}</span>
              )}
            </button>
          ))}
        </div>
        <details className="property-reference">
          <summary>{t("Design references")}</summary>
          <p>
            <a href="https://www.alpheya.com/en" target="_blank" rel="noreferrer">
              Alpheya
            </a>{" "}
            · {t("Digital and professional wealth support")}
          </p>
        </details>
      </Screen>
    );
  if (step === "managers")
    return (
      <Screen
        title="Choose my manager"
        back={root + "/support-type"}
        className="money-profile-screen investment-next"
      >
        <p className="fs-muted">
          {t("Fictional manager profiles for this demo. No one will be contacted.")}
        </p>
        <div className="manager-carousel-controls">
          <Button
            variant="text"
            aria-label={t("Previous manager")}
            onClick={() =>
              carousel.current?.firstElementChild?.nextElementSibling?.scrollIntoView({
                block: "nearest",
                inline: "start",
              })
            }
          >
            {"‹"}
          </Button>
          <span>{t("Swipe to browse")}</span>
          <Button
            variant="text"
            aria-label={t("Next manager")}
            onClick={() =>
              carousel.current?.lastElementChild?.scrollIntoView({
                block: "nearest",
                inline: "start",
              })
            }
          >
            {"›"}
          </Button>
        </div>
        <fieldset ref={carousel} className="investment-grid investment-managers manager-carousel">
          <legend className="sr-only">{t("Choose my manager")}</legend>
          {managers.map(({ id, name, initials, detail }) => (
            <article className="investment-tile" key={id}>
              <label className="manager-select">
                <input
                  type="radio"
                  name="manager"
                  value={id}
                  checked={selected === id}
                  onChange={() => setSelected(id)}
                />
                <strong>
                  <bdi dir="ltr">{name}</bdi>
                </strong>
              </label>
              <span aria-hidden="true">
                <Monogram text={initials} neutral />
              </span>
              <span className="fs-muted">{t("Fictional manager")}</span>
              <span>{t(detail)}</span>
              <details className="property-reference">
                <summary>{t("See plans")}</summary>
                <p>
                  {t(
                    "Position review · adviser monitors positions and reviews AI notes. You approve changes.",
                  )}
                </p>
                <p>
                  {t(
                    "Discretionary management · separate mandate to trade on your behalf. Terms and fees require a quote.",
                  )}
                </p>
                <p>
                  {t("Demo fee for position review")} · <AmountText value={15_000} />{" "}
                  {t("per month")}
                </p>
              </details>
              <Button variant="secondary" onClick={() => requestContact(id)}>
                {t("Contact {name}", { name })}
              </Button>
            </article>
          ))}
        </fieldset>
        <Button
          disabled={!selected}
          onClick={() => {
            if (!selected) return;
            requestContact(selected);
          }}
        >
          {t("Confirm selection")}
        </Button>
        <Button
          variant="text"
          onClick={() => {
            put({ demoManager: undefined });
            go(profile.saved ? "explore" : "invest-modes");
          }}
        >
          {t("Choose later")}
        </Button>
      </Screen>
    );
  if (step === "manager-contact") {
    const manager = managers.find(({ id }) => id === profile.demoManager);
    return (
      <Screen
        title="Contact request"
        back={root + "/managers"}
        className="money-profile-screen investment-next"
      >
        <section className="investment-profile-intro">
          <CheckCircle size={28} aria-hidden="true" />
          <h2>{t(manager ? "Demo callback preview" : "Choose a manager to request contact")}</h2>
          {manager && <p>{t("You selected {name}.", { name: manager.name })}</p>}
          <p>{t("While you wait, you can explore investments with AI or invest on your own.")}</p>
          <p className="fs-muted">{t("Demo confirmation. No contact request was sent.")}</p>
        </section>
        <Action to="/app/invest">{t("Go to Invest")}</Action>
        <Action to={root + "/ai-brief"} secondary>
          {t("Explore with AI")}
        </Action>
      </Screen>
    );
  }
  if (step === "property" && profile.saved) return <PropertyCatalog profile={profile.saved} />;
  if (step === "both")
    return (
      <Screen
        title="Explore both"
        back={root + "/explore"}
        className="money-profile-screen investment-next"
      >
        <p>{t("Compare the two options before choosing where to start.")}</p>
        <Action to={root + "/property"}>{t("Real estate")}</Action>
        <Action to={root + "/invest-modes"} secondary>
          {t("Stocks")}
        </Action>
      </Screen>
    );
  const destinations = [
    {
      title: "Real estate",
      detail: "Explore fractional property",
      to: root + "/property",
      icon: Buildings,
    },
    {
      title: "Stocks",
      detail: "Browse listed investments",
      to: root + "/invest-modes",
      icon: ChartLineUp,
    },
    {
      title: "Explore both",
      detail: "Compare property and stocks",
      to: root + "/both",
      icon: SquaresFour,
    },
  ];
  return (
    <Screen
      title="Explore investing"
      back={root + "/main-need"}
      className="money-profile-screen investment-next"
    >
      <div className="investment-grid">
        {destinations.map(({ title, detail, to, icon: Icon }) => (
          <Link key={title} to={to} className="investment-tile">
            <Icon aria-hidden="true" size={26} />
            <strong>{t(title)}</strong>
            <span>{t(detail)}</span>
          </Link>
        ))}
        <button type="button" className="investment-tile" onClick={later}>
          <House aria-hidden="true" size={26} />
          <strong>{t("I don’t want to invest today")}</strong>
          <span>{t("Keep your profile and return home")}</span>
        </button>
      </div>
    </Screen>
  );
}
