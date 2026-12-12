import { useCopy } from "@/i18n/language";
import { useAppStore } from "@/state/store";

const personas = {
  arjun: "Arjun · 29 · QA engineer in Dubai · first-time investor",
  farah: "Farah · 38 · Marketing manager in Dubai · two children in school",
} as const;

const actions: Record<string, readonly string[]> = {
  home: ["Check your balance", "Open your payday plan", "Review a pot"],
  invest: ["Check the portfolio", "See a stock or fund", "Explore your money profile"],
  payday: ["Review the plan", "Check the next payment", "See last month"],
  payments: ["Check your card", "Send money", "See recent activity"],
  profile: ["Check your account details", "Change language", "Find help"],
  onboarding: ["Try UAE PASS", "Continue with email"],
  notifications: ["Check salary updates", "Open a payment update"],
};

export function StageGuide({ path }: { path?: string | undefined }) {
  const t = useCopy();
  const story = useAppStore((state) => state.story);
  const segment = path?.split("/")[2] ?? "onboarding";
  const tab = segment === "arjun" || segment === "farah" ? "payday" : segment;
  const suggestions = actions[tab] ?? actions["profile"]!;
  return (
    <aside className="fs-stage-guide" aria-label={t("Presentation guide")}>
      <p>{t(personas[story])}</p>
      <h2>{t("Try")}</h2>
      <ul>
        {suggestions.map((action) => (
          <li key={action}>{t(action)}</li>
        ))}
      </ul>
    </aside>
  );
}
