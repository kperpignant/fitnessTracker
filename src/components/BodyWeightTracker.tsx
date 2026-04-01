import { useState } from 'react'
import { format } from 'date-fns'
import { db } from '../db'
import type { BodyWeight } from '../db'

interface BodyWeightTrackerProps {
  entries: BodyWeight[]
}

export default function BodyWeightTracker({ entries }: BodyWeightTrackerProps) {
  const today = format(new Date(), 'yyyy-MM-dd')
  const [date, setDate] = useState(today)
  const [weight, setWeight] = useState('')

  const todayEntry = entries.find((e) => e.date === today)
  const latestEntry = entries[entries.length - 1]

  async function handleLog(e: React.FormEvent) {
    e.preventDefault()
    const val = parseFloat(weight)
    if (!val || val <= 0) return
    const existing = entries.find((en) => en.date === date)
    if (existing) {
      await db.bodyWeights.update(existing.id, { weightLbs: val })
    } else {
      await db.bodyWeights.add({ date, weightLbs: val })
    }
    setWeight('')
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white">Log Body Weight</h3>
        {latestEntry && (
          <span className="text-xs text-gray-400">
            Latest: <span className="text-white font-medium">{latestEntry.weightLbs} lbs</span>
            {' '}on {latestEntry.date}
          </span>
        )}
      </div>
      <form onSubmit={handleLog} className="flex gap-2 flex-wrap">
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
        />
        <input
          type="number"
          value={weight}
          onChange={(e) => setWeight(e.target.value)}
          placeholder={todayEntry ? String(todayEntry.weightLbs) : 'Weight (lbs)'}
          step="0.1"
          min="0"
          className="w-36 bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg transition-colors"
        >
          Log
        </button>
      </form>
    </div>
  )
}
