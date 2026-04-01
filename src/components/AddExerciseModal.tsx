import { useEffect, useRef, useState } from 'react'
import { db } from '../db'
import type { Exercise, MuscleGroup } from '../db'

interface AddExerciseModalProps {
  groups: MuscleGroup[]
  editExercise?: Exercise | null
  onClose: () => void
}

export default function AddExerciseModal({ groups, editExercise, onClose }: AddExerciseModalProps) {
  const [name, setName] = useState(editExercise?.name ?? '')
  const [groupId, setGroupId] = useState<number>(editExercise?.muscleGroupId ?? groups[0]?.id ?? 0)
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      setError('Exercise name is required.')
      return
    }
    if (!groupId) {
      setError('Please select a muscle group.')
      return
    }
    if (editExercise) {
      await db.exercises.update(editExercise.id, { name: trimmed, muscleGroupId: groupId })
    } else {
      await db.exercises.add({ name: trimmed, muscleGroupId: groupId })
    }
    onClose()
  }

  async function handleDelete() {
    if (!editExercise) return
    if (!confirm(`Delete "${editExercise.name}"? All logged sets will also be removed.`)) return
    await db.workoutSets.where('exerciseId').equals(editExercise.id).delete()
    await db.exercises.delete(editExercise.id)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-gray-900 border border-gray-700 rounded-xl shadow-2xl w-full max-w-sm mx-4 p-6">
        <h2 className="text-base font-semibold text-white mb-4">
          {editExercise ? 'Edit Exercise' : 'Add Exercise'}
        </h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs text-gray-400 mb-1">Exercise Name</label>
            <input
              ref={inputRef}
              type="text"
              value={name}
              onChange={(e) => { setName(e.target.value); setError('') }}
              placeholder="e.g. Bench Press"
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Muscle Group</label>
            <select
              value={groupId}
              onChange={(e) => setGroupId(Number(e.target.value))}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
            >
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>
          {error && <p className="text-red-400 text-xs">{error}</p>}
          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold py-2 rounded-lg transition-colors"
            >
              {editExercise ? 'Save' : 'Add'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm font-semibold py-2 rounded-lg transition-colors"
            >
              Cancel
            </button>
          </div>
          {editExercise && (
            <button
              type="button"
              onClick={handleDelete}
              className="text-xs text-red-500 hover:text-red-400 text-center transition-colors"
            >
              Delete exercise &amp; all logged data
            </button>
          )}
        </form>
      </div>
    </div>
  )
}
