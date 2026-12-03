import { cn } from '@/lib/utils'

// Clean fallback shown when loading=true before `npm run bones` generates exact DOM bones
export function SkeletonFallback({ rows = 4, className }) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-border bg-card p-5 shadow-xs space-y-3',
        className
      )}
    >
      <div className="h-4 w-44 animate-pulse rounded-full bg-secondary" />
      <div className="h-3 w-64 animate-pulse rounded-full bg-secondary/70" />
      <div className="space-y-2.5 pt-2">
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="h-10 w-full animate-pulse rounded-xl bg-secondary/80"
          />
        ))}
      </div>
    </div>
  )
}
