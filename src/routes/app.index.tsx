import { useEffect } from "react";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useAppStore } from "@/state/store";
import { acceptLandingDraft } from "@/state/landing-draft";

export const Route = createFileRoute("/app/")({
  validateSearch: (search: Record<string, unknown>): { help?: boolean; lang?: "ar" | "en" } => ({
    ...(search["help"] === true || search["help"] === "open" ? { help: true } : {}),
    ...(search["lang"] === "ar" || search["lang"] === "en" ? { lang: search["lang"] } : {}),
  }),
  beforeLoad: ({ search }) => {
    if (search.help) throw redirect({ to: "/app/profile/help", replace: true });
  },
  component: AppEntry,
});

function AppEntry() {
  const navigate = useNavigate();
  const { lang } = Route.useSearch();
  useEffect(() => {
    const open = () => {
      const { wallets, story, setPreferences } = useAppStore.getState();
      if (lang) setPreferences({ language: lang });
      const preview = acceptLandingDraft();
      void navigate({
        to: wallets[story].uaePass
          ? preview
            ? "/app/payday/preview"
            : "/app/home"
          : "/app/onboarding",
        replace: true,
        viewTransition: false,
      });
    };
    if (!useAppStore.persist.hasHydrated()) return useAppStore.persist.onFinishHydration(open);
    open();
    return undefined;
  }, [lang, navigate]);
  return null;
}
