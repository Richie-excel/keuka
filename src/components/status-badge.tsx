import { cn } from '@/lib/utils'

export type StatusTone = 'positive' | 'pending' | 'info' | 'negative' | 'neutral'

const TONE_CLASSES: Record<StatusTone, string> = {
  positive: 'bg-success-subtle text-success',
  pending: 'bg-warning-subtle text-warning',
  info: 'bg-info-subtle text-info',
  negative: 'bg-destructive-subtle text-destructive-text',
  neutral: 'bg-secondary text-foreground',
}

/**
 * A single mapping of business status -> tone lives here so "Paid" is
 * always green and "Overdue" is always red everywhere in the app, instead
 * of each page choosing its own colors and accidentally contradicting
 * another screen.
 */
export function StatusBadge({ label, tone }: { label: string; tone: StatusTone }) {
  return (
    <span className={cn('inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium', TONE_CLASSES[tone])}>
      {label}
    </span>
  )
}
