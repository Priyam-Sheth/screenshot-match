import { recommendPlan } from "@/lib/money-profile/rules";
import { useCopy, useLanguage } from "@/i18n/language";
import { uaeTime } from "@/lib/uae-dates";
import { Check } from "@phosphor-icons/react/dist/csr/Check";
import { Group, IconButton, ListRow, NavBar, NotificationCopy } from "@/components/ui/app-kit";
import { NotificationIcon } from "@/components/ui/row-icon";
import { useAppStore, useWallet } from "@/state/store";

export function Inbox() {
  const t = useCopy();
  const language = useLanguage();
  const { notifications } = useWallet();
  const story = useAppStore((state) => state.story);
  const profile = useAppStore((state) => state.moneyProfiles[state.story]);
  const mix =
    profile?.saved && profile.investmentDecision === "later"
      ? recommendPlan(story, profile.saved).mix
      : undefined;
  const markRead = useAppStore((state) => state.markRead);
  return (
    <main className="fs-page">
      <NavBar title="Notifications" back="/app/home" />
      <Group>
        {mix && (
          <ListRow
            title="Your investing profile is ready"
            subtitle={t(
              {
                Steady: "Steady profile · Learn how a cautious approach can still fluctuate.",
                Balanced: "Balanced profile · Learn how diversification can spread risk.",
                Growth: "Growth profile · Learn what larger swings can mean for a long-term goal.",
              }[mix],
            )}
            to="/app/profile/money-profile"
          />
        )}
        {notifications.map((item) => (
          <ListRow
            key={item.id}
            title={
              <NotificationCopy
                message={item.title}
                amount={item.body.includes("{amount}") ? undefined : item.amount}
                values={item.data}
              />
            }
            subtitle={
              <>
                {item.body.startsWith("Paid out to ") && item.body.endsWith(".") ? (
                  t("Paid out to {name}.", { name: t(item.body.slice(12, -1)) })
                ) : (
                  <NotificationCopy
                    message={item.body}
                    amount={item.body.includes("{amount}") ? item.amount : undefined}
                    budget={item.budget}
                    values={item.data}
                  />
                )}
                {" · "}
                <bdi>{uaeTime(...(item.time ?? [14, 41]), language)}</bdi>
              </>
            }
            to={item.path}
            onClick={() => markRead(item.id)}
            swipe={() => markRead(item.id)}
            leading={
              <span className="fs-inbox-mark">
                <NotificationIcon item={item} />
                {!item.read && (
                  <>
                    <span className="fs-unread" aria-hidden="true" />
                    <span className="sr-only">{t("Unread")}</span>
                  </>
                )}
              </span>
            }
          />
        ))}
      </Group>
      {notifications.some((item) => !item.read) && (
        <IconButton
          label="Mark all notifications as read"
          onClick={() => notifications.forEach((item) => markRead(item.id))}
        >
          <Check aria-hidden="true" />
        </IconButton>
      )}
    </main>
  );
}
