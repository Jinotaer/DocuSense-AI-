import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export function UrgencyBadge({ urgency }) {
  const variant =
    urgency === 'High' ? 'danger' : urgency === 'Medium' ? 'warning' : 'success'
  return <Badge variant={variant}>{urgency}</Badge>
}

export function StatusBadge({ status }) {
  const map = {
    Submitted: 'secondary',
    'Pending Verification': 'warning',
    Verified: 'default',
    Routed: 'info',
    Received: 'success',
    'Flagged (Other)': 'danger',
  }
  return <Badge variant={map[status] || 'secondary'}>{status}</Badge>
}

export function ConfidenceBar({ value, compact = false }) {
  const isHigh = value >= 80
  const isMid = value >= 60 && value < 80
  const barColor = isHigh
    ? 'bg-emerald-500'
    : isMid
      ? 'bg-amber-500'
      : 'bg-rose-500'
  const textColor = isHigh
    ? 'text-emerald-600 dark:text-emerald-400'
    : isMid
      ? 'text-amber-600 dark:text-amber-400'
      : 'text-rose-600 dark:text-rose-400'

  return (
    <div className={cn('w-full', compact ? 'max-w-[130px]' : '')}>
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className={cn('font-semibold tabular-nums', textColor)}>{value}%</span>
        {value < 75 && (
          <span className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
            Needs review
          </span>
        )}
      </div>
      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
        <div
          className={cn('h-full rounded-full transition-all duration-300', barColor)}
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        />
      </div>
    </div>
  )
}
