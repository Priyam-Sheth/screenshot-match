import { Group, ListRow, Switch } from "@/components/ui/app-kit";
import { useAppStore, useWallet } from "@/state/store";
import { useCopy } from "@/i18n/language";
import { Screen } from "./shared";

export function HalalSettings() {
  const t = useCopy();
  const enabled = useWallet().halalInvesting === true;
  return (
    <Screen title="Halal investing" back="/app/profile">
      <p>{t("See Sharia-screened investments and an example of Islamic profit on cash.")}</p>
      <Group>
        <ListRow
          title="Halal only"
          trailing={
            <Switch
              aria-label="Halal only"
              checked={enabled}
              onCheckedChange={(halalInvesting) =>
                useAppStore.getState().updateWallet({
                  halalInvesting,
                  halal: halalInvesting ? "yes" : "no",
                })
              }
            />
          }
        />
        {enabled && <ListRow title="Zakat estimate" to="/app/settings/zakat" />}
      </Group>
    </Screen>
  );
}
