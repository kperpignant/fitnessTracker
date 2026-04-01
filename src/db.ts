import Dexie, { type EntityTable } from 'dexie'

export interface MuscleGroup {
  id: number
  name: string
  color: string
}

export interface Exercise {
  id: number
  name: string
  muscleGroupId: number
}

export interface WorkoutSet {
  id: number
  date: string // YYYY-MM-DD
  exerciseId: number
  sets: Array<{ reps: number; weight: number }>
}

export interface BodyWeight {
  id: number
  date: string // YYYY-MM-DD
  weightLbs: number
}

class FitnessDB extends Dexie {
  muscleGroups!: EntityTable<MuscleGroup, 'id'>
  exercises!: EntityTable<Exercise, 'id'>
  workoutSets!: EntityTable<WorkoutSet, 'id'>
  bodyWeights!: EntityTable<BodyWeight, 'id'>

  constructor() {
    super('FitnessTracker')
    this.version(1).stores({
      muscleGroups: '++id, name',
      exercises: '++id, name, muscleGroupId',
      workoutSets: '++id, date, exerciseId',
      bodyWeights: '++id, date',
    })
  }
}

export const db = new FitnessDB()

const DEFAULT_MUSCLE_GROUPS: Omit<MuscleGroup, 'id'>[] = [
  { name: 'Back', color: '#3b82f6' },
  { name: 'Chest', color: '#ef4444' },
  { name: 'Shoulders', color: '#f97316' },
  { name: 'Biceps', color: '#8b5cf6' },
  { name: 'Triceps', color: '#ec4899' },
  { name: 'Legs', color: '#10b981' },
  { name: 'Core', color: '#f59e0b' },
  { name: 'Cardio', color: '#06b6d4' },
]

const DEFAULT_EXERCISES: Array<{ name: string; muscleGroupName: string }> = [
  { name: 'Pull-ups', muscleGroupName: 'Back' },
  { name: 'Bent-over Row', muscleGroupName: 'Back' },
  { name: 'Lat Pulldown', muscleGroupName: 'Back' },
  { name: 'Bench Press', muscleGroupName: 'Chest' },
  { name: 'Incline Press', muscleGroupName: 'Chest' },
  { name: 'Push-ups', muscleGroupName: 'Chest' },
  { name: 'Overhead Press', muscleGroupName: 'Shoulders' },
  { name: 'Lateral Raises', muscleGroupName: 'Shoulders' },
  { name: 'Barbell Curl', muscleGroupName: 'Biceps' },
  { name: 'Hammer Curl', muscleGroupName: 'Biceps' },
  { name: 'Tricep Pushdown', muscleGroupName: 'Triceps' },
  { name: 'Skull Crushers', muscleGroupName: 'Triceps' },
  { name: 'Squat', muscleGroupName: 'Legs' },
  { name: 'Deadlift', muscleGroupName: 'Legs' },
  { name: 'Leg Press', muscleGroupName: 'Legs' },
  { name: 'Plank', muscleGroupName: 'Core' },
  { name: 'Crunches', muscleGroupName: 'Core' },
  { name: 'Running', muscleGroupName: 'Cardio' },
]

export async function seedDatabase() {
  const count = await db.muscleGroups.count()
  if (count > 0) return

  const groupIds = await db.muscleGroups.bulkAdd(DEFAULT_MUSCLE_GROUPS, { allKeys: true })
  const groupMap: Record<string, number> = {}
  DEFAULT_MUSCLE_GROUPS.forEach((g, i) => {
    groupMap[g.name] = groupIds[i] as number
  })

  const exercises = DEFAULT_EXERCISES.map((e) => ({
    name: e.name,
    muscleGroupId: groupMap[e.muscleGroupName]!,
  }))
  await db.exercises.bulkAdd(exercises)
}
