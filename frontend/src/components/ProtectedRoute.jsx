import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { HOME_BY_ROLE } from '../utils/roles'

function ProtectedRoute({ allowedRole }) {
  const { isAuthenticated, role } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (allowedRole && role !== allowedRole) {
    return <Navigate to={HOME_BY_ROLE[role] || '/login'} replace />
  }

  return <Outlet />
}

export default ProtectedRoute