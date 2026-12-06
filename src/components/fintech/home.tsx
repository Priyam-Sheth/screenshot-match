import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowDownLeft } from "@phosphor-icons/react/dist/csr/ArrowDownLeft";
import { ArrowUpRight } from "@phosphor-icons/react/dist/csr/ArrowUpRight";
import { Eye } from "@phosphor-icons/react/dist/csr/Eye";
import { EyeSlash } from "@phosphor-icons/react/dist/csr/EyeSlash";
import { MagnifyingGlass } from "@phosphor-icons/react/dist/csr/MagnifyingGlass";
import { motion, useReducedMotion } from "framer-motion";
import {
  AmountText,
  Button,
  Group,
  IconButton,
  ListRow,
  Monogram,
  NavBar,
  SectionHeader,
  Sheet,
  Stepper,
} from "@/components/ui/app-kit";
import { potIds, potWhy, profiles } from "@/data/app-demo";
import { potNames, scenarios, type PotId } from "@/data/scenarios";
import { useAppStore, useWallet, walletTotal } from "@/state/store";
import { AccountChart } from "./chart";
import { Action, DetailLine, Empty, Screen, TransactionRow } from "./shared";

export function Home() {
  const story = useAppStore((state) => state.story);
  const hidden = useAppStore((state) => state.hiddenAmounts);
  const reduced = useAppStore((state) => state.reduceMotion);
  const systemReduced = useReducedMotion();
  const hide = useAppStore((state) => state.setPreferences);
  const wallet = useWallet();
  return (
    <main className="fs-page">
      <NavBar
        inbox
        leading={
          <IconButton label="Profile" to="/app/profile">
            <Monogram text={profiles[story].initials} neutral />
          </IconButton>
        }
      >
        <IconButton
          label="Search investments"
          to="/app/invest/search"
          state={{ searchOrigin: "/app/home" }}
        >
          <MagnifyingGlass aria-hidden="true" />
        </IconButton>
      </NavBar>
      <h1 className="sr-only">Home</h1>
      <AccountChart
        value={walletTotal(wallet)}
        movement={story === "arjun" ? 18240 : 28863}
        label="Total value"
        roll
        action={
          <IconButton
            label={hidden ? "Show amounts" : "Hide amounts"}
            onClick={() => hide({ hiddenAmounts: !hidden })}
          >
            {hidden ? <EyeSlash /> : <Eye />}
          </IconButton>
        }
      />
      <Group title="Cash">
        <ListRow
          title="Available cash"
          subtitle="3.50% a year (Example)"
          trailing={<AmountText value={wallet.cash} roll />}
        />
      </Group>
      <div className="fs-actions">
        <Action to="/app/payments/add" secondary>
          <ArrowDownLeft size={18} /> Add money
        </Action>
        <Action to="/app/payments/send" secondary>
          <ArrowUpRight size={18} /> Send
        </Action>
      </div>
      <section className="fs-group">
        <SectionHeader>Pots</SectionHeader>
        <motion.ul
          className="fs-pots-grid"
          {...(!reduced && !systemReduced ? { layoutId: "allocation" } : {})}
        >
          {potIds.map((id) => (
            <motion.li key={id} {...(!reduced && !systemReduced ? { layoutId: `pot-${id}` } : {})}>
              <Link to="/app/home/pot/$pot" params={{ pot: id }}>
                <strong>{potNames[id]}</strong>
                <AmountText value={wallet.pots[id]} roll />
                <progress
                  aria-label={`${potNames[id]} target`}
                  value={Math.min(wallet.pots[id], wallet.targets[id])}
                  max={wallet.targets[id] || 1}
                />
              </Link>
            </motion.li>
          ))}
        </motion.ul>
      </section>
      <Group title="Payday">
        <ListRow
          title={
            wallet.approved
              ? "December plan approved"
              : wallet.salaryPosted
                ? "Plan ready"
                : "Payday in 4 days"
          }
          subtitle={
            wallet.approved ? (
              <>
                <AmountText value={scenarios[story].salary} /> split
              </>
            ) : (
              "Plan ready to review"
            )
          }
          to="/app/payday/proposal"
        />
      </Group>
      {wallet.approved && (
        <div
          className="fs-allocation"
          role="img"
          aria-label="December salary split across Bills, Home, Safety, Grow and Left to spend"
        >
          {[
            ...potIds.map((id) => wallet.draft[id]),
            scenarios[story].salary - potIds.reduce((sum, id) => sum + wallet.draft[id], 0),
          ].map((amount, index) => (
            <span
              key={index}
              style={{
                flex: amount,
                background: ["#151515", "#535b62", "#7d776d", "#8d9a8b", "#d0d0d0"][index],
              }}
            />
          ))}
        </div>
      )}
      <Group title="Recent">
        {wallet.history
          .filter((item) => item.kind !== "Pots")
          .slice(0, 4)
          .map((transaction) => (
            <TransactionRow key={transaction.id} transaction={transaction} />
          ))}
        <ListRow title="See all" to="/app/payments/transactions" />
      </Group>
    </main>
  );
}
export function PotDetail({ pot }: { pot: PotId }) {
  const wallet = useWallet();
  const reduced = useAppStore((state) => state.reduceMotion);
  const systemReduced = useReducedMotion();
  const [destination, setDestination] = useState<PotId | "cash">("cash");
  const [amount, setAmount] = useState(0);
  const [target, setTarget] = useState(wallet.targets[pot] / 100);
  const [sheet, setSheet] = useState<"move" | "target" | null>(null);
  const [notice, setNotice] = useState("");
  const history = wallet.history.filter((item) => item.pot === pot);
  return (
    <Screen title={potNames[pot]} back="/app/home">
      <motion.p
        className="fs-price-title"
        {...(!reduced && !systemReduced ? { layoutId: `pot-${pot}` } : {})}
      >
        <AmountText value={wallet.pots[pot]} roll />
      </motion.p>
      <dl>
        <DetailLine label="Target">
          <AmountText value={wallet.targets[pot]} />
        </DetailLine>
        <DetailLine label="For">{potWhy[pot]}</DetailLine>
      </dl>
      <div className="fs-actions">
        <Button
          onClick={() => {
            setAmount(0);
            setSheet("move");
          }}
        >
          Move money
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            setTarget(wallet.targets[pot] / 100);
            setSheet("target");
          }}
        >
          Edit target
        </Button>
      </div>
      <p role="status" className="fs-muted">
        {notice}
      </p>
      <Group title="History">
        {history.map((item) => (
          <TransactionRow key={item.id} transaction={item} />
        ))}
      </Group>
      {!history.length && <Empty text="No movements in this pot." />}
      <Sheet
        title={sheet === "target" ? "Edit target" : "Move money"}
        open={sheet !== null}
        onOpenChange={(open) => {
          if (!open) setSheet(null);
        }}
      >
        {sheet === "target" ? (
          <>
            <Stepper
              label="Target in AED"
              value={target}
              min={0}
              max={100000}
              step={0.01}
              onChange={setTarget}
            />
            <Button
              onClick={() => {
                useAppStore.getState().updateWallet({
                  targets: { ...wallet.targets, [pot]: Math.round(target * 100) },
                });
                setSheet(null);
                setNotice("Target updated");
              }}
            >
              Save target
            </Button>
          </>
        ) : (
          <>
            <label className="fs-field">
              Destination
              <select
                value={destination}
                onChange={(event) => setDestination(event.target.value as PotId | "cash")}
              >
                <option value="cash">Cash</option>
                {potIds
                  .filter((id) => id !== pot)
                  .map((id) => (
                    <option key={id} value={id}>
                      {potNames[id]}
                    </option>
                  ))}
              </select>
            </label>
            <Stepper
              label="Amount in AED"
              value={amount}
              min={0}
              max={wallet.pots[pot] / 100}
              step={0.01}
              onChange={setAmount}
            />
            <Button
              disabled={!amount}
              onClick={() => {
                if (useAppStore.getState().move(pot, destination, Math.round(amount * 100))) {
                  setSheet(null);
                  setNotice("Money moved");
                }
              }}
            >
              Move money
            </Button>
          </>
        )}
      </Sheet>
    </Screen>
  );
}
