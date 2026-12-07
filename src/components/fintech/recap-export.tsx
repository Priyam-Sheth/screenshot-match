import { useEffect, useState } from "react";
import { Button } from "@/components/ui/app-kit";
import { useCopy } from "@/i18n/language";
import type { RecapCard } from "@/lib/recap-png";

export function RecapExport({ card }: { card: RecapCard }) {
  const t = useCopy();
  const key = JSON.stringify(card);
  const [ready, setReady] = useState<{ key: string; file?: File }>();
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState("");

  useEffect(() => {
    let active = true;
    void import("@/lib/recap-png")
      .then(({ makeRecapPng }) => makeRecapPng(JSON.parse(key) as RecapCard))
      .then((file) => {
        if (active) setReady({ key, file });
      })
      .catch(() => {
        if (active) setReady({ key });
      });
    return () => {
      active = false;
    };
  }, [key, attempt]);

  const current = ready?.key === key ? ready : undefined;
  const file = current?.file;
  const canShare =
    file &&
    globalThis.matchMedia?.("(pointer: coarse)").matches &&
    typeof navigator.share === "function" &&
    navigator.canShare?.({ files: [file] });
  async function share() {
    if (!file) return;
    if (canShare) {
      try {
        await navigator.share({ files: [file], title: card.title });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = file.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus("Recap image downloaded");
  }
  return (
    <>
      {current && !file ? (
        <Button
          onClick={() => {
            setReady(undefined);
            setAttempt((value) => value + 1);
          }}
        >
          {t("Retry preparing image")}
        </Button>
      ) : (
        <Button disabled={!file} onClick={() => void share()}>
          {t(canShare ? "Share recap image" : "Download recap image")}
        </Button>
      )}
      {status && (
        <p className="fs-muted" role="status">
          {t(status)}
        </p>
      )}
    </>
  );
}
