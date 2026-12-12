import { useState } from "react";
import { useReducedMotion } from "framer-motion";
import * as motion from "framer-motion/m";
import { AmountText, Button, Group, Sheet, Stepper } from "@/components/ui/app-kit";
import { potIds, potWhy, type SetAsideId } from "@/data/app-demo";
import { potNames } from "@/data/scenarios";
import { useCopy } from "@/i18n/language";
import { percentOf, rateText } from "@/lib/format/percent";
import { useAppStore, useWallet } from "@/state/store";
import { DetailLine, Empty, Screen, TransactionRow } from "./shared";

export function PotDetail({ pot }: { pot: SetAsideId }) {
  const t = useCopy();
  const wallet = useWallet();
  const reduced = useAppStore((state) => state.reduceMotion);
  const hidden = useAppStore((state) => state.hiddenAmounts);
  const systemReduced = useReducedMotion();
  const [destination, setDestination] = useState<SetAsideId | "cash">("cash");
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
        {!hidden && wallet.targets[pot] > 0 && (
          <DetailLine label="Progress">
            <bdi dir="ltr">{rateText(percentOf(wallet.pots[pot], wallet.targets[pot]))}</bdi>
          </DetailLine>
        )}
        <DetailLine label="For">{potWhy[pot]}</DetailLine>
      </dl>
      <div className="fs-actions">
        <Button
          onClick={() => {
            setAmount(0);
            setSheet("move");
          }}
        >
          {t("Move money")}
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            setTarget(wallet.targets[pot] / 100);
            setSheet("target");
          }}
        >
          {t("Edit target")}
        </Button>
      </div>
      <p role="status" className="fs-muted">
        {t(notice)}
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
              label="Target in dirhams"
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
              {t("Save target")}
            </Button>
          </>
        ) : (
          <>
            <label className="fs-field">
              {t("Destination")}
              <select
                value={destination}
                onChange={(event) => setDestination(event.target.value as SetAsideId | "cash")}
              >
                <option value="cash">{t("Cash")}</option>
                {potIds
                  .filter((id) => id !== pot)
                  .map((id) => (
                    <option key={id} value={id}>
                      {t(potNames[id])}
                    </option>
                  ))}
              </select>
            </label>
            <Stepper
              label="Amount in dirhams"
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
              {t("Move money")}
            </Button>
          </>
        )}
      </Sheet>
    </Screen>
  );
}
