import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export function StatCard({
  title,
  value,
  subValue,
  tag,
  trend,
  trendTone = 'neutral',
  metaItems = [],
  className,
}) {
  const toneClass =
    trendTone === 'positive'
      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
      : trendTone === 'danger'
        ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
        : 'bg-accent text-accent-foreground'

  return (
    <Card className={cn('transition-colors hover:border-primary/35', className)}>
      <CardContent className="p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium text-foreground">{title}</span>
          {tag && (
            <span className="rounded-full border border-border bg-secondary/70 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
              {tag}
            </span>
          )}
        </div>

        <div className="mt-3 flex items-baseline gap-1">
          <span className="text-3xl font-bold tracking-tight text-foreground tabular-nums">
            {value}
          </span>
          {subValue && (
            <span className="text-base font-medium text-muted-foreground/70 tabular-nums">
              {subValue}
            </span>
          )}
        </div>

        <div className="mt-4 flex flex-col items-start gap-2.5">
          {trend && (
            <span
              className={cn(
                'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
                toneClass
              )}
            >
              {trend}
            </span>
          )}

          {metaItems.length > 0 && (
            <div className="flex flex-col gap-1.5">
              {metaItems.map((item, idx) => {
                const Icon = item.icon
                return (
                  <div
                    key={idx}
                    className="flex items-center gap-2 text-xs text-muted-foreground"
                  >
                    {Icon && (
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-primary">
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                    )}
                    <span>{item.label}</span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
