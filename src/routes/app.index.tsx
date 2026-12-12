import { useEffect } from "react";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useAppStore } from "@/state/store";
import { acceptLandingDraft } from "@/state/landing-draft";

export const Route = createFileRoute("/app/")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { help?: boolean; lang?: "ar" | "en"; login?: boolean } => ({
    ...(search["help"] === true || search["help"] === "open" ? { help: true } : {}),
    ...(search["lang"] === "ar" || search["lang"] === "en" ? { lang: search["lang"] } : {}),
    ...(search["login"] === true ? { login: true } : {}),
  }),
  beforeLoad: ({ search }) => {
    if (search.help) throw redirect({ to: "/app/profile/help", replace: true });
  },
  component: AppEntry,
});

function AppEntry() {
  const navigate = useNavigate();
  const { lang, login } = Route.useSearch();
  useEffect(() => {
    const open = () => {
      const { wallets, story, moneyProfiles, setPreferences, setLocked } = useAppStore.getState();
      if (lang) setPreferences({ language: lang });
      const returning = Boolean(wallets[story].uaePass);
      if (returning && lang) setLocked(true);
      const preview = !login && acceptLandingDraft();
      if (!returning) {
        void navigate({
          to: "/app/onboarding",
          replace: true,
          viewTransition: false,
        });
        return;
      }
      if (!moneyProfiles[story]?.saved) {
        void navigate({
          to: "/app/profile/money-profile/$profileStep",
          params: { profileStep: "found" },
          replace: true,
        });
        return;
      }
      void navigate({
        to: preview ? "/app/payday/preview" : "/app/home",
        replace: true,
        viewTransition: false,
      });
    };
    if (!useAppStore.persist.hasHydrated()) return useAppStore.persist.onFinishHydration(open);
    open();
    return undefined;
  }, [lang, login, navigate]);
  return null;
}
