import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table'
import { format, addDays, startOfWeek, getWeek, getYear } from 'date-fns'
import type { Exercise, MuscleGroup, WorkoutSet } from '../db'
import type { PeriodType } from './PeriodNav'
import GridCell from './GridCell'

interface RowData {
  dateLabel: string
  dateKey: string // YYYY-MM-DD
}

function buildRows(period: PeriodType, anchor: Date): RowData[] {
  switch (period) {
    case 'day':
      return [{ dateLabel: format(anchor, 'EEE MMM d'), dateKey: format(anchor, 'yyyy-MM-dd') }]
    case 'week': {
      const start = startOfWeek(anchor, { weekStartsOn: 1 })
      return Array.from({ length: 7 }, (_, i) => {
        const d = addDays(start, i)
        return { dateLabel: format(d, 'EEE MMM d'), dateKey: format(d, 'yyyy-MM-dd') }
      })
    }
    case 'month': {
      const year = anchor.getFullYear()
      const month = anchor.getMonth()
      const daysInMonth = new Date(year, month + 1, 0).getDate()
      return Array.from({ length: daysInMonth }, (_, i) => {
        const d = new Date(year, month, i + 1)
        return { dateLabel: format(d, 'EEE MMM d'), dateKey: format(d, 'yyyy-MM-dd') }
      })
    }
    case 'year': {
      const year = anchor.getFullYear()
      const rows: RowData[] = []
      let d = new Date(year, 0, 1)
      const weekStart = startOfWeek(d, { weekStartsOn: 1 })
      let cur = weekStart < d ? addDays(weekStart, 7) : weekStart
      while (getYear(cur) === year) {
        rows.push({ dateLabel: `Week ${getWeek(cur)}`, dateKey: format(cur, 'yyyy-MM-dd') })
        cur = addDays(cur, 7)
      }
      return rows
    }
  }
}

interface WorkoutGridProps {
  period: PeriodType
  anchor: Date
  exercises: Exercise[]
  muscleGroups: MuscleGroup[]
  hiddenGroups: Set<number>
  workoutSets: WorkoutSet[]
}

export default function WorkoutGrid({
  period,
  anchor,
  exercises,
  muscleGroups,
  hiddenGroups,
  workoutSets,
}: WorkoutGridProps) {
  const rows = buildRows(period, anchor)

  const visibleExercises = exercises.filter((e) => !hiddenGroups.has(e.muscleGroupId))

  // Build lookup map: `${date}:${exerciseId}` -> WorkoutSet
  const entryMap = new Map<string, WorkoutSet>()
  for (const ws of workoutSets) {
    entryMap.set(`${ws.date}:${ws.exerciseId}`, ws)
  }

  const groupMap = new Map<number, MuscleGroup>()
  for (const g of muscleGroups) groupMap.set(g.id, g)

  // Group exercises by muscle group preserving order
  const groupedExercises: Array<{ group: MuscleGroup; exs: Exercise[] }> = []
  for (const g of muscleGroups) {
    if (hiddenGroups.has(g.id)) continue
    const exs = visibleExercises.filter((e) => e.muscleGroupId === g.id)
    if (exs.length > 0) groupedExercises.push({ group: g, exs })
  }

  const columns: ColumnDef<RowData>[] = [
    {
      id: 'date',
      header: 'Date',
      accessorKey: 'dateLabel',
      size: 110,
    },
    ...visibleExercises.map((ex) => ({
      id: `ex-${ex.id}`,
      header: ex.name,
      size: 120,
      cell: ({ row }: { row: { original: RowData } }) => {
        const entry = entryMap.get(`${row.original.dateKey}:${ex.id}`)
        return (
          <GridCell date={row.original.dateKey} exerciseId={ex.id} entry={entry} />
        )
      },
    })),
  ]

  const table = useReactTable({
    data: rows,
    columns,
    getCoreRowModel: getCoreRowModel(),
  })

  if (visibleExercises.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500 text-sm">
        No exercises visible. Toggle muscle groups above or add exercises.
      </div>
    )
  }

  // Build column spans for group headers
  const groupSpans = groupedExercises.map(({ group, exs }) => ({ group, span: exs.length }))

  return (
    <div className="overflow-auto h-full scrollbar-thin">
      <table className="border-collapse text-sm" style={{ minWidth: '100%' }}>
        <thead className="sticky top-0 z-10">
          {/* Muscle group header row */}
          <tr>
            <th
              className="bg-gray-900 border border-gray-800 px-3 py-1 text-left text-gray-500 text-xs font-medium"
              rowSpan={2}
              style={{ minWidth: 110 }}
            >
              Date
            </th>
            {groupSpans.map(({ group, span }) => (
              <th
                key={group.id}
                colSpan={span}
                className="border border-gray-800 px-2 py-1 text-xs font-bold text-center uppercase tracking-wider"
                style={{
                  backgroundColor: group.color + '22',
                  color: group.color,
                  borderTop: `2px solid ${group.color}`,
                }}
              >
                {group.name}
              </th>
            ))}
          </tr>
          {/* Exercise name row */}
          {table.getHeaderGroups().map((hg) => (
            <tr key={hg.id}>
              {hg.headers
                .filter((h) => h.id !== 'date')
                .map((header) => {
                  const exId = Number(header.id.replace('ex-', ''))
                  const ex = visibleExercises.find((e) => e.id === exId)
                  const group = ex ? groupMap.get(ex.muscleGroupId) : undefined
                  return (
                    <th
                      key={header.id}
                      className="bg-gray-900 border border-gray-800 px-2 py-1 text-xs font-medium text-gray-300 text-center whitespace-nowrap"
                      style={{ minWidth: 120, borderTop: group ? `1px solid ${group.color}44` : undefined }}
                    >
                      {flexRender(header.column.columnDef.header, header.getContext())}
                    </th>
                  )
                })}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row, rowIdx) => (
            <tr
              key={row.id}
              className={rowIdx % 2 === 0 ? 'bg-gray-950' : 'bg-gray-900/40'}
            >
              {row.getVisibleCells().map((cell) => {
                if (cell.column.id === 'date') {
                  return (
                    <td
                      key={cell.id}
                      className="border border-gray-800 px-3 py-0.5 text-xs text-gray-400 font-medium whitespace-nowrap sticky left-0 bg-inherit z-[5]"
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  )
                }
                const exId = Number(cell.column.id.replace('ex-', ''))
                const ex = visibleExercises.find((e) => e.id === exId)
                const group = ex ? groupMap.get(ex.muscleGroupId) : undefined
                return (
                  <td
                    key={cell.id}
                    className="border border-gray-800 p-0 align-middle"
                    style={{ borderLeft: group ? `2px solid ${group.color}33` : undefined }}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
