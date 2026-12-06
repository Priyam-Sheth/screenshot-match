import { useEffect, useId, useState, type ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Check } from "@phosphor-icons/react/dist/csr/Check";
import { Plus } from "@phosphor-icons/react/dist/csr/Plus";
import { AppShell } from "@/components/layouts/app-shell";
import { Dirham } from "@/components/ui/dirham";
import { Button, Money, Sheet, Switch, VisuallyHidden } from "@/components/foundation/primitives";
import { useDemo } from "@/context/demo-context";
import type { ProtectedItem } from "@/context/demo-state";
import { scenarios } from "@/data/scenarios";
import { duplicateProtectedIds, isProtectedNameTaken } from "@/lib/plan";
import { Lead } from "./parts";

export function ConnectScreen() {
  const { updateSettings, announce } = useDemo();
  const navigate = useNavigate();
  const [state, setState] = useState<"idle" | "connecting" | "done">("idle");
  useEffect(() => {
    if (state !== "connecting") return;
    const t = setTimeout(() => {
      setState("done");
      updateSettings({ connection: "altareq" });
      announce("Salary account connected");
    }, 600);
    return () => clearTimeout(t);
  }, [state, updateSettings, announce]);
  return (
    <AppShell title="Connect" story="farah">
      <div className="tr-stack">
        <h1 className="tr-app-title">Connect your salary account</h1>
        <Lead
          lead="We plan your salary the moment it lands."
          rest="To see it, we connect to your bank through AlTareq Open Finance."
        />
        <section aria-labelledby="see-heading" className="tr-block">
          <h2 id="see-heading" className="tr-h3">
            What we will see
          </h2>
          <ul className="tr-bullets">
            <li>Salary amount and date</li>
            <li>Account balance</li>
          </ul>
        </section>
        <section aria-labelledby="not-heading" className="tr-block">
          <h2 id="not-heading" className="tr-h3">
            What we will not see or do
          </h2>
          <ul className="tr-bullets">
            <li>Individual card purchases</li>
            <li>Moving money without your approval</li>
          </ul>
        </section>
        <p className="tr-caption-secondary">
          Access lasts 12 months. Disconnect any time in Settings.
        </p>
        {state === "connecting" && (
          <div className="tr-connection-skeleton" role="status">
            <VisuallyHidden>Connecting with AlTareq</VisuallyHidden>
            <span aria-hidden="true" />
          </div>
        )}
        {state === "done" ? (
          <div className="tr-success">
            <p className="tr-status">
              <Check className="tr-icon" aria-hidden="true" /> Connected through AlTareq Open
              Finance.
            </p>
            <Button asChild>
              <Link to="/app/farah/payday">Continue</Link>
            </Button>
          </div>
        ) : (
          <div className="tr-actions">
            <Button
              variant="secondary"
              disabled={state === "connecting"}
              onClick={() => {
                updateSettings({ connection: "manual" });
                navigate({ to: "/app/farah/protect" });
              }}
            >
              Not now
            </Button>
            <Button disabled={state === "connecting"} onClick={() => setState("connecting")}>
              Connect with AlTareq
            </Button>
          </div>
        )}
      </div>
    </AppShell>
  );
}

export function PaydayScreen() {
  return (
    <AppShell title="Payday" story="farah">
      <div className="tr-lock">
        <h1 className="sr-only">Payday notification</h1>
        <p className="tr-lock-time" aria-hidden="true">
          09:41
        </p>
        <p className="tr-lock-date">Monday 28 December</p>
        <Link to="/app/farah/protect" className="tr-notification">
          <span className="tr-notification-app">TRADE REPUBLIC · now</span>
          <span>
            Salary landed: <Money amount={scenarios.farah.salary} />. Your plan is ready.
          </span>
        </Link>
      </div>
    </AppShell>
  );
}

function AmountField({
  id,
  label,
  valueFils,
  onChange,
  error,
  hiddenLabel = false,
}: {
  id: string;
  label: string;
  valueFils: number;
  onChange: (fils: number | null) => void;
  error?: ReactNode;
  hiddenLabel?: boolean;
}) {
  const [raw, setRaw] = useState(String(valueFils / 100));
  return (
    <div className="tr-field">
      <label htmlFor={id} className={hiddenLabel ? "sr-only" : undefined}>
        {label}
      </label>
      <span className="tr-amount-input">
        <Dirham weight={600} />
        <input
          id={id}
          className="tr-number"
          inputMode="decimal"
          value={raw}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(e) => {
            setRaw(e.target.value);
            const n = Number(e.target.value);
            onChange(
              e.target.value.trim() !== "" && Number.isFinite(n) && n >= 0
                ? Math.round(n * 100)
                : null,
            );
          }}
        />
      </span>
      {error && (
        <p id={`${id}-error`} className="tr-error">
          {error}
        </p>
      )}
    </div>
  );
}

