import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useDemoStore } from '../store/demoStore'

export function RequireAuth() {
  const { state, currentResident, currentGridStaff, logout } = useDemoStore()
  const location = useLocation()

  if (!state.loggedIn) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (state.role === 'resident' && currentResident?.disabled) {
    logout()
    return <Navigate to="/login" replace />
  }
  if (state.role === 'grid' && currentGridStaff?.disabled) {
    logout()
    return <Navigate to="/login" replace />
  }

  const path = location.pathname
  if (state.role === 'resident' && path.startsWith('/grid')) {
    return <Navigate to="/resident" replace />
  }
  if (state.role === 'grid' && path.startsWith('/resident')) {
    return <Navigate to="/grid" replace />
  }

  // 住户未完成安全签署时，仅允许停留在签署页
  if (
    state.role === 'resident' &&
    currentResident &&
    !currentResident.safetySigned &&
    path !== '/resident/safety'
  ) {
    return <Navigate to="/resident/safety" replace />
  }

  return <Outlet />
}
