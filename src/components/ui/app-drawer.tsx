import {
  cloneElement,
  isValidElement,
  lazy,
  Suspense,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";

export type AppDrawerProps = {
  title: string;
  description?: string;
  trigger?: ReactNode;
  children?: ReactNode;
  defaultOpen?: boolean;
  open?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  headingLevel?: "h1" | "h2";
  full?: boolean | undefined;
  initialFocus?: string | undefined;
  restoreFocus?: boolean;
};

const load = () => import("./app-drawer-content");
const DrawerContent = lazy(async () => ({ default: (await load()).AppDrawerContent }));

export function AppDrawer({
  trigger,
  defaultOpen = false,
  open,
  onOpenChange,
  ...props
}: AppDrawerProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultOpen);
  const expanded = open ?? uncontrolled;
  const [visited, setVisited] = useState(expanded);
  if (expanded && !visited) setVisited(true);
  function change(next: boolean) {
    if (open === undefined) setUncontrolled(next);
    onOpenChange?.(next);
  }
  const button = isValidElement<{
    onClick?: (event: MouseEvent<HTMLElement>) => void;
    onPointerEnter?: () => void;
    "aria-haspopup"?: "dialog";
    "aria-expanded"?: boolean;
  }>(trigger)
    ? cloneElement(trigger, {
        "aria-haspopup": "dialog",
        "aria-expanded": expanded,
        onPointerEnter: () => {
          trigger.props.onPointerEnter?.();
          void load();
        },
        onClick: (event) => {
          trigger.props.onClick?.(event);
          if (!event.defaultPrevented) change(true);
        },
      })
    : trigger;
  return (
    <>
      {button}
      {(visited || expanded) && (
        <Suspense fallback={null}>
          <DrawerContent {...props} open={expanded} onOpenChange={change} />
        </Suspense>
      )}
    </>
  );
}
