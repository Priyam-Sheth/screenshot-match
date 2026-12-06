import { Bell } from "@phosphor-icons/react/dist/csr/Bell";
import { Check } from "@phosphor-icons/react/dist/csr/Check";
import { Group, IconButton, ListRow, NavBar } from "@/components/ui/app-kit";
import { useAppStore, useWallet } from "@/state/store";

export function Inbox() {
  const { notifications } = useWallet();
  const markRead = useAppStore((state) => state.markRead);
  return (
    <main className="fs-page">
      <NavBar title="Notifications" back="/app/home" />
      <Group>
        {notifications.map((item) => (
          <ListRow
            key={item.id}
            title={item.title}
            subtitle={item.body}
            to={item.path}
            onClick={() => markRead(item.id)}
            swipe={() => markRead(item.id)}
            leading={
              <span className="fs-inbox-mark">
                <Bell size={20} aria-hidden="true" />
                {!item.read && (
                  <>
                    <span className="fs-unread" aria-hidden="true" />
                    <span className="sr-only">Unread</span>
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
