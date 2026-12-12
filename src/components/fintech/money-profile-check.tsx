import { useNavigate } from "@tanstack/react-router";
import { AmountText, Button } from "@/components/ui/app-kit";
import { useCopy } from "@/i18n/language";
import { confirmedProfileCheck, defaultProfile } from "@/lib/money-profile/rules";
import { useAppStore } from "@/state/store";
import { MoneyProfileCopy } from "./money-profile-copy";
import "./money-profile.css";

const options = {
  income: ["Yes, update my profile", "No, one-off"],
  behaviour: ["Switch to Steady", "Keep Balanced"],
  milestone: ["See options", "Not now"],
  yearly: ["Check my profile", "Not now"],
} as const;

export default function MoneyProfileCheck() {
  return (
    <MoneyProfileCopy>
      <ProfileCheckCard />
    </MoneyProfileCopy>
  );
}

function ProfileCheckCard() {
  const t = useCopy();
  const navigate = useNavigate();
  const story = useAppStore((state) => state.story);
  const profile = useAppStore((state) => state.moneyProfiles[state.story]);
  const kind = profile?.check;
  if (!kind) return null;
  const dismiss = () => {
    useAppStore.getState().patchMoneyProfile({
      check: undefined,
      dismissedChecks: [...new Set([...(profile.dismissedChecks ?? []), kind])],
    });
  };
  const confirm = () => {
    const app = useAppStore.getState();
    if (kind === "yearly") {
      app.patchMoneyProfile({ draft: profile.saved ?? defaultProfile(story) });
      void navigate({
        to: "/app/profile/money-profile/$profileStep",
        params: { profileStep: "found" },
      });
    } else {
      app.saveMoneyProfile(confirmedProfileCheck(profile.saved ?? defaultProfile(story), kind));
      void navigate({
        to: kind === "income" ? "/app/payday/preview" : "/app/profile/money-profile",
      });
    }
    dismiss();
  };
  return (
    <section
      className="money-profile-check money-profile-callout"
      aria-labelledby="money-profile-check-title"
      data-profile-check={kind}
    >
      <h2 id="money-profile-check-title">{t("Profile check")}</h2>
      <p>
        {kind === "income" ? (
          <>
            {t("We noticed your salary came in lower this month by")} <AmountText value={60_000} />.{" "}
            {t("Is your income changing?")}
          </>
        ) : (
          t(
            kind === "behaviour"
              ? "We noticed you paused Grow during last week’s drop. Do you want to switch to Steady?"
              : kind === "milestone"
                ? "We noticed your cushion reached 3 months. Do you want to see options to grow up to 5% of your salary?"
                : "We noticed it’s been a year since your last check. Do you want to review your profile?",
          )
        )}
      </p>
      <div>
        <Button onClick={confirm}>{t(options[kind][0])}</Button>
        <Button variant="secondary" onClick={dismiss}>
          {t(options[kind][1])}
        </Button>
      </div>
    </section>
  );
}
