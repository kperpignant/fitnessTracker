import { useEffect, useRef, useState } from 'react'
import { db } from '../db'
import type { WorkoutSet } from '../db'

interface Set {
  reps: number
  weight: number
}

interface GridCellProps {
  date: string
  exerciseId: number
  entry: WorkoutSet | undefined
}

function SetRow({
  set,
  index,
  onChange,
  onRemove,
}: {
  set: Set
  index: number
  onChange: (i: number, field: 'reps' | 'weight', val: number) => void
  onRemove: (i: number) => void
}) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-gray-500 text-xs w-4">{index + 1}.</span>
      <input
        type="number"
        min={0}
        value={set.reps || ''}
        onChange={(e) => onChange(index, 'reps', Number(e.target.value))}
        placeholder="Reps"
        className="w-16 bg-gray-800 border border-gray-700 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-indigo-500"
      />
      <span className="text-gray-500 text-xs">×</span>
      <input
        type="number"
        min={0}
        value={set.weight || ''}
        onChange={(e) => onChange(index, 'weight', Number(e.target.value))}
        placeholder="lbs"
        className="w-16 bg-gray-800 border border-gray-700 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-indigo-500"
      />
      <span className="text-gray-500 text-xs">lbs</span>
      <button
        onClick={() => onRemove(index)}
        className="text-gray-600 hover:text-red-400 text-xs ml-auto transition-colors"
        aria-label="Remove set"
      >
        ✕
      </button>
    </div>
  )
}

function cellSummary(sets: Set[]): string {
  if (sets.length === 0) return ''
  if (sets.length === 1) {
    const s = sets[0]!
    return s.weight > 0 ? `${s.reps}×${s.weight}` : `${s.reps} reps`
  }
  return `${sets.length} sets`
}

export default function GridCell({ date, exerciseId, entry }: GridCellProps) {
  const [open, setOpen] = useState(false)
  const [sets, setSets] = useState<Set[]>([])
  const popoverRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    setSets(entry?.sets ?? [])
  }, [entry])

  useEffect(() => {
    if (!open) return
    function handleClick(e: MouseEvent) {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(e.target as Node)
      ) {
        handleSave()
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  })

  async function handleSave() {
    const validSets = sets.filter((s) => s.reps > 0 || s.weight > 0)
    if (entry) {
      if (validSets.length === 0) {
        await db.workoutSets.delete(entry.id)
      } else {
        await db.workoutSets.update(entry.id, { sets: validSets })
      }
    } else if (validSets.length > 0) {
      await db.workoutSets.add({ date, exerciseId, sets: validSets })
    }
    setOpen(false)
  }

  function changeSet(i: number, field: 'reps' | 'weight', val: number) {
    setSets((prev) => prev.map((s, idx) => (idx === i ? { ...s, [field]: val } : s)))
  }

  function removeSet(i: number) {
    setSets((prev) => prev.filter((_, idx) => idx !== i))
  }

  function addSet() {
    setSets((prev) => [...prev, { reps: 0, weight: 0 }])
  }

  const summary = cellSummary(entry?.sets ?? [])
  const hasSets = (entry?.sets?.length ?? 0) > 0

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        onClick={() => {
          setSets(entry?.sets ?? [])
          setOpen((o) => !o)
        }}
        className={`w-full h-full min-h-[38px] px-2 py-1 text-left text-xs transition-colors rounded ${
          hasSets
            ? 'text-white hover:bg-gray-700'
            : 'text-gray-700 hover:bg-gray-800 hover:text-gray-400'
        }`}
      >
        {hasSets ? summary : '+'}
      </button>

      {open && (
        <div
          ref={popoverRef}
          className="absolute z-50 top-full left-0 mt-1 w-56 bg-gray-900 border border-gray-700 rounded-lg shadow-xl p-3 flex flex-col gap-2"
          style={{ minWidth: '200px' }}
        >
          <div className="flex flex-col gap-1.5">
            {sets.map((s, i) => (
              <SetRow key={i} set={s} index={i} onChange={changeSet} onRemove={removeSet} />
            ))}
          </div>
          <button
            onClick={addSet}
            className="text-xs text-indigo-400 hover:text-indigo-300 text-left transition-colors"
          >
            + Add set
          </button>
          <div className="flex gap-2 pt-1 border-t border-gray-800">
            <button
              onClick={handleSave}
              className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold py-1 rounded transition-colors"
            >
              Save
            </button>
            <button
              onClick={() => setOpen(false)}
              className="flex-1 bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs font-semibold py-1 rounded transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
