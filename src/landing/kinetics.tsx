import { lazy, Suspense, type CSSProperties, type ReactNode } from "react";
import { useActiveLoop, useHeroWord, useLandingReducedMotion, useVisible } from "./motion";
import type { RollFormat } from "./rolling-number";

const AnimatedNumber = lazy(() => import("./rolling-number"));

export function Headline({
  id,
  lines,
  words,
}: {
  id: string;
  lines: readonly string[];
  words: readonly string[];
}) {
  const [ref, visible] = useVisible<HTMLHeadingElement>();
  const reduced = useLandingReducedMotion();
  const ticking = useActiveLoop(visible, reduced);
  const next = useHeroWord(ticking);
  const index = reduced ? 0 : next;
  return (
    <h1 id={id} ref={ref} aria-label={`${lines.join(" ")} ${words[0]}.`}>
      {lines.map((line, position) => (
        <span className="landing-line" aria-hidden="true" key={line}>
          <span style={{ "--stagger": `${position * 60}ms` } as CSSProperties}>
            {line}
            {position === lines.length - 1 && (
              <>
                {" "}
                <span className="landing-word" key={index}>
                  {words[index]}.
                </span>
              </>
            )}
          </span>
        </span>
      ))}
    </h1>
  );
}

export function Roll({
  value,
  initial = 0,
  format,
  children,
}: {
  value: number;
  initial?: number;
  format?: RollFormat;
  children: ReactNode;
}) {
  const [ref, visible] = useVisible<HTMLSpanElement>({ rootMargin: "0px 0px -3% 0px", once: true });
  const reduced = useLandingReducedMotion();
  const rolling = visible && !reduced;
  return (
    <span ref={ref} className="landing-roll" data-rolling={rolling}>
      {rolling ? (
        <>
          <span className="sr-only">{children}</span>
          <span className="landing-roll-size" aria-hidden="true">
            {children}
          </span>
          <span className="landing-roll-value" aria-hidden="true">
            <Suspense fallback={children}>
              <AnimatedNumber value={value} initial={initial} {...(format ? { format } : {})} />
            </Suspense>
          </span>
        </>
      ) : (
        children
      )}
    </span>
  );
}
