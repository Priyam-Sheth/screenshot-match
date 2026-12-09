import { AmountText, Group, ListRow } from "@/components/ui/app-kit";
import { GlobeHemisphereEast } from "@phosphor-icons/react/dist/csr/GlobeHemisphereEast";
import { aaniContact, aaniStatus } from "@/data/aani";
import { useCopy } from "@/i18n/language";
import { aaniActivity } from "@/state/aani";
import { useWallet } from "@/state/store";
import { Action, Screen } from "./shared";
import { RecentTransfers } from "./recent-transfers";

export function AaniMark() {
  return <img className="fs-aani-mark" src="/logos/aani.svg" alt="Aani" width={76} height={36} />;
}

export function SendOptions() {
  return (
    <Screen title="Send money" back="/app/payments">
      <Group>
        <ListRow
          title="To someone in the UAE"
          subtitle="Aani · instant"
          leading={<AaniMark />}
          to="/app/payments/aani"
        />
        <ListRow
          title="Abroad"
          subtitle="Family transfers"
          leading={
            <span className="fs-row-icon">
              <GlobeHemisphereEast size={22} aria-hidden="true" />
            </span>
          }
          to="/app/payments/send-abroad"
        />
      </Group>
      <Action to="/app/payments/aani?mode=request" secondary>
        Request money
      </Action>
      <RecentTransfers />
    </Screen>
  );
}

export function AaniTransfers() {
  const t = useCopy();
  const wallet = useWallet();
  return (
    <Group title="Aani">
      {aaniActivity(wallet).map((item) => (
        <ListRow
          key={item.id}
          title={item.label ?? <bdi>{t(aaniContact(item.contact).name)}</bdi>}
          subtitle={`${t(item.direction === "incoming" ? "Money request" : item.direction === "request" ? "Requested" : "Aani")} · ${t(aaniStatus[item.status])}`}
          trailing={<AmountText value={item.amount} />}
          to={
            item.direction === "incoming"
              ? `/app/payments/aani?mode=incoming&request=${item.id}`
              : item.direction === "request"
                ? undefined
                : `/app/payments/transaction/${item.id}`
          }
        />
      ))}
    </Group>
  );
}
