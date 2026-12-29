import { useMediaQuery } from '@/lib/useMediaQuery'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  analyticsTooltipProps,
  dateRangeForBucket,
  formatAxisDate,
  formatCount,
  formatDateRange,
  seriesColor,
} from './chartUtils'

type Series = { key: string; label: string }

/**
 * Per-bucket values and the running total as two small charts on the same dates,
 * instead of one chart with two y-axes.
 */
export function SplitTrendChart({
  ariaLabel,
  bucket,
  cumulative,
  cumulativeDomain,
  data,
  perBucket,
}: {
  ariaLabel: string
  bucket: string
  cumulative: Series
  cumulativeDomain: [number, number]
  data: readonly object[]
  perBucket: Series
}) {
  const animate = !useMediaQuery('(prefers-reduced-motion: reduce)')
  const tooltip = (label: string) => ({
    ...analyticsTooltipProps,
    formatter: (value: unknown) => [formatCount(Number(value)), label],
    labelFormatter: (date: unknown) => {
      const period = dateRangeForBucket(String(date), bucket)
      return formatDateRange(period.start, period.end)
    },
  })

  return (
    <div aria-label={ariaLabel} className="grid gap-3" role="group">
      <figure className="m-0 min-w-0">
        <figcaption className="mb-1 text-xs font-semibold tracking-[0.04em] text-ink-3 uppercase">
          {perBucket.label}
        </figcaption>
        <div className="h-36 min-w-0">
          <ResponsiveContainer>
            <BarChart data={data} margin={{ left: 0, right: 8, top: 4 }}>
              <CartesianGrid stroke="var(--color-line-soft)" vertical={false} />
              <XAxis dataKey="date" hide />
              <YAxis allowDecimals={false} tickLine={false} width={44} />
              <Tooltip {...tooltip(perBucket.label)} />
              <Bar
                isAnimationActive={animate}
                dataKey={perBucket.key}
                fill={seriesColor}
                maxBarSize={32}
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </figure>
      <figure className="m-0 min-w-0">
        <figcaption className="mb-1 text-xs font-semibold tracking-[0.04em] text-ink-3 uppercase">
          {cumulative.label}
        </figcaption>
        <div className="h-40 min-w-0">
          <ResponsiveContainer>
            <LineChart data={data} margin={{ left: 0, right: 8, top: 4 }}>
              <CartesianGrid stroke="var(--color-line-soft)" vertical={false} />
              <XAxis
                dataKey="date"
                tickLine={false}
                minTickGap={24}
                tickFormatter={(date: string) => formatAxisDate(date, bucket)}
              />
              <YAxis allowDecimals={false} domain={cumulativeDomain} tickLine={false} width={44} />
              <Tooltip {...tooltip(cumulative.label)} />
              <Line
                isAnimationActive={animate}
                dataKey={cumulative.key}
                dot={false}
                activeDot={{ r: 4, stroke: 'var(--color-surface)', strokeWidth: 2 }}
                stroke={seriesColor}
                strokeWidth={2}
                type="monotone"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </figure>
    </div>
  )
}
