import type { ReactNode } from "react";
import { AutoSkeleton } from "auto-skeleton-react";
import { useMinimumVisible } from "@/shared/hooks/use-minimum-delay";

/**
 * Renders `children` as an auto-generated skeleton while `loading` (a page's
 * first load or a network call), and for at least `VITE_SKELETON_DURATION_MS`
 * once shown. A page whose data is already cached opens straight away, so
 * switching between tabs never replays it.
 *
 * The skeleton is measured from the real DOM, so pages must render their normal
 * layout (with empty fallbacks such as `query.data?.content ?? []`) while
 * loading — not a spinner or an early return. Keep dialogs OUTSIDE this
 * wrapper so they are never skeletonised.
 */
export function PageSkeleton({
  loading = false,
  children,
}: {
  loading?: boolean;
  children: ReactNode;
}) {
  const visible = useMinimumVisible(loading);
  return <AutoSkeleton loading={visible}>{children}</AutoSkeleton>;
}
