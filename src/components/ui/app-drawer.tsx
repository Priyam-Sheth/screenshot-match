import { useRef, useState, type ReactNode } from "react";
import { X } from "@phosphor-icons/react/dist/csr/X";
import { Drawer } from "vaul";
import { Button } from "./button";

const detents = [0.55, 0.92];

export function AppDrawer({
  title,
  description,
  trigger,
  children,
  defaultOpen = false,
  open,
  onOpenChange,
  headingLevel: Heading = "h2",
  full = false,
  initialFocus,
  restoreFocus = true,
}: {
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
}) {
  const [snap, setSnap] = useState<number | string | null>(full ? detents[1]! : detents[0]!);
  const heading = useRef<HTMLHeadingElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const previous = useRef<HTMLElement | null>(null);
  return (
    <Drawer.Root
      {...(open === undefined ? {} : { open })}
      defaultOpen={defaultOpen}
      onOpenChange={(next) => {
        if (next) setSnap(full ? detents[1]! : detents[0]!);
        onOpenChange?.(next);
      }}
      snapPoints={detents}
      activeSnapPoint={snap}
      setActiveSnapPoint={setSnap}
      fadeFromIndex={0}
      handleOnly
      autoFocus
      repositionInputs={false}
    >
      {trigger && <Drawer.Trigger asChild>{trigger}</Drawer.Trigger>}
      <Drawer.Portal>
        <Drawer.Overlay className="tr-dialog-overlay fs-drawer-overlay" />
        <Drawer.Content
          ref={content}
          className="fs-sheet fs-drawer"
          data-detent={snap === detents[0] ? "medium" : "large"}
          {...(description ? {} : { "aria-describedby": undefined })}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            previous.current =
              document.activeElement instanceof HTMLElement ? document.activeElement : null;
            const field = initialFocus && content.current?.querySelector<HTMLElement>(initialFocus);
            (field || heading.current)?.focus();
          }}
          onCloseAutoFocus={(event) => {
            if (!restoreFocus) event.preventDefault();
            else if (
              !trigger &&
              previous.current?.isConnected &&
              previous.current !== document.body
            ) {
              event.preventDefault();
              previous.current.focus();
            }
          }}
        >
          <Drawer.Handle className="fs-grabber" />
          <Drawer.Title asChild>
            <Heading ref={heading} tabIndex={-1}>
              {title}
            </Heading>
          </Drawer.Title>
          <Drawer.Close asChild>
            <Button variant="text" size="icon" className="tr-dialog-close" aria-label="Close">
              <X aria-hidden="true" />
            </Button>
          </Drawer.Close>
          <div className="fs-drawer-body">
            {description && <Drawer.Description>{description}</Drawer.Description>}
            {children}
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
