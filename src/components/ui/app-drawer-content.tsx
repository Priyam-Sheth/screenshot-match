import { useRef, useState } from "react";
import { X } from "@phosphor-icons/react/dist/csr/X";
import { Drawer } from "vaul";
import { Button } from "./button";
import type { AppDrawerProps } from "./app-drawer";
import { useCopy, useLanguage } from "@/i18n/language";

const detents = [0.55, 0.92];

export function AppDrawerContent({
  title,
  description,
  children,
  open,
  onOpenChange,
  headingLevel: Heading = "h2",
  full = false,
  initialFocus,
  restoreFocus = true,
}: Omit<AppDrawerProps, "trigger" | "defaultOpen">) {
  const t = useCopy();
  const language = useLanguage();
  const [snap, setSnap] = useState<number | string | null>(full ? detents[1]! : detents[0]!);
  const heading = useRef<HTMLHeadingElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const previous = useRef<HTMLElement | null>(null);
  const container =
    typeof document === "undefined" ? null : document.getElementById("app-drawer-layer");
  return (
    <Drawer.Root
      {...(open === undefined ? {} : { open })}
      onOpenChange={(next) => {
        if (next) setSnap(full ? detents[1]! : detents[0]!);
        onOpenChange?.(next);
      }}
      snapPoints={detents}
      activeSnapPoint={snap}
      setActiveSnapPoint={setSnap}
      fadeFromIndex={0}
      container={container}
      handleOnly
      autoFocus
      repositionInputs={false}
    >
      <Drawer.Portal container={container}>
        <Drawer.Overlay className="tr-dialog-overlay fs-drawer-overlay" />
        <Drawer.Content
          ref={content}
          lang={language}
          dir={language === "ar" ? "rtl" : "ltr"}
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
            else if (previous.current?.isConnected && previous.current !== document.body) {
              event.preventDefault();
              previous.current.focus();
            }
          }}
        >
          <Drawer.Handle className="fs-grabber" />
          <Drawer.Title asChild>
            <Heading ref={heading} tabIndex={-1}>
              {t(title)}
            </Heading>
          </Drawer.Title>
          <Drawer.Close asChild>
            <Button variant="text" size="icon" className="tr-dialog-close" aria-label={t("Close")}>
              <X aria-hidden="true" />
            </Button>
          </Drawer.Close>
          <div className="fs-drawer-body">
            {description && <Drawer.Description>{t(description)}</Drawer.Description>}
            {children}
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
