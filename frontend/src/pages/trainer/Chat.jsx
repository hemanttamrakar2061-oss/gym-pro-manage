// gym-app/frontend/src/pages/trainer/Chat.jsx
import { useEffect, useState, useRef, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '../../store/authStore'
import { useChat } from '../../hooks/useChat'
import api from '../../services/api'
import Spinner from '../../components/ui/Spinner'

export default function TrainerChat() {
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const [conversations, setConversations] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const bottomRef = useRef(null)
  const typingRef = useRef(null)

  useEffect(() => {
    api.get('/api/chat/conversations')
      .then(r => setConversations(r.data.conversations || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const { messages, typing, sendMessage, sendTyping } = useChat(selectedId)
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const debouncedTyping = useCallback(() => {
    clearTimeout(typingRef.current)
    typingRef.current = setTimeout(() => sendTyping(), 300)
  }, [sendTyping])

  const selected = conversations.find(c => c.other_id === selectedId)
  const send = () => {
    if (!text.trim() || !selectedId) return
    sendMessage(text.trim())
    setText('')
  }

  if (loading) return <div className="flex justify-center pt-20"><Spinner /></div>

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-0 bg-surface-elevated rounded-lg overflow-hidden">
      <div className="w-72 border-r border-hairline-dark flex flex-col shrink-0">
        <div className="p-4 border-b border-hairline-dark">
          <p className="text-body-sm font-semibold text-on-dark">{t('chat.title')}</p>
        </div>
        <div className="flex-1 overflow-y-auto">
          {conversations.length === 0 && <p className="p-4 text-body-sm text-on-dark-mute">{t('chat.noConversations')}</p>}
          {conversations.map(c => (
            <button key={c.other_id} type="button" onClick={() => setSelectedId(c.other_id)}
              className={`w-full text-left p-4 border-b border-hairline-dark hover:bg-surface-deep transition-colors ${selectedId === c.other_id ? 'bg-surface-deep' : ''}`}>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-bold text-primary">{c.full_name?.[0] ?? '?'}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-body-sm font-semibold text-on-dark truncate">{c.full_name}</p>
                  <p className="text-caption text-on-dark-mute truncate">{c.last_message}</p>
                </div>
                {c.unread > 0 && <span className="bg-primary text-on-primary text-caption rounded-full w-5 h-5 flex items-center justify-center font-bold shrink-0">{c.unread}</span>}
              </div>
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1 flex flex-col">
        {selectedId ? (
          <>
            <div className="p-4 border-b border-hairline-dark flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary">{selected?.full_name?.[0]}</div>
              <div>
                <p className="text-body-sm font-semibold text-on-dark">{selected?.full_name}</p>
                {typing && <p className="text-caption text-on-dark-mute">{t('chat.typing')}</p>}
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
              {messages.map(m => {
                const mine = String(m.sender_id) === String(user?.id)
                return (
                  <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs lg:max-w-md px-4 py-2.5 rounded-xl text-body-sm ${mine ? 'bg-primary text-on-primary' : 'bg-surface-deep text-on-dark'}`}>
                      {m.message}
                      <p className={`text-caption mt-1 ${mine ? 'text-on-primary/60' : 'text-on-dark-mute'}`}>{new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                  </div>
                )
              })}
              <div ref={bottomRef} />
            </div>
            <div className="p-4 border-t border-hairline-dark flex gap-3">
              <input value={text} onChange={e => { setText(e.target.value); debouncedTyping() }}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), send())}
                placeholder="Type a message..."
                className="flex-1 rounded-md border border-hairline-dark bg-surface-deep text-on-dark px-4 py-3 text-body-md focus:outline-none focus:ring-2 focus:ring-primary" />
              <button type="button" onClick={send} className="bg-primary text-on-primary px-5 py-3 rounded-md font-semibold hover:bg-primary-deep transition-colors">{t('chat.send')}</button>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <p className="text-body-sm text-on-dark-mute">Select a conversation</p>
          </div>
        )}
      </div>
    </div>
  )
}
