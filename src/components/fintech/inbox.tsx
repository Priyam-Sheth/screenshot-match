import { useCopy, useLanguage } from "@/i18n/language";
import { uaeTime } from "@/lib/uae-dates";
import { Bell } from "@phosphor-icons/react/dist/csr/Bell";
import { Check } from "@phosphor-icons/react/dist/csr/Check";
import { AmountText, Group, IconButton, ListRow, NavBar } from "@/components/ui/app-kit";
import { useAppStore, useWallet } from "@/state/store";

export function Inbox() {
  const t = useCopy();
  const language = useLanguage();
  const { notifications } = useWallet();
  const markRead = useAppStore((state) => state.markRead);
  return (
    <main className="fs-page">
      <NavBar title="Notifications" back="/app/home" />
      <Group>
        {notifications.map((item) => (
          <ListRow
            key={item.id}
            title={
              item.amount === undefined ? (
                item.title
              ) : (
                <>
                  {t(item.title)} · <AmountText value={item.amount} />
                </>
              )
            }
            subtitle={
              <>
                {item.body.startsWith("Paid out to ") && item.body.endsWith(".")
                  ? t("Paid out to {name}.", { name: t(item.body.slice(12, -1)) })
                  : t(
                      item.body,
                      item.data &&
                        Object.fromEntries(
                          Object.entries(item.data).map(([field, value]) => [field, t(value)]),
                        ),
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
                <Bell size={20} aria-hidden="true" />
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
