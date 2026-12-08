import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Button, SegmentedControl, Switch } from "@/components/ui/app-kit";
import { useAppStore } from "@/state/store";
import { demoDates, demoMoments } from "@/data/demo-month";
import { gregorianDate } from "@/lib/uae-dates";
import { useCopy, useLanguage } from "@/i18n/language";

export default function DemoOptions({ onAction }: { onAction?: () => void }) {
  const t = useCopy();
  const language = useLanguage();
  const story = useAppStore((state) => state.story);
  const demoNow = useAppStore((state) => state.demoNow);
  const lowerSalary = useAppStore((state) => state.lowerSalary[state.story]);
  const reducedMotion = useAppStore((state) => state.reduceMotion);
  const reducedTransparency = useAppStore((state) => state.reduceTransparency);
  const setPreferences = useAppStore((state) => state.setPreferences);
  const navigate = useNavigate();
  const [notice, setNotice] = useState("");
  const action = (run: () => void) => {
    run();
    onAction?.();
  };
  const home = () => {
    void navigate({ to: "/app" });
  };
  return (
    <div className="fs-controls-fields">
      <SegmentedControl
        label="Persona"
        options={["Arjun", "Farah"] as const}
        value={story === "arjun" ? "Arjun" : "Farah"}
        onChange={(value) =>
          action(() => {
            useAppStore.getState().setStory(value === "Arjun" ? "arjun" : "farah");
            home();
          })
        }
      />
      <Button
        variant="secondary"
        onClick={() => action(() => void navigate({ to: "/app/onboarding" }))}
      >
        {t("Replay onboarding")}
      </Button>
      <SegmentedControl
        label="Language"
        options={["en", "ar"] as const}
        value={language}
        getLabel={(value) =>
          value === "ar" ? <span lang="ar">العربية</span> : <span lang="en">English</span>
        }
        onChange={(value) => action(() => setPreferences({ language: value }))}
      />
      <fieldset className="fs-demo-dates">
        <legend>{t("Demo date")}</legend>
        <div>
          {demoMoments
            .filter(({ day }) => story === "farah" || day !== demoDates.schoolFees)
            .map(({ label, day }) => (
              <Button
                key={day}
                variant="secondary"
                type="button"
                data-demo-date={day}
                aria-pressed={day === demoNow}
                onClick={() =>
                  action(() => {
                    useAppStore.getState().setDemoDate(day);
                    const wallet = useAppStore.getState().wallets[story];
                    void navigate({
                      to:
                        day === demoDates.preview
                          ? "/app/payday/preview"
                          : day === demoDates.payday
                            ? wallet.approved
                              ? "/app/payday/done"
                              : wallet.planHeld
                                ? "/app/payday/preview"
                                : "/app/payday"
                            : day === demoDates.recap
                              ? "/app/payday/recap"
                              : "/app/home",
                    });
                  })
                }
              >
                <span>{t(label)}</span>
                <small>{gregorianDate(day, language, { weekday: "short" })}</small>
              </Button>
            ))}
        </div>
      </fieldset>
      <Button
        variant="secondary"
        onClick={() => {
          const arrived = useAppStore.getState().arrive();
          setNotice(arrived ? "Transfer arrived" : "No transfer in progress");
          if (arrived) onAction?.();
        }}
      >
        {t("Simulate transfer arrival")}
      </Button>
      <details className="fs-disclosure">
        <summary>{t("Advanced")}</summary>
        <label className="fs-control-switch">
          <span>{t("Salary arrives lower")}</span>
          <Switch
            checked={lowerSalary}
            disabled={demoNow >= demoDates.payday}
            onCheckedChange={(lower) => useAppStore.getState().setLowerSalary(lower)}
          />
        </label>
      </details>
      <label className="fs-control-switch">
        <span>{t("Reduce motion")}</span>
        <Switch
          checked={reducedMotion}
          onCheckedChange={(reduceMotion) => setPreferences({ reduceMotion })}
        />
      </label>
      <label className="fs-control-switch">
        <span>{t("Reduce transparency")}</span>
        <Switch
          checked={reducedTransparency}
          onCheckedChange={(reduceTransparency) => setPreferences({ reduceTransparency })}
        />
      </label>
      <Button
        variant="text"
        onClick={() =>
          action(() => {
            useAppStore.getState().reset();
            home();
          })
        }
      >
        {t("Reset demo")}
      </Button>
      <span className="sr-only" role="status">
        {t(notice)}
      </span>
    </div>
  );
}
