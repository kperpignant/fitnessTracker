import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom'
import WorkoutPage from './pages/WorkoutPage'
import ChartsPage from './pages/ChartsPage'

function NavBar() {
  const base =
    'px-5 py-2 text-sm font-semibold rounded-full transition-colors duration-150'
  const active = `${base} bg-indigo-600 text-white`
  const inactive = `${base} text-gray-400 hover:text-white hover:bg-gray-800`

  return (
    <header className="flex items-center justify-between px-4 py-3 bg-gray-900 border-b border-gray-800 shrink-0">
      <div className="flex items-center gap-2">
        <span className="text-lg font-bold text-white tracking-tight">FitTrack</span>
        <span className="text-gray-600 text-lg">|</span>
        <nav className="flex gap-1">
          <NavLink to="/workouts" className={({ isActive }) => (isActive ? active : inactive)}>
            Workouts
          </NavLink>
          <NavLink to="/charts" className={({ isActive }) => (isActive ? active : inactive)}>
            Charts
          </NavLink>
        </nav>
      </div>
    </header>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex flex-col h-full">
        <NavBar />
        <main className="flex-1 overflow-hidden">
          <Routes>
            <Route path="/" element={<Navigate to="/workouts" replace />} />
            <Route path="/workouts" element={<WorkoutPage />} />
            <Route path="/charts" element={<ChartsPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
