// gym-app/frontend/src/pages/member/Chat.jsx
import { useEffect, useState, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '../../store/authStore'
import { useChat } from '../../hooks/useChat'
import api from '../../services/api'
import Spinner from '../../components/ui/Spinner'

export default function MemberChat() {
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  const [profile, setProfile] = useState(null)
  const [text, setText] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => {
    api.get('/api/member/profile').then(r => setProfile(r.data)).catch(() => setProfile({}))
  }, [])

  const trainerId = profile?.assigned_trainer_id
  const { messages, typing, sendMessage, sendTyping } = useChat(trainerId)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  if (!profile) return <div className="flex justify-center pt-20"><Spinner /></div>

  const send = () => {
    if (!text.trim() || !trainerId) return
    sendMessage(text.trim())
    setText('')
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-lg">🏋️</div>
        <div>
          <p className="text-body-md font-semibold text-on-dark">{profile.trainer_name || 'No trainer assigned'}</p>
          {typing && <p className="text-caption text-on-dark-mute">{t('chat.typing')}</p>}
        </div>
      </div>
      {!trainerId ? (
        <p className="text-body-sm text-on-dark-mute">You have no trainer assigned yet.</p>
      ) : (
        <>
          <div className="flex-1 overflow-y-auto flex flex-col gap-3 mb-4">
            {messages.map(m => {
              const mine = String(m.sender_id) === String(user?.id)
              return (
                <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-xs lg:max-w-md px-4 py-2.5 rounded-xl text-body-sm ${mine ? 'bg-primary text-on-primary' : 'bg-surface-elevated text-on-dark'}`}>
                    {m.message}
                    <p className={`text-caption mt-1 ${mine ? 'text-on-primary/60' : 'text-on-dark-mute'}`}>{new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                </div>
              )
            })}
            <div ref={bottomRef} />
          </div>
          <div className="flex gap-3">
            <input value={text} onChange={e => { setText(e.target.value); sendTyping() }}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), send())}
              placeholder={`${t('chat.send')}...`}
              className="flex-1 rounded-md border border-hairline-dark bg-surface-elevated text-on-dark px-4 py-3 text-body-md focus:outline-none focus:ring-2 focus:ring-primary" />
            <button type="button" onClick={send} className="bg-primary text-on-primary px-6 py-3 rounded-md font-semibold hover:bg-primary-deep transition-colors">
              {t('chat.send')}
            </button>
          </div>
        </>
      )}
    </div>
  )
}
