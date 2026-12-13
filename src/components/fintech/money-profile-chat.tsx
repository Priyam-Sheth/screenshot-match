import { useRef, useState } from "react";
import { ArrowUp } from "@phosphor-icons/react/dist/csr/ArrowUp";
import { ChartPieSlice } from "@phosphor-icons/react/dist/csr/ChartPieSlice";
import { Button, Sheet } from "@/components/ui/app-kit";
import { assetByTicker } from "@/data/app-demo";
import { useCopy } from "@/i18n/language";
import { useAppStore } from "@/state/store";
import type { MoneyProfile } from "@/lib/money-profile/rules";
import { Screen } from "./shared";

const root = "/app/profile/money-profile";
const instruments = ["ISAC", "AAPL", "EMAAR", "XAU", "BND"] as const;
const prompts = [
  "Build a sample portfolio",
  "Compare two stocks",
  "Explain market trends",
  "Review my watchlist",
] as const;
type Agent = NonNullable<MoneyProfile["demoAgents"]>[number];
type Exchange = { question: string; answer: string; draft?: string[]; agent?: Agent };
const agentRoles = {
  research: {
    name: "Market researcher",
    title: "Research",
    detail: "Compare instruments, sectors and market context.",
    followup:
      "Compare instruments over the same period. Record the source and date of each figure.",
  },
  risk: {
    name: "Portfolio reviewer",
    title: "Risk review",
    detail: "Review concentration, downside and liquidity.",
    followup:
      "Check which holdings depend on the same sector or market. Keep money for near-term needs available.",
  },
  manager: {
    name: "Team coordinator",
    title: "Coordination",
    detail: "Combine research and risk perspectives in one reply.",
    followup:
      "Compare similar instruments over the same period. Check for concentration and how quickly you could sell.",
  },
} as const;
const emptyAgents: Agent[] = [];

