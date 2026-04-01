import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import type { BodyWeight, Exercise, WorkoutSet } from '../db'

// ── Body Weight Chart ──────────────────────────────────────────────────────────

interface BodyWeightChartProps {
  entries: BodyWeight[]
  range: '30d' | '90d' | '1y' | 'all'
}

function filterByRange(entries: BodyWeight[], range: string): BodyWeight[] {
  if (range === 'all') return entries
  const now = Date.now()
  const days = range === '30d' ? 30 : range === '90d' ? 90 : 365
  const cutoff = new Date(now - days * 86400000).toISOString().slice(0, 10)
  return entries.filter((e) => e.date >= cutoff)
}

export function BodyWeightChart({ entries, range }: BodyWeightChartProps) {
  const filtered = filterByRange([...entries].sort((a, b) => a.date.localeCompare(b.date)), range)
  const data = filtered.map((e) => ({ date: e.date.slice(5), weight: e.weightLbs }))

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-gray-600 text-sm">
        No body weight entries yet. Log your weight above.
      </div>
    )
  }

  const weights = data.map((d) => d.weight)
  const minW = Math.floor(Math.min(...weights) - 2)
  const maxW = Math.ceil(Math.max(...weights) + 2)

  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
        <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#6b7280' }} interval="preserveStartEnd" />
        <YAxis domain={[minW, maxW]} tick={{ fontSize: 10, fill: '#6b7280' }} unit=" lbs" />
        <Tooltip
          contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', fontSize: 12 }}
          labelStyle={{ color: '#9ca3af' }}
          itemStyle={{ color: '#6366f1' }}
        />
        <Line
          type="monotone"
          dataKey="weight"
          stroke="#6366f1"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, fill: '#6366f1' }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}

// ── Exercise Volume / Progress Chart ──────────────────────────────────────────

interface ExerciseChartProps {
  exercise: Exercise
  workoutSets: WorkoutSet[]
  metric: 'volume' | 'maxWeight' | 'totalReps'
}

function aggregateSets(sets: WorkoutSet[], metric: ExerciseChartProps['metric']) {
  const byDate = new Map<string, WorkoutSet[]>()
  for (const ws of sets) {
    if (!byDate.has(ws.date)) byDate.set(ws.date, [])
    byDate.get(ws.date)!.push(ws)
  }
  return [...byDate.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, rows]) => {
      const allSets = rows.flatMap((r) => r.sets)
      let value = 0
      switch (metric) {
        case 'volume':
          value = allSets.reduce((s, x) => s + x.reps * x.weight, 0)
          break
        case 'maxWeight':
          value = Math.max(...allSets.map((x) => x.weight))
          break
        case 'totalReps':
          value = allSets.reduce((s, x) => s + x.reps, 0)
          break
      }
      return { date: date.slice(5), value }
    })
}

const METRIC_LABEL: Record<ExerciseChartProps['metric'], string> = {
  volume: 'Volume (reps × lbs)',
  maxWeight: 'Max Weight (lbs)',
  totalReps: 'Total Reps',
}

export function ExerciseProgressChart({ exercise, workoutSets, metric }: ExerciseChartProps) {
  const relevant = workoutSets.filter((ws) => ws.exerciseId === exercise.id)
  const data = aggregateSets(relevant, metric)

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-gray-600 text-sm">
        No data logged for {exercise.name} yet.
      </div>
    )
  }

  const values = data.map((d) => d.value)
  const maxVal = Math.max(...values)

  // Personal best callout
  const pb = metric === 'maxWeight' ? maxVal : undefined

  return (
    <div className="flex flex-col gap-2">
      {pb !== undefined && (
        <div className="text-xs text-gray-400">
          Personal best:{' '}
          <span className="text-amber-400 font-semibold">{pb} lbs</span>
        </div>
      )}
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
          <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#6b7280' }} interval="preserveStartEnd" />
          <YAxis tick={{ fontSize: 10, fill: '#6b7280' }} />
          <Tooltip
            contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', fontSize: 12 }}
            labelStyle={{ color: '#9ca3af' }}
            itemStyle={{ color: '#818cf8' }}
            formatter={(val: number) => [val, METRIC_LABEL[metric]]}
          />
          <Legend wrapperStyle={{ fontSize: 11, color: '#9ca3af' }} />
          <Bar dataKey="value" name={METRIC_LABEL[metric]} fill="#6366f1" radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