export function ProtectScreen() {
  const { settings, updateSettings, announce } = useDemo();
  const navigate = useNavigate();
  const items = settings.protectedItems;
  const [invalid, setInvalid] = useState<Set<string>>(new Set());
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState<number | null>(null);
  const [addErrors, setAddErrors] = useState<{ name?: string; amount?: boolean }>({});
  const amountError = (
    <>
      Enter an amount of <Money amount={0} /> or more.
    </>
  );
  const dupes = duplicateProtectedIds(items);
  const nameId = useId();
  const save = (next: ProtectedItem[]) => updateSettings({ protectedItems: next });
  const blocked = dupes.size > 0 || invalid.size > 0;

  const add = () => {
    const errs: { name?: string; amount?: boolean } = {};
    if (!name.trim()) errs.name = "Add a name, for example Car loan.";
    else if (isProtectedNameTaken(items, name))
      errs.name = "This item is already protected. Choose a different name so it counts once.";
    if (amount === null) errs.amount = true;
    setAddErrors(errs);
    if (errs.name || errs.amount || amount === null) return;
    save([...items, { id: `added-${Date.now()}`, name: name.trim(), amount, on: true }]);
    announce(`${name.trim()} protected`);
    setAdding(false);
    setName("");
    setAmount(null);
  };

  return (
    <AppShell title="Protect" story="farah">
      <div className="tr-stack">
        <h1 className="tr-app-title">What must stay untouched?</h1>
        <Lead lead="Protected items are never cut." rest="The plan works around them." />
        <ul className="tr-protect-list">
          {items.map((item) => {
            return (
              <li key={item.id} className="tr-protect-row">
                <div className="tr-protect-head">
                  <span className="tr-row-text">
                    <span className="tr-row-label" id={`${item.id}-name`}>
                      {item.name}
                    </span>
                    {item.note && <span className="tr-caption-secondary">{item.note}</span>}
                  </span>
                  <Switch
                    checked={item.on}
                    aria-labelledby={`${item.id}-name`}
                    onCheckedChange={(on) => {
                      save(items.map((i) => (i.id === item.id ? { ...i, on } : i)));
                      announce(`${item.name} ${on ? "protected" : "not protected"}`);
                    }}
                  />
                </div>
                <AmountField
                  id={`${item.id}-amount`}
                  label={`${item.name} amount`}
                  hiddenLabel={false}
                  valueFils={item.amount}
                  error={invalid.has(item.id) ? amountError : undefined}
                  onChange={(fils) => {
                    const next = new Set(invalid);
                    if (fils === null) next.add(item.id);
                    else {
                      next.delete(item.id);
                      save(items.map((i) => (i.id === item.id ? { ...i, amount: fils } : i)));
                    }
                    setInvalid(next);
                  }}
                />
                {dupes.has(item.id) && (
                  <p className="tr-error" role="alert">
                    {item.name} is already in the list. Remove one so it counts once.
                  </p>
                )}
              </li>
            );
          })}
        </ul>
        <Sheet
          title="Add another"
          open={adding}
          onOpenChange={setAdding}
          trigger={
            <Button variant="secondary">
              <Plus aria-hidden="true" /> Add another
            </Button>
          }
        >
          <div className="tr-stack">
            <div className="tr-field">
              <label htmlFor={nameId}>Name</label>
              <input
                id={nameId}
                className="tr-number"
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-invalid={addErrors.name ? true : undefined}
                aria-describedby={addErrors.name ? `${nameId}-error` : undefined}
              />
              {addErrors.name && (
                <p id={`${nameId}-error`} className="tr-error">
                  {addErrors.name}
                </p>
              )}
            </div>
            <AmountField
              key={String(adding)}
              id={`${nameId}-amount`}
              label="Amount each month"
              valueFils={0}
              error={addErrors.amount ? amountError : undefined}
              onChange={setAmount}
            />
            <Button onClick={add}>Add item</Button>
          </div>
        </Sheet>
        {blocked && (
          <p className="tr-error" id="protect-blocked">
            Fix the items marked above to continue.
          </p>
        )}
        <Button
          disabled={blocked}
          aria-describedby={blocked ? "protect-blocked" : undefined}
          onClick={() => {
            updateSettings({ story: "farah" });
            navigate({ to: "/app/$story/proposal", params: { story: "farah" } });
          }}
        >
          Protect these and continue
        </Button>
        <VisuallyHidden>{items.filter((i) => i.on).length} items protected</VisuallyHidden>
      </div>
    </AppShell>
  );
}
