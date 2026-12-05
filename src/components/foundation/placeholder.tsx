import { AppShell } from "@/components/layouts/app-shell";
import { Button } from "@/components/foundation/primitives";
import { useDemo } from "@/context/demo-context";
import type { Story } from "@/data/scenarios";
export function AppPlaceholder({
  title,
  story,
  reset = false,
}: {
  title: string;
  story?: Story;
  reset?: boolean;
}) {
  const { settings, resetDemo } = useDemo();
  return (
    <AppShell title={title} story={story ?? settings.story}>
      <h1 className="tr-app-title">{title}</h1>
      {reset && (
        <Button variant="secondary" className="tr-settings-reset" onClick={resetDemo}>
          Reset demo
        </Button>
      )}
    </AppShell>
  );
}
