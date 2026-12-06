import { AmountText, Group, ListRow, NavBar } from "@/components/ui/app-kit";
import { useAppStore, useWallet, holdingsValue, walletTotal } from "@/state/store";

export function TabEntry({ tab }: { tab: "Home" | "Invest" | "Payday" | "Payments" | "Profile" }) {
  const story = useAppStore((state) => state.story);
  const wallet = useWallet();
  const proposal = `/app/${story}/proposal`;
  return (
    <main className="fs-page">
      <NavBar title={tab} inbox={tab === "Home" || tab === "Invest"} />
      {tab === "Home" && <><p className="fs-price-title"><AmountText value={walletTotal(wallet)} /></p>
        <Group title="Payday"><ListRow title="Plan ready" to={proposal} /></Group></>}
      {tab === "Invest" && <p className="fs-price-title"><AmountText value={holdingsValue(wallet)} /></p>}
      {tab === "Payday" && <Group><ListRow title="Review plan" to={proposal} /><ListRow title="Set your limits" to="/app/settings/limits" /></Group>}
      {tab === "Payments" && <Group><ListRow title="Activity" to="/app/activity" /></Group>}
      {tab === "Profile" && <Group><ListRow title="Settings" to="/app/settings" /></Group>}
    </main>
  );
}
