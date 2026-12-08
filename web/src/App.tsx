import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { RequireAuth } from './components/RequireAuth'
import { useDemoStore } from './store/demoStore'
import { LoginPage } from './pages/Login'
import { ResidentHome } from './pages/resident/Home'
import { ResidentVehicle } from './pages/resident/Vehicle'
import { ResidentSafety } from './pages/resident/Safety'
import { ResidentAppeal } from './pages/resident/Appeal'
import { ResidentSurvey } from './pages/resident/Survey'
import { ResidentPoints } from './pages/resident/Points'
import { ResidentMine } from './pages/resident/Mine'
import { GridDashboard } from './pages/grid/Dashboard'
import { GridEvents } from './pages/grid/Events'
import { GridVehicle } from './pages/grid/Vehicle'
import { GridPoints } from './pages/grid/Points'
import { GridSurvey } from './pages/grid/Survey'
import { GridArchive } from './pages/grid/Archive'
import { GridUsers } from './pages/grid/Users'

function RoleHomeRedirect() {
  const { state } = useDemoStore()
  if (!state.loggedIn) return <Navigate to="/login" replace />
  if (state.role === 'grid') return <Navigate to="/grid" replace />
  const resident = state.residents.find((r) => r.id === state.currentResidentId)
  if (resident && !resident.safetySigned) {
    return <Navigate to="/resident/safety" replace />
  }
  return <Navigate to="/resident" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route element={<AppShell />}>
          <Route index element={<RoleHomeRedirect />} />
          <Route path="resident" element={<ResidentHome />} />
          <Route path="resident/vehicle" element={<ResidentVehicle />} />
          <Route path="resident/safety" element={<ResidentSafety />} />
          <Route path="resident/appeal" element={<ResidentAppeal />} />
          <Route path="resident/survey" element={<ResidentSurvey />} />
          <Route path="resident/points" element={<ResidentPoints />} />
          <Route path="resident/mine" element={<ResidentMine />} />
          <Route path="grid" element={<GridDashboard />} />
          <Route path="grid/events" element={<GridEvents />} />
          <Route path="grid/users" element={<GridUsers />} />
          <Route path="grid/vehicle" element={<GridVehicle />} />
          <Route path="grid/points" element={<GridPoints />} />
          <Route path="grid/survey" element={<GridSurvey />} />
          <Route path="grid/archive" element={<GridArchive />} />
        </Route>
      </Route>
      <Route path="*" element={<RoleHomeRedirect />} />
    </Routes>
  )
}
