const asPdfText = (text: string) =>
  text
    .normalize("NFKD")
    .replace(/\p{Mark}+/gu, "")
    .replace(/[^\x20-\x7e]/g, "-")
    .replace(/[\\()]/g, "\\$&");

export function demoDocument(title: string, lines: readonly string[]) {
  const text = (size: number, x: number, y: number, value: string) =>
    `BT /F1 ${size} Tf ${x} ${y} Td (${asPdfText(value)}) Tj ET`;
  const body =
    [
      text(12, 48, 792, "TRADE REPUBLIC UAE"),
      text(25, 48, 744, title),
      "0.64 G 48 724 m 546 724 l S",
      ...lines.map((line, index) => text(13, 48, 688 - index * 26, line.slice(0, 76))),
      "0.64 G 48 95 m 546 95 l S",
      text(10, 48, 72, "Prototype with demo data. Not an offer of financial services."),
      text(10, 513, 72, "1 / 1"),
    ].join("\n") + "\n";
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Count 1 /Kids [3 0 R] >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 5 0 R /Resources << /Font << /F1 4 0 R >> >> >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${body.length} >>\nstream\n${body}endstream`,
  ];
  let document = "%PDF-1.4\n";
  const refs = ["0000000000 65535 f "];
  for (const [index, object] of objects.entries()) {
    refs.push(`${String(document.length).padStart(10, "0")} 00000 n `);
    document += `${index + 1} 0 obj\n${object}\nendobj\n`;
  }
  const offset = document.length;
  document += `xref\n0 ${refs.length}\n${refs.join("\n")}\ntrailer\n<< /Size ${refs.length} /Root 1 0 R >>\nstartxref\n${offset}\n%%EOF\n`;
  return document;
}
