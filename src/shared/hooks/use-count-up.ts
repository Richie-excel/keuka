import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * A number that counts up to `target` (ease-out), for a figure that should
 * feel alive when it appears. Shows `target` straight away for people who
 * turned motion off.
 */
export function useCountUp(target: number, durationMs = 1200): number {
  const reduceMotion = useReducedMotion();
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (reduceMotion) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - start) / durationMs, 1);
      setValue(target * (1 - (1 - progress) ** 3));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, durationMs, reduceMotion]);

  return reduceMotion ? target : value;
}
