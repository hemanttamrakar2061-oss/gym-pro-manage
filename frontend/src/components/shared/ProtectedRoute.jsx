import { Navigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import Spinner from '../ui/Spinner'

export default function ProtectedRoute({ children, roles }) {
  const { user, token } = useAuthStore()

  if (!token) return <Navigate to="/login" replace />
  if (!user) return <div className="min-h-screen bg-canvas-dark flex items-center justify-center"><Spinner /></div>
  if (roles && !roles.includes(user.role)) {
    const redirect = user.role === 'admin' ? '/admin/dashboard' : user.role === 'trainer' ? '/trainer/dashboard' : '/member/dashboard'
    return <Navigate to={redirect} replace />
  }
  return children
}
