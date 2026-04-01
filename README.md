# FitTrack — Local Fitness Tracker

A responsive fitness tracking web app built with React + Vite. All data is stored locally in your browser using IndexedDB — no account or server required.

## Features

- **Spreadsheet grid** — exercises as columns, dates as rows. Click any cell to log sets, reps, and weight.
- **Period views** — toggle between Day, Week, Month, and Year views with prev/next navigation.
- **Muscle group grouping** — exercises are grouped under color-coded muscle group headers (Back, Chest, Shoulders, Biceps, Triceps, Legs, Core, Cardio). Toggle groups on/off to focus your view.
- **Exercise management** — add, rename, or delete exercises and assign them to muscle groups.
- **Progress charts** — track body weight over time and view per-exercise progress (max weight, volume, or total reps) as interactive charts.
- **Personal bests** — automatically surfaces your max weight logged for each exercise.
- **Volume summary** — overview cards showing total sets logged per muscle group.
- **Fully local** — all data lives in your browser's IndexedDB. Nothing is sent to any server.

## Tech Stack

| Layer | Library |
|---|---|
| Framework | React 19 + Vite + TypeScript |
| Styling | Tailwind CSS |
| Local storage | Dexie.js (IndexedDB) |
| Spreadsheet grid | TanStack Table v8 |
| Charts | Recharts |
| Date utilities | date-fns |
| Routing | React Router v7 |

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Project Structure

```
src/
  db.ts                       # Dexie schema, data types, and seed data
  App.tsx                     # App shell with top nav (Workouts / Charts)
  main.tsx                    # Entry point — seeds DB then mounts React
  index.css                   # Tailwind base styles
  pages/
    WorkoutPage.tsx           # Spreadsheet grid + period nav + muscle filter
    ChartsPage.tsx            # Body weight chart + exercise progress charts
  components/
    WorkoutGrid.tsx           # TanStack Table spreadsheet with grouped headers
    GridCell.tsx              # Click-to-edit cell (sets × reps × weight popover)
    PeriodNav.tsx             # Day/Week/Month/Year toggle with prev/next/today
    MuscleGroupFilter.tsx     # Color-coded muscle group toggle bar
    AddExerciseModal.tsx      # Modal to create/edit/delete exercises
    BodyWeightTracker.tsx     # Weight logging form
    ProgressChart.tsx         # Recharts line + bar chart components
```

## Data Model

```
MuscleGroup  { id, name, color }
Exercise     { id, name, muscleGroupId }
WorkoutSet   { id, date (YYYY-MM-DD), exerciseId, sets: [{ reps, weight }] }
BodyWeight   { id, date (YYYY-MM-DD), weightLbs }
```

## Building for Production

```bash
npm run build
npm run preview
```

The output is a fully static site in `dist/` that can be served from any web host or opened locally.
