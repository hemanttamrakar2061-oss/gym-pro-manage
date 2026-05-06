import { useEffect, useRef } from 'react'
import { io } from 'socket.io-client'
import { useAuthStore } from '../store/authStore'

let socketInstance = null

export function useSocket() {
  const token = useAuthStore((s) => s.token)
  const ref = useRef(null)

  useEffect(() => {
    if (!token) {
      if (socketInstance) {
        socketInstance.disconnect()
        socketInstance = null
      }
      ref.current = null
      return
    }
    if (!socketInstance) {
      socketInstance = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
        auth: { token },
        transports: ['websocket'],
      })
    }
    ref.current = socketInstance
  }, [token])

  return ref.current
}

export function getSocket() { return socketInstance }
