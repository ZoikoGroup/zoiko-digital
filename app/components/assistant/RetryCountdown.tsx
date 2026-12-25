import { useEffect, useState } from "react";

const secondsLeft = (until: number) => Math.max(Math.ceil((until - Date.now()) / 1000), 0);

/** Visual only: the notice around it is announced once, not every second. */
export default function RetryCountdown({ until }: { until: number }) {
  const [seconds, setSeconds] = useState(() => secondsLeft(until));
  useEffect(() => {
    const timer = setInterval(() => setSeconds(secondsLeft(until)), 1000);
    return () => clearInterval(timer);
  }, [until]);
  return <p aria-hidden="true">You can send again in {seconds}s.</p>;
}
