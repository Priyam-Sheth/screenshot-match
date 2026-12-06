import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useReducedMotion } from "framer-motion";
import { Button, Money, Ring, VisuallyHidden } from "@/components/foundation/primitives";
import { useDemo } from "@/context/demo-context";
import { potNames, scenarios, type PotId, type Story } from "@/data/scenarios";

const order: readonly PotId[] = ["bills", "home", "safety", "grow"];
const ease = [0.2, 0.8, 0.2, 1] as const;

/** Counts whole dirhams so intermediate frames never show stray fils. */
function CountUp({
  to,
  delay,
  duration,
  run,
}: {
  to: number;
  delay: number;
  duration: number;
  run: boolean;
}) {
  const [value, setValue] = useState(run ? 0 : to);
  useEffect(() => {
    if (!run) {
      setValue(to);
      return;
    }
    setValue(0);
    const controls = animate(0, to, {
      delay,
      duration,
      ease,
      onUpdate: (v) => setValue(Math.round(v / 100) * 100),
      onComplete: () => setValue(to),
    });
    return () => controls.stop();
  }, [to, delay, duration, run]);
  return <Money amount={value} decorative />;
}

export function PaydaySplit({
  story,
  pots,
  leftToSpend,
}: {
  story: Story;
  pots?: Readonly<Record<PotId, number>>;
  leftToSpend?: number;
}) {
  const base = scenarios[story];
  const scenario = {
    ...base,
    pots: pots ?? base.pots,
    leftToSpend: leftToSpend ?? base.leftToSpend,
  };
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const systemReduced = useReducedMotion();
  const { settings } = useDemo();
  const still = Boolean(systemReduced) || settings.reduceMotion;
  const [round, setRound] = useState(0);
  const run = inView && !still && round > 0;
  const share = (amount: number) => Math.round((amount / scenario.salary) * 100);
  const date = scenario.payday.split(" ").slice(0, 2).join(" ");
  const show = (delay: number) =>
    run
      ? {
          initial: { opacity: 0 },
          animate: { opacity: 1 },
          transition: { delay, duration: 0.3, ease },
        }
      : { initial: false as const, animate: { opacity: 1 }, transition: { duration: 0 } };

  return (
    <div ref={ref} className="tr-split">
      <div key={round} className="tr-split-body" aria-hidden="true">
        <motion.p className="tr-split-label" {...show(0)}>
          Salary landed · {date}
        </motion.p>
        <p className="tr-split-salary">
          <CountUp to={scenario.salary} delay={0} duration={0.4} run={run} />
        </p>
        <ul className="tr-split-rows">
          {order.map((pot, index) => {
            const delay = 0.4 + index * 0.12;
            const amount = scenario.pots[pot];
            return (
              <motion.li key={pot} className="tr-split-row" {...show(delay)}>
                <RingFill percent={share(amount)} delay={delay} run={run} />
                <span className="tr-split-name">{potNames[pot]}</span>
                <CountUp to={amount} delay={delay} duration={0.5} run={run} />
              </motion.li>
            );
          })}
        </ul>
        <motion.p className="tr-split-left" {...show(1.3)}>
          <span>Left to spend</span>
          <Money amount={scenario.leftToSpend} decorative />
        </motion.p>
      </div>
      <div className="sr-only">
        <ul>
          <li>
            Salary landed on {scenario.payday}: <Money amount={scenario.salary} />
          </li>
          {order.map((pot) => (
            <li key={pot}>
              {potNames[pot]}: <Money amount={scenario.pots[pot]} />, {share(scenario.pots[pot])}%
              of salary
            </li>
          ))}
          <li>
            Left to spend: <Money amount={scenario.leftToSpend} />
          </li>
        </ul>
      </div>
      <Button
        variant="text"
        className="tr-split-replay"
        onClick={() => setRound((r) => r + 1)}
        disabled={still}
      >
        Replay
      </Button>
    </div>
  );
}

function RingFill({ percent, delay, run }: { percent: number; delay: number; run: boolean }) {
  const [value, setValue] = useState(run ? 0 : percent);
  useEffect(() => {
    if (!run) {
      setValue(percent);
      return;
    }
    setValue(0);
    const controls = animate(0, percent, { delay, duration: 0.5, ease, onUpdate: setValue });
    return () => controls.stop();
  }, [percent, delay, run]);
  return (
    <span aria-hidden="true" className="tr-split-ring">
      <Ring percentage={value} label="" />
    </span>
  );
}
