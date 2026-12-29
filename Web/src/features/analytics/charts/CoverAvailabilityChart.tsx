import type { BookAnalyticsDto } from '@/api/types'
import { formatCount, formatPercent } from './chartUtils'

type CoverAvailabilityChartProps = {
  data: BookAnalyticsDto | undefined
}

export function CoverAvailabilityChart({ data }: CoverAvailabilityChartProps) {
  const statuses = data?.quality.coverStatuses ?? []
  const sources = data?.quality.coverSources ?? []

  if (!statuses.length && !sources.length) {
    return (
      <div className="grid min-h-56 place-items-center text-sm text-ink-2">
        0 cover records reported for this scope.
      </div>
    )
  }

  return (
    <div className="grid gap-4">
      <div className="grid gap-2">
        <h3 className="text-sm font-semibold text-ink">Cover status</h3>
        {statuses.map((item) => (
          <div
            className="flex flex-wrap items-center justify-between gap-3 text-sm"
            key={item.status}
          >
            <span className="font-semibold text-ink">{coverStatusLabel(item.status)}</span>
            <span className="text-ink-2">
              {formatCount(item.bookCount)} books · {formatPercent(item.shareOfBooks)}
            </span>
          </div>
        ))}
      </div>
      <div className="grid gap-2">
        <h3 className="text-sm font-semibold text-ink">Top cover providers</h3>
        {sources.length ? (
          sources.map((item) => (
            <div
              className="flex flex-wrap items-center justify-between gap-3 text-sm"
              key={item.source}
            >
              <span className="font-semibold text-ink">{item.source || 'Unknown provider'}</span>
              <span className="text-ink-2">
                {formatCount(item.bookCount)} books · {formatPercent(item.shareOfBooks)}
              </span>
            </div>
          ))
        ) : (
          <div className="text-sm text-ink-2">No cover providers reported.</div>
        )}
      </div>
    </div>
  )
}

function coverStatusLabel(status: string) {
  if (status === 'NotFound') return 'Not found'
  return status || 'Unknown status'
}
