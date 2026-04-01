import {
  addDays,
  addMonths,
  addWeeks,
  addYears,
  format,
  startOfMonth,
  startOfWeek,
  startOfYear,
  subDays,
  subMonths,
  subWeeks,
  subYears,
} from 'date-fns'

export type PeriodType = 'day' | 'week' | 'month' | 'year'

interface PeriodNavProps {
  period: PeriodType
  anchor: Date // start of the current period window
  onPeriodChange: (p: PeriodType) => void
  onAnchorChange: (d: Date) => void
}

function periodLabel(period: PeriodType, anchor: Date): string {
  switch (period) {
    case 'day':
      return format(anchor, 'EEE, MMM d, yyyy')
    case 'week': {
      const start = startOfWeek(anchor, { weekStartsOn: 1 })
      const end = addDays(start, 6)
      return `${format(start, 'MMM d')} – ${format(end, 'MMM d, yyyy')}`
    }
    case 'month':
      return format(anchor, 'MMMM yyyy')
    case 'year':
      return format(anchor, 'yyyy')
  }
}

function prev(period: PeriodType, anchor: Date): Date {
  switch (period) {
    case 'day':    return subDays(anchor, 1)
    case 'week':   return subWeeks(anchor, 1)
    case 'month':  return subMonths(anchor, 1)
    case 'year':   return subYears(anchor, 1)
  }
}

function next(period: PeriodType, anchor: Date): Date {
  switch (period) {
    case 'day':    return addDays(anchor, 1)
    case 'week':   return addWeeks(anchor, 1)
    case 'month':  return addMonths(anchor, 1)
    case 'year':   return addYears(anchor, 1)
  }
}

function todayAnchor(period: PeriodType): Date {
  const now = new Date()
  switch (period) {
    case 'day':   return now
    case 'week':  return startOfWeek(now, { weekStartsOn: 1 })
    case 'month': return startOfMonth(now)
    case 'year':  return startOfYear(now)
  }
}

const PERIODS: PeriodType[] = ['day', 'week', 'month', 'year']

export default function PeriodNav({ period, anchor, onPeriodChange, onAnchorChange }: PeriodNavProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 px-4 py-2 bg-gray-900 border-b border-gray-800">
      {/* Period type toggle */}
      <div className="flex bg-gray-800 rounded-lg p-0.5">
        {PERIODS.map((p) => (
          <button
            key={p}
            onClick={() => {
              onPeriodChange(p)
              onAnchorChange(todayAnchor(p))
            }}
            className={`px-3 py-1 text-xs font-semibold rounded-md capitalize transition-colors ${
              period === p
                ? 'bg-indigo-600 text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Prev / label / Next */}
      <div className="flex items-center gap-1">
        <button
          onClick={() => onAnchorChange(prev(period, anchor))}
          className="w-7 h-7 flex items-center justify-center rounded hover:bg-gray-800 text-gray-400 hover:text-white transition-colors"
          aria-label="Previous"
        >
          ‹
        </button>
        <span className="text-sm font-medium text-gray-200 min-w-[180px] text-center">
          {periodLabel(period, anchor)}
        </span>
        <button
          onClick={() => onAnchorChange(next(period, anchor))}
          className="w-7 h-7 flex items-center justify-center rounded hover:bg-gray-800 text-gray-400 hover:text-white transition-colors"
          aria-label="Next"
        >
          ›
        </button>
      </div>

      {/* Today */}
      <button
        onClick={() => onAnchorChange(todayAnchor(period))}
        className="px-3 py-1 text-xs font-semibold text-gray-400 hover:text-white border border-gray-700 hover:border-gray-500 rounded-md transition-colors"
      >
        Today
      </button>
    </div>
  )
}