export function InvestmentChat({ initialAnalystView = false }: { initialAnalystView?: boolean }) {
  const t = useCopy();
  const draft = useAppStore((state) => state.moneyProfiles[state.story]?.chatPortfolio);
  const agents = useAppStore(
    (state) => state.moneyProfiles[state.story]?.demoAgents ?? emptyAgents,
  );
  const watchlist = useAppStore((state) => state.wallets[state.story].watchlist);
  const put = useAppStore((state) => state.patchMoneyProfile);
  const [messages, setMessages] = useState<Exchange[]>([]);
  const [question, setQuestion] = useState("");
  const [instrument, setInstrument] = useState<string>(instruments[0]);
  const [portfolioOpen, setPortfolioOpen] = useState(false);
  const [teamOpen, setTeamOpen] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState("");
  const [agentName, setAgentName] = useState("");
  const [agentRole, setAgentRole] = useState<Agent["role"]>("research");
  const [analyst, setAnalyst] = useState(initialAnalystView);
  const [notice, setNotice] = useState("");
  const activeAgent = agents.find(({ id }) => id === selectedAgent);
  const aiTab = useRef<HTMLButtonElement>(null);
  const portfolio = draft ?? [];
  const demoName = (name: string) => t("{name} · Demo", { name });
  const agentLabel = (agent: Agent) =>
    demoName(agent.id === agent.role ? t(agent.name) : agent.name);
  const submit = (value: string, fromAnalyst = false) => {
    const input = value.trim();
    if (!input) return;
    const topic = input.toLowerCase();
    let exchange: Exchange;
    if (/analyst|consensus/.test(topic)) {
      exchange = {
        question: input,
        answer:
          "In this demo, 14 analysts rate Harbor Basin Buy, seven Hold and one Sell. The USD 93.20 consensus target is separate from the model’s USD 104.50 fair value estimate. The main disagreement is how weaker energy prices and higher project costs could affect cash flow. Open Analyst Views to compare the figures.",
      };
    } else if (/portfolio|portefeuille|allocat|diversif/.test(topic)) {
      exchange = {
        question: input,
        answer:
          "Here is an example to explore: a broad equity fund, a bond fund and one individual stock. Add it to your draft, then remove or replace any holding you want to compare.",
        draft: ["ISAC", "BND", "AAPL"],
      };
    } else if (/compar|stock|action/.test(topic)) {
      exchange = {
        question: input,
        answer:
          "Start by comparing sector exposure, revenue sources and price volatility. Add two instruments to your draft to keep them in view while you research.",
      };
    } else if (/trend|tendan|march[ée]|market/.test(topic)) {
      exchange = {
        question: input,
        answer:
          "Compare a wider market index with the instrument you follow. Note the time period before deciding whether the move is unusual.",
      };
    } else if (/watchlist|liste/.test(topic)) {
      exchange = {
        question: input,
        answer: watchlist.length
          ? "Look at the sectors and asset types represented in your watchlist. Instruments that move together can create concentration."
          : "Your watchlist is empty. Add instruments in Markets using the star, then come back to compare them.",
      };
    } else {
      exchange = {
        question: input,
        answer:
          "This demo can walk through a sample portfolio, compare stocks, explain market moves or review your watchlist. Pick a prompt to continue.",
      };
    }
    if (activeAgent && !fromAnalyst) exchange.agent = activeAgent;
    setMessages((items) => [...items, exchange]);
    setQuestion("");
  };
  return (
    <Screen
      title="Invest AI Studio"
      back={root + "/invest-modes"}
      className="money-profile-screen investment-next market-workspace invest-chat ai-studio-polish"
    >
      <nav className="studio-sections" aria-label={t("Invest AI Studio sections")}>
        <button ref={aiTab} type="button" aria-pressed={!analyst} onClick={() => setAnalyst(false)}>
          {t("AI Team")}
        </button>
        <button type="button" aria-pressed={analyst} onClick={() => setAnalyst(true)}>
          {t("Analyst Views")}
        </button>
      </nav>
      {!analyst && (
        <div className="invest-chat-page">
          <div className="invest-ai-team-bar">
            <Button
              variant="secondary"
              aria-haspopup="dialog"
              aria-expanded={teamOpen}
              onClick={() => setTeamOpen(true)}
            >
              {t("Agent library")}
            </Button>
            <label>
              <span className="sr-only">{t("Reply from")}</span>
              <select
                value={activeAgent?.id ?? ""}
                onChange={(event) => setSelectedAgent(event.currentTarget.value)}
              >
                <option value="">{t("Invest AI · Demo")}</option>
                {agents.map((agent) => (
                  <option key={agent.id} value={agent.id}>
                    {agentLabel(agent)}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <section className="studio-team" aria-label={t("Your AI team")}>
            <h2>
              {t("Your AI team")} · {agents.length}
            </h2>
            {agents.length ? (
              <div className="studio-agent-grid">
                {agents.map((agent) => (
                  <button
                    type="button"
                    key={agent.id}
                    aria-pressed={activeAgent?.id === agent.id}
                    onClick={() => setSelectedAgent(agent.id)}
                  >
                    <span aria-hidden="true">{Array.from(agent.name)[0]}</span>
                    <strong>{agentLabel(agent)}</strong>
                    <small>{t(agentRoles[agent.role].title)}</small>
                  </button>
                ))}
              </div>
            ) : (
              <p>
                {t("Add your first agent for market research, risk checks or team coordination.")}
              </p>
            )}
          </section>
          {messages.length === 0 && (
            <div className="invest-chat-welcome">
              <section className="invest-chat-intro">
                <h2>{t("What would you like to explore?")}</h2>
                <p>{t("Choose a prompt or ask your team a question.")}</p>
              </section>
              <div className="invest-chat-prompts">
                {prompts.map((prompt) => (
                  <Button key={prompt} variant="secondary" onClick={() => submit(prompt)}>
                    {t(prompt)}
                  </Button>
                ))}
              </div>
            </div>
          )}
          {messages.length > 0 && (
            <div className="invest-chat-thread" aria-live="polite">
              {messages.map(({ question: asked, answer, draft: suggestion, agent }, index) => (
                <article key={index}>
                  <p className="invest-chat-question">{t(asked)}</p>
                  <div className="invest-chat-reply">
                    <strong>{agent ? agentLabel(agent) : t("Invest AI · Demo")}</strong>
                    <p>{t(answer)}</p>
                    {agent && <p>{t(agentRoles[agent.role].followup)}</p>}
                    {suggestion && (
                      <Button
                        variant="secondary"
                        onClick={() =>
                          put({
                            chatPortfolio: [...new Set([...portfolio, ...suggestion])],
                          })
                        }
                      >
                        {t("Add example to draft")}
                      </Button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
          <div className="invest-chat-dock">
            <form
              className="invest-chat-composer"
              onSubmit={(event) => {
                event.preventDefault();
                submit(question);
              }}
            >
              <label className="sr-only" htmlFor="invest-chat-input">
                {t("Your investing question")}
              </label>
              <input
                id="invest-chat-input"
                value={question}
                onChange={(event) => setQuestion(event.currentTarget.value)}
                maxLength={360}
                placeholder={t("Ask a question")}
                autoComplete="off"
              />
              <Button type="submit" disabled={!question.trim()} aria-label={t("Send question")}>
                <ArrowUp size={19} aria-hidden="true" />
              </Button>
            </form>
            <p className="fs-muted invest-chat-note">{t("Demo chat. Information only.")}</p>
            <button
              type="button"
              className="invest-portfolio-link"
              onClick={() => setPortfolioOpen(true)}
            >
              <ChartPieSlice size={14} aria-hidden="true" /> {t("Your Portfolio")}
            </button>
          </div>
        </div>
      )}
      {analyst && (
        <>
          <Button
            variant="secondary"
            onClick={() => {
              setSelectedAgent("");
              submit("Explain the analyst consensus", true);
              setAnalyst(false);
              aiTab.current?.focus();
            }}
          >
            {t("Discuss the analyst consensus with AI")}
          </Button>
          <AnalystSummary />
        </>
      )}
      {!analyst && (
        <Sheet
          title="Your AI team"
          description="Add demo agents and select who should answer in the workspace."
          open={teamOpen}
          onOpenChange={setTeamOpen}
        >
          <p role="status">{notice}</p>
          <ul className="market-alert-list invest-agent-list">
            {agents.map((agent) => (
              <li key={agent.id}>
                <span>
                  <strong>{agentLabel(agent)}</strong>
                  <small>{t(agentRoles[agent.role].title)}</small>
                </span>
                <Button
                  variant="text"
                  aria-label={t("Remove {name}", { name: agentLabel(agent) })}
                  onClick={() => {
                    put({ demoAgents: agents.filter(({ id }) => id !== agent.id) });
                    if (selectedAgent === agent.id) setSelectedAgent("");
                  }}
                >
                  {t("Remove")}
                </Button>
              </li>
            ))}
          </ul>
          <h3>{t("Agent library")}</h3>
          <ul className="market-alert-list invest-agent-list">
            {(Object.keys(agentRoles) as Agent["role"][]).map((role) => (
              <li key={role}>
                <span>
                  <strong>{demoName(t(agentRoles[role].name))}</strong>
                  <small>{t(agentRoles[role].detail)}</small>
                </span>
                <Button
                  variant="secondary"
                  disabled={agents.some(({ id }) => id === role)}
                  aria-label={t("Install {name}", { name: demoName(t(agentRoles[role].name)) })}
                  onClick={() => {
                    put({
                      demoAgents: [...agents, { id: role, name: agentRoles[role].name, role }],
                    });
                    setSelectedAgent(role);
                    setNotice(t("{name} added", { name: demoName(t(agentRoles[role].name)) }));
                  }}
                >
                  {t("Install")}
                </Button>
              </li>
            ))}
          </ul>
          <form
            className="invest-agent-form"
            onSubmit={(event) => {
              event.preventDefault();
              if (!agentName.trim()) return;
              const id = crypto.randomUUID();
              put({ demoAgents: [...agents, { id, name: agentName.trim(), role: agentRole }] });
              setSelectedAgent(id);
              setAgentName("");
              setNotice(t("{name} added", { name: demoName(agentName.trim()) }));
            }}
          >
            <h3>{t("Create an agent")}</h3>
            <label className="money-profile-field">
              {t("Agent name")}{" "}
              <input
                value={agentName}
                maxLength={32}
                onChange={(event) => setAgentName(event.currentTarget.value)}
              />
            </label>
            <label className="money-profile-field">
              {t("Role")}{" "}
              <select
                value={agentRole}
                onChange={(event) => setAgentRole(event.currentTarget.value as Agent["role"])}
              >
                {(Object.keys(agentRoles) as Agent["role"][]).map((role) => (
                  <option key={role} value={role}>
                    {demoName(t(agentRoles[role].name))}
                  </option>
                ))}
              </select>
            </label>
            <Button type="submit" disabled={!agentName.trim()}>
              {t("Create agent")}
            </Button>
          </form>
        </Sheet>
      )}
      <Sheet title={t("Your Portfolio")} open={portfolioOpen} onOpenChange={setPortfolioOpen}>
        <p className="fs-muted">{t("Draft holdings · no orders placed")}</p>
        <div className="chat-portfolio-add">
          <label className="sr-only" htmlFor="chat-instrument">
            {t("Choose an instrument")}
          </label>
          <select
            id="chat-instrument"
            value={instrument}
            onChange={(event) => setInstrument(event.currentTarget.value)}
          >
            {instruments.map((ticker) => (
              <option key={ticker} value={ticker}>
                {ticker} · {assetByTicker(ticker)?.name}
              </option>
            ))}
          </select>
          <Button
            variant="secondary"
            disabled={portfolio.includes(instrument)}
            onClick={() => put({ chatPortfolio: [...portfolio, instrument] })}
          >
            {t("Add")}
          </Button>
        </div>
        {!portfolio.length && <p>{t("Add an example from the chat or choose an instrument.")}</p>}
        <ul className="market-alert-list">
          {portfolio.map((ticker) => {
            const asset = assetByTicker(ticker);
            return (
              asset && (
                <li key={ticker}>
                  <span>
                    <strong>{ticker}</strong>
                    <small>{asset.name}</small>
                  </span>
                  <Button
                    variant="text"
                    aria-label={t("Remove {ticker}", { ticker })}
                    onClick={() =>
                      put({
                        chatPortfolio: portfolio.filter((item) => item !== ticker),
                      })
                    }
                  >
                    {t("Remove")}
                  </Button>
                </li>
              )
            );
          })}
        </ul>
      </Sheet>
    </Screen>
  );
}

const eventGroups = {
  Economy: [
    ["16 Dec · 09:15", "Services PMI", "Previous 48.1"],
    ["17 Dec · 13:30", "Consumer inflation", "Previous 2.8%"],
  ],
  Earnings: [
    ["18 Dec · 10:00", "Harbor Basin results", "EPS estimate 3.80"],
    ["21 Dec · 14:00", "Crescent Logistics results", "EPS estimate 1.25"],
  ],
  Dividends: [
    ["21 Dec · Ex-date", "Atlas Utilities", "Demo dividend USD 0.30"],
    ["22 Dec · Ex-date", "Gulf Grid", "Demo dividend USD 0.12"],
  ],
  IPOs: [
    ["22 Dec · 10:00", "Meridian Data", "Illustrative listing"],
    ["23 Dec · 11:00", "Dune Robotics", "Illustrative listing"],
  ],
} as const;

const ratingGroups = {
  Upgrades: [
    ["HBR", "Harbor Basin Energy", "Buy", "93.20", "+22.6%"],
    ["CRL", "Crescent Logistics", "Buy", "48.00", "+15.4%"],
    ["ATU", "Atlas Utilities", "Hold", "28.20", "+3.7%"],
  ],
  Downgrades: [
    ["GGR", "Gulf Grid", "Hold", "31.00", "+2.3%"],
    ["DNR", "Dune Robotics", "Sell", "18.00", "−10.0%"],
  ],
  "New coverage": [
    ["MRD", "Meridian Data", "Buy", "36.00", "+12.5%"],
    ["NCH", "North Coast Health", "Hold", "42.00", "+4.1%"],
  ],
} as const;

function AnalystSummary() {
  const t = useCopy();
  const [events, setEvents] = useState<keyof typeof eventGroups>("Economy");
  const [ratings, setRatings] = useState<keyof typeof ratingGroups>("Upgrades");
  return (
    <section className="analyst-summary" aria-labelledby="analyst-heading">
      <h2 id="analyst-heading">{t("This is what analysts are saying")}</h2>
      <p className="fs-muted">{t("Fictional companies and figures for this demo.")}</p>
      <article className="market-chart-card analyst-featured">
        <h3>{t("Featured stock")}</h3>
        <div className="analyst-stock">
          <span>
            <strong>HBR</strong>
            <small>Harbor Basin Energy</small>
          </span>
          <span>
            <strong>USD 76.00</strong>
            <small data-up="false">−4.6%</small>
          </span>
        </div>
        <h4>{t("Fair value estimate")}</h4>
        <dl>
          <div>
            <dt>{t("Model estimate")}</dt>
            <dd>USD 104.50</dd>
          </div>
          <div>
            <dt>{t("Implied upside")}</dt>
            <dd data-up="true">+37.5%</dd>
          </div>
          <div>
            <dt>{t("Uncertainty")}</dt>
            <dd>{t("Moderate")}</dd>
          </div>
        </dl>
        <h4>{t("Earnings outlook")}</h4>
        <dl>
          <div>
            <dt>{t("Next report")}</dt>
            <dd>{t("18 Dec")}</dd>
          </div>
          <div>
            <dt>{t("Revenue estimate")}</dt>
            <dd>USD 61.8B</dd>
          </div>
          <div>
            <dt>{t("Earnings per share")}</dt>
            <dd>USD 3.80</dd>
          </div>
          <div>
            <dt>{t("Estimate revisions · 90 days")}</dt>
            <dd>↑ 2 / ↓ 1</dd>
          </div>
        </dl>
        <h4>
          {t("Analyst consensus")} <span data-up="true">{t("Buy")}</span>
        </h4>
        <dl>
          <div>
            <dt>{t("Analyst price target")}</dt>
            <dd>USD 93.20</dd>
          </div>
        </dl>
        <div className="analyst-consensus" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <div className="analyst-consensus-labels">
          <span data-up="true">{t("Buy")} 14</span>
          <span>{t("Hold")} 7</span>
          <span data-up="false">{t("Sell")} 1</span>
        </div>
        <details>
          <summary>{t("What is behind the rating?")}</summary>
          <p>
            {t(
              "Analysts who rate it Buy point to rising cash flow. Hold and Sell views focus on weaker energy prices and higher project costs.",
            )}
          </p>
        </details>
      </article>
      <section className="market-chart-card">
        <h3>{t("Upcoming events")}</h3>
        <div className="market-chips analyst-filters" aria-label={t("Event categories")}>
          {(Object.keys(eventGroups) as (keyof typeof eventGroups)[]).map((group) => (
            <button
              type="button"
              key={group}
              aria-pressed={events === group}
              onClick={() => setEvents(group)}
            >
              {t(group)}
            </button>
          ))}
        </div>
        <ul className="analyst-events">
          {eventGroups[events].map(([date, title, detail]) => (
            <li key={title}>
              <small>{t(date)}</small>
              <strong>{t(title)}</strong>
              <small>{t(detail)}</small>
            </li>
          ))}
        </ul>
      </section>
      <section className="market-chart-card">
        <h3>{t("Analyst ratings")}</h3>
        <div className="market-chips analyst-filters" aria-label={t("Rating changes")}>
          {(Object.keys(ratingGroups) as (keyof typeof ratingGroups)[]).map((group) => (
            <button
              type="button"
              key={group}
              aria-pressed={ratings === group}
              onClick={() => setRatings(group)}
            >
              {t(group)}
            </button>
          ))}
        </div>
        <table className="analyst-ratings">
          <thead>
            <tr>
              <th scope="col">{t("Company")}</th>
              <th scope="col">{t("Rating / Target")}</th>
              <th scope="col">{t("Potential move")}</th>
            </tr>
          </thead>
          <tbody>
            {ratingGroups[ratings].map(([ticker, name, rating, target, move]) => (
              <tr key={ticker}>
                <th scope="row">
                  {ticker}
                  <small>{name}</small>
                </th>
                <td>
                  {t(rating)}
                  <small>USD {target}</small>
                </td>
                <td data-up={move.startsWith("+")}>{move}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </section>
  );
}
