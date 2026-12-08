import { useId, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { CaretRight as ChevronRight } from "@phosphor-icons/react/dist/csr/CaretRight";
import { UserFocus as ScanFace } from "@phosphor-icons/react/dist/csr/UserFocus";
import { Button, Money, Sheet, Stepper, Switch } from "@/components/foundation/primitives";
import { AppShell } from "@/components/layouts/app-shell";
import { useDemo } from "@/context/demo-context";
import type { TextSize } from "@/context/demo-state";
import {
  activityLogSeed,
  potNames,
  type ActivityEntry,
  type HalalChoice,
  type Limits,
} from "@/data/scenarios";
import { track } from "@/lib/track";
import { Confirmation } from "./confirmation";

const textSizes: readonly TextSize[] = [100, 115, 130];
const maxLimit = Math.floor(Number.MAX_SAFE_INTEGER / 100);

function SwitchRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="tr-protect-head">
      <label htmlFor={id}>{label}</label>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

export function SettingsScreen() {
  const { settings, updateSettings, resetDemo, announce } = useDemo();
  return (
    <AppShell title="Settings" story={settings.story}>
      <div className="tr-stack">
        <h1 className="tr-app-title">Settings</h1>
        <section className="tr-card" aria-labelledby="accessibility-settings">
          <h2 id="accessibility-settings" className="tr-h3">
            Accessibility
          </h2>
          <SwitchRow
            label="Reduce motion"
            checked={settings.reduceMotion}
            onChange={(reduceMotion) => updateSettings({ reduceMotion })}
          />
          <SwitchRow
            label="Reduce transparency"
            checked={settings.reduceTransparency}
            onChange={(reduceTransparency) => updateSettings({ reduceTransparency })}
          />
          <div className="tr-field">
            <span id="text-size-label">Text size</span>
            <div className="tr-segments" role="group" aria-labelledby="text-size-label">
              {textSizes.map((size) => (
                <Button
                  key={size}
                  variant={settings.textSize === size ? "primary" : "secondary"}
                  aria-pressed={settings.textSize === size}
                  onClick={() => updateSettings({ textSize: size })}
                >
                  {size}%
                </Button>
              ))}
            </div>
          </div>
        </section>
        <section className="tr-card" aria-labelledby="plan-settings">
          <h2 id="plan-settings" className="tr-h3">
            Plan
          </h2>
          <div className="tr-field">
            <label htmlFor="settings-halal">Halal preference</label>
            <select
              id="settings-halal"
              className="tr-number"
              value={settings.halal}
              onChange={(event) => updateSettings({ halal: event.target.value as HalalChoice })}
            >
              <option value="yes">Yes</option>
              <option value="no">No</option>
              <option value="not sure">Not sure yet</option>
            </select>
          </div>
          <Button asChild variant="text" className="tr-self-start">
            <Link to="/app/settings/limits">
              Limits <ChevronRight aria-hidden="true" />
            </Link>
          </Button>
          <div className="tr-block">
            <strong>Connected bank</strong>
            {settings.connection === "altareq" ? (
              <div className="tr-inline-options">
                <span>Connected via AlTareq</span>
                <span aria-hidden="true">·</span>
                <Button
                  variant="text"
                  onClick={() => {
                    updateSettings({ connection: null });
                    announce("Bank disconnected");
                  }}
                >
                  Disconnect
                </Button>
              </div>
            ) : (
              <span className="tr-caption-secondary">No bank connected</span>
            )}
          </div>
        </section>
        <section className="tr-card" aria-labelledby="demo-settings">
          <h2 id="demo-settings" className="tr-h3">
            Prototype
          </h2>
          <Button variant="text" className="tr-self-start" onClick={resetDemo}>
            Reset prototype
          </Button>
        </section>
      </div>
    </AppShell>
  );
}

function LimitsSummary({ limits }: { limits: Limits }) {
  return (
    <p className="tr-lead">
      The app moves up to <Money amount={Math.min(limits.aloneUpTo, limits.adviserAbove)} /> between
      pots on its own.{" "}
      {limits.growAlwaysAsks
        ? "It asks you before adding to Grow."
        : "The same limit applies when the app adds to Grow."}{" "}
      Moves above <Money amount={limits.adviserAbove} /> go to your adviser.
    </p>
  );
}

export function LimitsScreen() {
  const { settings, updateSettings, announce } = useDemo();
  const [edits, setEdits] = useState<Partial<Limits>>({});
  const [open, setOpen] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const limits = { ...settings.limits, ...edits };
  const close = () => setOpen(false);
  return (
    <AppShell title="Limits" story={settings.story}>
      <form
        className="tr-stack"
        ref={form}
        onSubmit={(event) => {
          event.preventDefault();
          setOpen(true);
        }}
      >
        <h1 className="tr-app-title">What the app can do alone</h1>
        <section className="tr-card" aria-labelledby="acts-alone">
          <h2 id="acts-alone" className="tr-h3">
            Does alone
          </h2>
          <Stepper
            label="Move money between pots"
            min={0}
            step={1}
            max={maxLimit}
            value={limits.aloneUpTo / 100}
            onChange={(value) => setEdits({ ...edits, aloneUpTo: value * 100 })}
          />
        </section>
        <section className="tr-card" aria-labelledby="asks-me">
          <h2 id="asks-me" className="tr-h3">
            Always asks me
          </h2>
          <div className="tr-field">
            <label htmlFor="grow-permission">Add money to Grow</label>
            <select
              id="grow-permission"
              className="tr-number"
              value={limits.growAlwaysAsks ? "ask" : "alone"}
              onChange={(event) =>
                setEdits({ ...edits, growAlwaysAsks: event.target.value === "ask" })
              }
            >
              <option value="ask">Always asks me</option>
              <option value="alone">Does alone within the limit</option>
            </select>
          </div>
        </section>
        <section className="tr-card" aria-labelledby="adviser-limits">
          <h2 id="adviser-limits" className="tr-h3">
            Goes to my adviser
          </h2>
          <Stepper
            label="Any single move above"
            min={0}
            step={1}
            max={maxLimit}
            value={limits.adviserAbove / 100}
            onChange={(value) => setEdits({ ...edits, adviserAbove: value * 100 })}
          />
          <p className="tr-caption-secondary">
            This applies to single investments into Grow and moves the app makes on its own.
          </p>
          <p className="tr-caption-secondary">Your adviser (assigned at launch)</p>
        </section>
        <div aria-live="polite" aria-atomic="true">
          <LimitsSummary limits={limits} />
        </div>
        <Sheet
          title="What changes"
          open={open}
          onOpenChange={(next) => {
            if (!next) close();
            else if (form.current?.reportValidity()) setOpen(true);
          }}
          trigger={
            <Button type="button">
              <ScanFace aria-hidden="true" /> Confirm with Face ID
            </Button>
          }
        >
          <div className="tr-stack">
            <LimitsSummary limits={limits} />
            <Confirmation
              success="Limits saved"
              onCancel={close}
              onConfirm={(method) => {
                updateSettings({ limits });
                setEdits({});
                track("limits_saved", { ...limits, method });
                close();
                announce("Limits saved");
              }}
            />
          </div>
        </Sheet>
      </form>
    </AppShell>
  );
}

const filters = ["All", "Copilot", "You"] as const;
const pauseMessage = "Copilot paused. Nothing moves until you resume it.";

function ActivityAction({ entry }: { entry: ActivityEntry }) {
  const { action, amount, pot } = entry;
  if (amount === undefined || !pot) return action;
  return action === "Moved" ? (
    <>
      Moved <Money amount={amount} /> to {potNames[pot]}
    </>
  ) : (
    <>
      Kept {potNames[pot]} at <Money amount={amount} />
    </>
  );
}

function ActivityItem({ entry }: { entry: ActivityEntry }) {
  const { settings, updateSettings, announce } = useDemo();
  const [why, setWhy] = useState(false);
  const id = useId();
  return (
    <li>
      <Sheet
        title="Activity details"
        onOpenChange={(open) => {
          if (!open) setWhy(false);
        }}
        trigger={
          <Button variant="secondary" className="tr-card tr-scenario-card tr-activity-item">
            <span className="tr-caption-secondary">
              {entry.date} · {entry.actor}
            </span>
            <strong>
              <ActivityAction entry={entry} />
            </strong>
            <span className="tr-caption-secondary">{entry.reason}</span>
          </Button>
        }
      >
        <div className="tr-stack">
          <p className="tr-caption-secondary">
            {entry.date} · {entry.actor}
          </p>
          <strong>
            <ActivityAction entry={entry} />
          </strong>
          <Button
            variant="text"
            className="tr-self-start"
            aria-expanded={why}
            aria-controls={id}
            onClick={() => setWhy(!why)}
          >
            Ask why
          </Button>
          <p id={id} hidden={!why}>
            {entry.reason}
          </p>
          <SwitchRow
            label="Pause the copilot"
            checked={settings.copilotPaused}
            onChange={(copilotPaused) => {
              updateSettings({ copilotPaused });
              if (!copilotPaused) announce("Copilot resumed");
            }}
          />
          <div role="status">{settings.copilotPaused ? pauseMessage : null}</div>
        </div>
      </Sheet>
    </li>
  );
}

export function ActivityScreen() {
  const { settings } = useDemo();
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  return (
    <AppShell title="Activity" story={settings.story}>
      <div className="tr-stack">
        <h1 className="tr-app-title">Activity</h1>
        <div className="tr-segments" role="group" aria-label="Filter activity">
          {filters.map((name) => (
            <Button
              key={name}
              variant={filter === name ? "primary" : "secondary"}
              aria-pressed={filter === name}
              onClick={() => setFilter(name)}
            >
              {name}
            </Button>
          ))}
        </div>
        {settings.copilotPaused && <p className="tr-caption-secondary">{pauseMessage}</p>}
        <ul className="tr-protect-list">
          {activityLogSeed
            .filter((entry) => filter === "All" || entry.actor === filter)
            .map((entry) => (
              <ActivityItem key={entry.action} entry={entry} />
            ))}
        </ul>
      </div>
    </AppShell>
  );
}
