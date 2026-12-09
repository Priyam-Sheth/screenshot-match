import { useEffect, useState } from "react";
import { Button } from "@/components/ui/app-kit";
import { demoDocument } from "@/lib/demo-pdf";
import { useCopy } from "@/i18n/language";

export function DocumentPreview({
  title,
  lines,
  filename,
}: {
  title: string;
  lines: readonly string[];
  filename: string;
}) {
  const t = useCopy();
  const [url, setUrl] = useState("");
  const content = lines.join("\n");
  useEffect(() => {
    const objectUrl = URL.createObjectURL(
      new Blob([demoDocument(title, content.split("\n"))], { type: "application/pdf" }),
    );
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [title, content]);
  return (
    <div className="fs-block">
      {url && (
        <iframe
          className="fs-pdf"
          title={t("{title} PDF preview", { title: t(title) })}
          src={`${url}#toolbar=0&navpanes=0`}
        />
      )}
      <details className="fs-disclosure">
        <summary>{t("Read document details")}</summary>
        <ul className="fs-list">
          {lines.map((line, index) => (
            <li key={index}>{line}</li>
          ))}
        </ul>
      </details>
      {url && (
        <Button asChild variant="secondary">
          <a href={url} download={filename}>
            {t("Download PDF")}
          </a>
        </Button>
      )}
    </div>
  );
}
