import { HelpCircle } from "lucide-react";
import { Button, Sheet } from "@/components/foundation/primitives";

export function AppHelp({ defaultOpen = false }: { defaultOpen?: boolean }) {
  return (
    <Sheet
      title="Help"
      defaultOpen={defaultOpen}
      description="Prototype with demo data. Not an offer of financial services."
      trigger={
        <Button variant="text" className="tr-app-help" aria-label="Help">
          <HelpCircle aria-hidden="true" />
          <span className="tr-help-label">Help</span>
        </Button>
      }
    />
  );
}
