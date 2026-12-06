import * as React from "react";
import * as SwitchPrimitives from "@radix-ui/react-switch";

import { cn } from "@/lib/utils";
import { useCopy } from "@/i18n/language";

const Switch = React.forwardRef<
  React.ElementRef<typeof SwitchPrimitives.Root>,
  React.ComponentPropsWithoutRef<typeof SwitchPrimitives.Root>
>(({ className, "aria-label": label, ...props }, ref) => {
  const t = useCopy();
  return (
    <SwitchPrimitives.Root
      className={cn("tr-switch disabled:cursor-not-allowed disabled:opacity-50", className)}
      {...props}
      aria-label={label ? t(label) : undefined}
      ref={ref}
    >
      <SwitchPrimitives.Thumb className={cn("tr-switch-thumb pointer-events-none")} />
    </SwitchPrimitives.Root>
  );
});
Switch.displayName = SwitchPrimitives.Root.displayName;

export { Switch };
