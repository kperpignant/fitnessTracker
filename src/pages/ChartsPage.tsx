import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db'
import BodyWeightTracker from '../components/BodyWeightTracker'
import { BodyWeightChart, ExerciseProgressChart } from '../components/ProgressChart'
import type { Exercise } from '../db'

type WeightRange = '30d' | '90d' | '1y' | 'all'
type Metric = 'volume' | 'maxWeight' | 'totalReps'

const METRIC_OPTIONS: { value: Metric; label: string }[] = [
  { value: 'maxWeight', label: 'Max Weight' },
  { value: 'volume', label: 'Volume (reps × lbs)' },
  { value: 'totalReps', label: 'Total Reps' },
]

const RANGE_OPTIONS: { value: WeightRange; label: string }[] = [
  { value: '30d', label: '30 days' },
  { value: '90d', label: '90 days' },
  { value: '1y', label: '1 year' },
  { value: 'all', label: 'All time' },
]

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="text-base font-semibold text-white">{children}</h2>
}

export default function ChartsPage() {
  const [weightRange, setWeightRange] = useState<WeightRange>('90d')
  const [selectedExerciseId, setSelectedExerciseId] = useState<number | null>(null)
  const [metric, setMetric] = useState<Metric>('maxWeight')

  const bodyWeights = useLiveQuery(() =>
    db.bodyWeights.orderBy('date').toArray(), []) ?? []
  const exercises = useLiveQuery(() => db.exercises.toArray(), []) ?? []
  const workoutSets = useLiveQuery(() => db.workoutSets.toArray(), []) ?? []
  const muscleGroups = useLiveQuery(() => db.muscleGroups.toArray(), []) ?? []

  const groupMap = new Map(muscleGroups.map((g) => [g.id, g]))

  const selectedExercise: Exercise | undefined = exercises.find(
    (e) => e.id === selectedExerciseId,
  ) ?? exercises[0]

  return (
    <div className="h-full overflow-y-auto scrollbar-thin px-4 py-6 space-y-8 max-w-4xl mx-auto">

      {/* Body Weight Section */}
      <section className="space-y-3">
        <SectionTitle>Body Weight</SectionTitle>
        <BodyWeightTracker entries={bodyWeights} />
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-gray-400">Weight over time</span>
            <div className="flex gap-1">
              {RANGE_OPTIONS.map((r) => (
                <button
                  key={r.value}
                  onClick={() => setWeightRange(r.value)}
                  className={`px-2 py-0.5 text-xs rounded-md transition-colors ${
                    weightRange === r.value
                      ? 'bg-indigo-600 text-white'
                      : 'text-gray-500 hover:text-gray-300'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
          <BodyWeightChart entries={bodyWeights} range={weightRange} />
        </div>
      </section>

      {/* Exercise Progress Section */}
      <section className="space-y-3">
        <SectionTitle>Exercise Progress</SectionTitle>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex flex-col gap-4">
          <div className="flex flex-wrap gap-3 items-center">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Exercise</label>
              <select
                value={selectedExercise?.id ?? ''}
                onChange={(e) => setSelectedExerciseId(Number(e.target.value))}
                className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500 min-w-[180px]"
              >
                {exercises.map((ex) => {
                  const group = groupMap.get(ex.muscleGroupId)
                  return (
                    <option key={ex.id} value={ex.id}>
                      {ex.name} {group ? `(${group.name})` : ''}
                    </option>
                  )
                })}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Metric</label>
              <div className="flex gap-1">
                {METRIC_OPTIONS.map((m) => (
                  <button
                    key={m.value}
                    onClick={() => setMetric(m.value)}
                    className={`px-3 py-1 text-xs rounded-md transition-colors font-medium ${
                      metric === m.value
                        ? 'bg-indigo-600 text-white'
                        : 'bg-gray-800 text-gray-400 hover:text-white'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {selectedExercise ? (
            <ExerciseProgressChart
              exercise={selectedExercise}
              workoutSets={workoutSets}
              metric={metric}
            />
          ) : (
            <div className="flex items-center justify-center h-48 text-gray-600 text-sm">
              Add some exercises to track progress.
            </div>
          )}
        </div>
      </section>

      {/* Per-muscle group summary */}
      <section className="space-y-3">
        <SectionTitle>Volume by Muscle Group</SectionTitle>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {muscleGroups.map((g) => {
            const groupExIds = new Set(
              exercises.filter((e) => e.muscleGroupId === g.id).map((e) => e.id),
            )
            const totalSets = workoutSets
              .filter((ws) => groupExIds.has(ws.exerciseId))
              .reduce((sum, ws) => sum + ws.sets.length, 0)
            return (
              <div
                key={g.id}
                className="bg-gray-900 border border-gray-800 rounded-xl p-3 flex flex-col gap-1"
                style={{ borderTop: `3px solid ${g.color}` }}
              >
                <span className="text-xs font-semibold" style={{ color: g.color }}>
                  {g.name}
                </span>
                <span className="text-xl font-bold text-white">{totalSets}</span>
                <span className="text-xs text-gray-500">total sets logged</span>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
