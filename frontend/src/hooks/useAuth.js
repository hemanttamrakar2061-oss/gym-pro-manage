import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import api from '../services/api'

export function useAuth() {
  const { user, token, setAuth, logout, setUser } = useAuthStore()
  const navigate = useNavigate()

  useEffect(() => {
    if (token && !user) {
      api.get('/api/auth/me')
        .then(r => setUser(r.data))
        .catch(() => logout())
    }
  }, [token])

  const login = async (email, password) => {
    const r = await api.post('/api/auth/login', { email, password })
    setAuth(r.data.user, r.data.token)
    const role = r.data.user.role
    navigate(role === 'admin' ? '/admin/dashboard' : role === 'trainer' ? '/trainer/dashboard' : '/member/dashboard')
  }

  const register = async (data) => {
    const r = await api.post('/api/auth/register', data)
    setAuth(r.data.user, r.data.token)
    navigate('/member/dashboard')
  }

  const doLogout = () => {
    logout()
    navigate('/')
  }

  return { user, token, login, register, logout: doLogout }
}
