export function Headline({
  id,
  lines,
  words,
}: {
  id: string;
  lines: readonly string[];
  words: readonly string[];
}) {
  return (
    <h1 id={id} aria-label={`${lines.join(" ")} ${words[0]}.`}>
      {lines.map((line, position) => (
        <span key={line} aria-hidden="true">
          {line}
          {position === lines.length - 1 && (
            <>
              {" "}
              <span>{words[0]}.</span>
            </>
          )}
        </span>
      ))}
    </h1>
  );
}
