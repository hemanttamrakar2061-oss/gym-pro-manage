import { useEffect } from 'react'
import api from '../services/api'
import { useNotificationStore } from '../store/notificationStore'
import { useAuthStore } from '../store/authStore'

export function useNotifications() {
  const { setNotifications, markRead } = useNotificationStore()
  const token = useAuthStore((s) => s.token)
  const user = useAuthStore((s) => s.user)

  useEffect(() => {
    if (!token) return
    const role = user?.role || 'member'
    const notifUrl = role === 'member' ? '/api/member/notifications' : null
    const fetch = () => {
      if (!notifUrl) return
      api.get(notifUrl)
        .then(r => setNotifications(r.data.notifications, r.data.unread))
        .catch(() => {})
    }
    fetch()
    const id = setInterval(fetch, 30000)
    return () => clearInterval(id)
  }, [token, user])

  const markAsRead = async (id) => {
    await api.put(`/api/member/notifications/${id}/read`)
    markRead(id)
  }

  return { markAsRead }
}
