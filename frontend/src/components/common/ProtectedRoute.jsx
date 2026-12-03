import { Navigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { ROLE_META } from '@/constants/roles'

export function ProtectedRoute({ allowedRoles, children }) {
  const { user } = useAuth()

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const fallback = ROLE_META[user.role]?.defaultRoute || '/login'
    return <Navigate to={fallback} replace />
  }

  return children
}
