import { useEffect, useRef, useState } from "react";
import { SKELETON_DURATION_MS } from "@/constants";

/**
 * `true` while `active`, and for at least `ms` after it became active.
 *
 * A skeleton only shows while something is actually loading: a page that
 * opens with its data already cached never shows one. Once shown, it stays
 * `ms` at least, so a fast response does not flash it for a single frame.
 */
export function useMinimumVisible(active: boolean, ms: number = SKELETON_DURATION_MS) {
  const [wasActive, setWasActive] = useState(active);
  const [holding, setHolding] = useState(active);
  const startedAt = useRef(0);

  // Became active: hold (adjusting state while rendering, as React recommends
  // for reacting to a prop change).
  if (active !== wasActive) {
    setWasActive(active);
    if (active) setHolding(true);
  }

  useEffect(() => {
    if (active) {
      startedAt.current = performance.now();
      return;
    }
    if (!holding) return;
    // No longer loading: let go once the minimum time is over.
    const remaining = Math.max(0, ms - (performance.now() - startedAt.current));
    const timer = window.setTimeout(() => setHolding(false), remaining);
    return () => window.clearTimeout(timer);
  }, [active, holding, ms]);

  return active || holding;
}
