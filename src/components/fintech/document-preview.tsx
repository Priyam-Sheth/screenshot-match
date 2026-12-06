import { useEffect, useState } from "react";
import { Button } from "@/components/ui/app-kit";
import { demoDocument } from "@/lib/demo-pdf";

export function DocumentPreview({
  title,
  lines,
  filename,
}: {
  title: string;
  lines: readonly string[];
  filename: string;
}) {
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
          title={`${title} PDF preview`}
          src={`${url}#toolbar=0&navpanes=0`}
        />
      )}
      <details className="fs-disclosure">
        <summary>Read document details</summary>
        <ul className="fs-list">
          {lines.map((line, index) => (
            <li key={index}>{line}</li>
          ))}
        </ul>
      </details>
      {url && (
        <Button asChild variant="secondary">
          <a href={url} download={filename}>
            Download PDF
          </a>
        </Button>
      )}
    </div>
  );
}
