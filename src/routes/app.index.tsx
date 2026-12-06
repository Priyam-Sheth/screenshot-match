import { useEffect } from "react";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useAppStore } from "@/state/store";

export const Route = createFileRoute("/app/")({
  validateSearch: (search: Record<string, unknown>): { help?: boolean } =>
    search["help"] === true || search["help"] === "open" ? { help: true } : {},
  beforeLoad: ({ search }) => {
    if (search.help) throw redirect({ to: "/app/profile/help", replace: true });
  },
  component: AppEntry,
});

function AppEntry() {
  const navigate = useNavigate();
  useEffect(() => {
    const open = () => {
      const { wallets, story } = useAppStore.getState();
      void navigate({
        to: wallets[story].uaePass ? "/app/home" : "/app/onboarding",
        replace: true,
        viewTransition: false,
      });
    };
    if (!useAppStore.persist.hasHydrated()) return useAppStore.persist.onFinishHydration(open);
    open();
    return undefined;
  }, [navigate]);
  return null;
}
