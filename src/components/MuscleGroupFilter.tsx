import type { MuscleGroup } from '../db'

interface MuscleGroupFilterProps {
  groups: MuscleGroup[]
  hiddenGroups: Set<number>
  onToggle: (id: number) => void
}

export default function MuscleGroupFilter({ groups, hiddenGroups, onToggle }: MuscleGroupFilterProps) {
  return (
    <div className="flex flex-wrap gap-1.5 px-4 py-2 bg-gray-900 border-b border-gray-800">
      <span className="text-xs text-gray-500 self-center mr-1">Muscle Groups:</span>
      {groups.map((g) => {
        const hidden = hiddenGroups.has(g.id)
        return (
          <button
            key={g.id}
            onClick={() => onToggle(g.id)}
            className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border transition-all ${
              hidden
                ? 'bg-transparent border-gray-700 text-gray-500'
                : 'border-transparent text-white'
            }`}
            style={hidden ? {} : { backgroundColor: g.color + '33', borderColor: g.color, color: g.color }}
            title={hidden ? `Show ${g.name}` : `Hide ${g.name}`}
          >
            {g.name}
          </button>
        )
      })}
    </div>
  )
}
