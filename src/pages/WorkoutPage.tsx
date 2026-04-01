import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { startOfWeek } from 'date-fns'
import { db } from '../db'
import type { Exercise } from '../db'
import PeriodNav, { type PeriodType } from '../components/PeriodNav'
import MuscleGroupFilter from '../components/MuscleGroupFilter'
import WorkoutGrid from '../components/WorkoutGrid'
import AddExerciseModal from '../components/AddExerciseModal'

export default function WorkoutPage() {
  const [period, setPeriod] = useState<PeriodType>('week')
  const [anchor, setAnchor] = useState<Date>(() => startOfWeek(new Date(), { weekStartsOn: 1 }))
  const [hiddenGroups, setHiddenGroups] = useState<Set<number>>(new Set())
  const [showModal, setShowModal] = useState(false)
  const [editExercise, setEditExercise] = useState<Exercise | null>(null)

  const muscleGroups = useLiveQuery(() => db.muscleGroups.toArray(), []) ?? []
  const exercises = useLiveQuery(() => db.exercises.toArray(), []) ?? []
  const workoutSets = useLiveQuery(() => db.workoutSets.toArray(), []) ?? []

  function toggleGroup(id: number) {
    setHiddenGroups((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div className="flex flex-col h-full">
      <PeriodNav
        period={period}
        anchor={anchor}
        onPeriodChange={setPeriod}
        onAnchorChange={setAnchor}
      />
      <MuscleGroupFilter
        groups={muscleGroups}
        hiddenGroups={hiddenGroups}
        onToggle={toggleGroup}
      />

      {/* Toolbar */}
      <div className="flex items-center gap-2 px-4 py-1.5 bg-gray-900 border-b border-gray-800">
        <button
          onClick={() => { setEditExercise(null); setShowModal(true) }}
          className="px-3 py-1 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-md transition-colors"
        >
          + Add Exercise
        </button>
        {exercises.length > 0 && (
          <select
            className="bg-gray-800 border border-gray-700 rounded-md px-2 py-1 text-xs text-gray-300 focus:outline-none focus:border-indigo-500"
            defaultValue=""
            onChange={(e) => {
              const ex = exercises.find((x) => x.id === Number(e.target.value))
              if (ex) { setEditExercise(ex); setShowModal(true) }
              e.target.value = ''
            }}
          >
            <option value="" disabled>Edit exercise…</option>
            {exercises.map((ex) => (
              <option key={ex.id} value={ex.id}>{ex.name}</option>
            ))}
          </select>
        )}
        <span className="ml-auto text-xs text-gray-600">
          {exercises.length} exercise{exercises.length !== 1 ? 's' : ''}
        </span>
      </div>

      <div className="flex-1 overflow-hidden">
        <WorkoutGrid
          period={period}
          anchor={anchor}
          exercises={exercises}
          muscleGroups={muscleGroups}
          hiddenGroups={hiddenGroups}
          workoutSets={workoutSets}
        />
      </div>

      {showModal && (
        <AddExerciseModal
          groups={muscleGroups}
          editExercise={editExercise}
          onClose={() => { setShowModal(false); setEditExercise(null) }}
        />
      )}
    </div>
  )
}
