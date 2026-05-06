import { useState, useEffect, useCallback, useRef } from 'react'
import { getSocket } from './useSocket'
import api from '../services/api'

export function useChat(otherId) {
  const [messages, setMessages] = useState([])
  const [typing, setTyping] = useState(false)
  const typingTimer = useRef(null)

  useEffect(() => {
    if (!otherId) return
    api.get(`/api/chat/messages/${otherId}`).then(r => setMessages(r.data.messages))
  }, [otherId])

  useEffect(() => {
    const socket = getSocket()
    if (!socket) return
    const onMsg = (msg) => {
      if (String(msg.sender_id) === String(otherId) || String(msg.receiver_id) === String(otherId)) {
        setMessages(prev => [...prev, msg])
      }
    }
    const onTyping = ({ sender_id }) => {
      if (String(sender_id) === String(otherId)) {
        setTyping(true)
        clearTimeout(typingTimer.current)
        typingTimer.current = setTimeout(() => setTyping(false), 2000)
      }
    }
    socket.on('new_message', onMsg)
    socket.on('message_sent', onMsg)
    socket.on('user_typing', onTyping)
    return () => {
      clearTimeout(typingTimer.current)
      socket.off('new_message', onMsg)
      socket.off('message_sent', onMsg)
      socket.off('user_typing', onTyping)
    }
  }, [otherId])

  const sendMessage = useCallback((message) => {
    const socket = getSocket()
    if (socket) socket.emit('send_message', { receiver_id: otherId, message })
  }, [otherId])

  const sendTyping = useCallback(() => {
    const socket = getSocket()
    if (socket) socket.emit('typing', { receiver_id: otherId })
  }, [otherId])

  return { messages, typing, sendMessage, sendTyping }
}
