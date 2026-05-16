import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Copy, Trash2, Check, Plus, ChevronLeft, ChevronRight } from 'lucide-react'
import api from '../../services/api'

// ── Markdown renderer ─────────────────────────────────────────────────────
function renderInline(text) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g)
  return parts.map((p, i) => {
    if (p.startsWith('**') && p.endsWith('**')) return <strong key={i}>{p.slice(2, -2)}</strong>
    if (p.startsWith('*') && p.endsWith('*')) return <em key={i}>{p.slice(1, -1)}</em>
    return p
  })
}

function AIMsgContent({ content }) {
  const lines = content.split('\n')
  const nodes = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (/^#{1,3}\s/.test(line)) {
      nodes.push(<p key={i} className="font-semibold text-ink mt-2 mb-0.5">{line.replace(/^#{1,3}\s/, '')}</p>)
    } else if (/^[-*]\s/.test(line)) {
      const items = []
      while (i < lines.length && /^[-*]\s/.test(lines[i])) {
        items.push(<li key={i} className="ml-3 list-disc">{renderInline(lines[i].replace(/^[-*]\s/, ''))}</li>)
        i++
      }
      nodes.push(<ul key={`ul-${i}`} className="my-0.5 space-y-0">{items}</ul>)
      continue
    } else if (/^\d+\.\s/.test(line)) {
      const items = []
      while (i < lines.length && /^\d+\.\s/.test(lines[i])) {
        items.push(<li key={i} className="ml-3 list-decimal">{renderInline(lines[i].replace(/^\d+\.\s/, ''))}</li>)
        i++
      }
      nodes.push(<ol key={`ol-${i}`} className="my-0.5 space-y-0">{items}</ol>)
      continue
    } else if (line.trim() === '') {
      nodes.push(<div key={i} className="h-1.5" />)
    } else {
      nodes.push(<p key={i} className="leading-relaxed">{renderInline(line)}</p>)
    }
    i++
  }
  return <div className="text-body-sm text-ink space-y-0">{nodes}</div>
}

// ── Typing dots ───────────────────────────────────────────────────────────
function TypingDots() {
  return (
    <div className="flex justify-start mb-2 px-3">
      <div className="flex items-end gap-2">
        <div className="w-7 h-7 rounded-full bg-primary/10 text-base flex items-center justify-center flex-shrink-0">🤖</div>
        <div className="bg-white border border-hairline rounded-2xl rounded-bl-sm px-4 py-3 shadow-card flex gap-1.5 items-center">
          {[0, 150, 300].map(d => (
            <span key={d} className="w-2 h-2 bg-muted rounded-full animate-bounce" style={{ animationDelay: `${d}ms` }} />
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Message bubble (WhatsApp style) ───────────────────────────────────────
function MessageBubble({ msg, onDelete }) {
  const isUser = msg.role === 'user'
  const isTemp = String(msg.id).startsWith('temp-')
  const [hovered, setHovered]   = useState(false)
  const [copied, setCopied]     = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    if (!menuOpen) return
    const close = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false) }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [menuOpen])

  const copy = () => {
    navigator.clipboard.writeText(msg.content).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
    setMenuOpen(false)
  }

  const del = () => {
    onDelete(msg.id)
    setMenuOpen(false)
  }

  const time = new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  return (
    <motion.div
      initial={{ opacity: 0, x: isUser ? 30 : -30, scale: 0.96 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ duration: 0.22, ease: [0.25, 0.1, 0.25, 1] }}
      className={`flex mb-1.5 px-3 ${isUser ? 'justify-end' : 'justify-start'}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false) }}
    >
      {/* AI avatar */}
      {!isUser && (
        <div className="w-7 h-7 rounded-full bg-primary/10 text-sm flex items-center justify-center flex-shrink-0 self-end mr-2">🤖</div>
      )}

      <div className="relative max-w-[72%]">
        {/* Action bar on hover */}
        <AnimatePresence>
          {hovered && !isTemp && (
            <motion.div
              ref={menuRef}
              initial={{ opacity: 0, scale: 0.85, y: 4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.85, y: 4 }}
              transition={{ duration: 0.12 }}
              className={`absolute -top-9 z-20 flex gap-0.5 bg-white shadow-panel rounded-full px-1.5 py-1 border border-hairline ${isUser ? 'right-0' : 'left-0'}`}
            >
              <button
                onClick={copy}
                className="flex items-center gap-1 px-2 py-1 rounded-full hover:bg-surface-soft transition-colors text-muted hover:text-ink"
                title="Copy"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span className="text-[11px] font-medium">{copied ? 'Copied' : 'Copy'}</span>
              </button>
              {isUser && (
                <button
                  onClick={del}
                  className="flex items-center gap-1 px-2 py-1 rounded-full hover:bg-red-50 transition-colors text-muted hover:text-red-500"
                  title="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span className="text-[11px] font-medium">Delete</span>
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* The bubble */}
        <div className={`px-3.5 py-2.5 ${
          isUser
            ? 'bg-primary text-white rounded-tl-2xl rounded-tr-2xl rounded-bl-2xl rounded-br-sm shadow-sm'
            : 'bg-white text-ink rounded-tr-2xl rounded-tl-2xl rounded-br-2xl rounded-bl-sm shadow-card border border-hairline/60'
        }`}>
          {isUser
            ? <p className="text-body-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
            : <AIMsgContent content={msg.content} />
          }
          <div className={`flex items-center gap-1 justify-end mt-1 ${isUser ? 'text-white/55' : 'text-muted'}`}>
            <span className="text-[10.5px]">{time}</span>
            {isUser && (
              isTemp
                ? <span className="text-[10px]">○</span>
                : <Check className="w-3 h-3" />
            )}
          </div>
        </div>
      </div>

      {/* User avatar */}
      {isUser && (
        <div className="w-7 h-7 rounded-full bg-surface-deep border border-hairline text-sm flex items-center justify-center flex-shrink-0 self-end ml-2">👤</div>
      )}
    </motion.div>
  )
}

// ── Quick-start suggestions ────────────────────────────────────────────────
const SUGGESTIONS = [
  { icon: '🎯', text: 'Create a personalised workout plan for me' },
  { icon: '💪', text: 'How do I build muscle effectively?' },
  { icon: '🏃', text: 'Design a fat loss cardio routine' },
  { icon: '🤕', text: 'I have a knee injury — what can I still do?' },
  { icon: '🥗', text: 'What should I eat before and after workout?' },
  { icon: '😴', text: 'How important is sleep for fitness progress?' },
]

// ── Main component ────────────────────────────────────────────────────────
export default function AICoach() {
  const { t } = useTranslation()
  const [conversations, setConversations] = useState([])
  const [activeId, setActiveId]           = useState(null)
  const [messages, setMessages]           = useState([])
  const [input, setInput]                 = useState('')
  const [sending, setSending]             = useState(false)
  const [loadingMsgs, setLoadingMsgs]     = useState(false)
  const [sidebarOpen, setSidebarOpen]     = useState(true)
  const bottomRef = useRef(null)
  const inputRef  = useRef(null)

  const loadConversations = () =>
    api.get('/api/ai/conversations').then(r => setConversations(r.data.conversations || [])).catch(() => {})

  useEffect(() => { loadConversations() }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, sending])

  const selectConv = async (id) => {
    if (id === activeId) return
    setActiveId(id)
    setMessages([])
    setLoadingMsgs(true)
    try {
      const r = await api.get(`/api/ai/conversations/${id}/messages`)
      setMessages(r.data.messages || [])
    } catch {
      setMessages([])
    } finally {
      setLoadingMsgs(false)
    }
    inputRef.current?.focus()
  }

  const newConversation = async (firstMessage = '') => {
    try {
      const r = await api.post('/api/ai/conversations', { title: 'New Chat' })
      const conv = r.data.conversation
      setConversations(prev => [conv, ...prev])
      setMessages([])
      setActiveId(conv.id)
      if (firstMessage) {
        setTimeout(() => sendMessage(firstMessage, conv.id), 50)
      } else {
        inputRef.current?.focus()
      }
    } catch { /* ignore */ }
  }

  const deleteConv = async (e, id) => {
    e.stopPropagation()
    await api.delete(`/api/ai/conversations/${id}`).catch(() => {})
    setConversations(prev => prev.filter(c => c.id !== id))
    if (activeId === id) { setActiveId(null); setMessages([]) }
  }

  const deleteMessage = async (msgId) => {
    setMessages(prev => prev.filter(m => m.id !== msgId))
    await api.delete(`/api/ai/messages/${msgId}`).catch(() => {})
    loadConversations()
  }

  const sendMessage = async (text, convId) => {
    const msgText = (text ?? input).trim()
    const cid = convId ?? activeId
    if (!msgText || !cid || sending) return
    if (!text) setInput('')
    setSending(true)

    const tempId = `temp-${Date.now()}`
    setMessages(prev => [...prev, { id: tempId, role: 'user', content: msgText, created_at: new Date().toISOString() }])

    try {
      const r = await api.post('/api/ai/chat', { conversation_id: cid, message: msgText })
      setMessages(prev => prev.map(m => m.id === tempId ? { ...m, id: `sent-${tempId}` } : m))
      setMessages(prev => [...prev, r.data.message])
      loadConversations()
    } catch {
      setMessages(prev => [...prev, {
        id: `err-${Date.now()}`, role: 'assistant',
        content: "Sorry, I couldn't connect right now. Please try again.",
        created_at: new Date().toISOString(),
      }])
    } finally {
      setSending(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const activeConv = conversations.find(c => c.id === activeId)

  return (
    <div className="flex h-[calc(100vh-4rem)] -mt-6 -mx-6 overflow-hidden bg-canvas">

      {/* ── Sidebar ───────────────────────────────────────────────────── */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-0'} flex-shrink-0 border-r border-hairline bg-white flex flex-col transition-all duration-200 overflow-hidden`}>
        <div className="p-3 border-b border-hairline flex-shrink-0">
          <button
            onClick={() => newConversation()}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-primary text-white text-body-sm font-semibold rounded-sm hover:bg-primary-deep transition-colors"
          >
            <Plus className="w-4 h-4" /> New Chat
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {conversations.length === 0 ? (
            <p className="text-caption text-muted text-center mt-8 px-4">{t('ai.noConversations')}</p>
          ) : conversations.map(conv => (
            <button
              key={conv.id}
              onClick={() => selectConv(conv.id)}
              className={`w-full text-left px-3 py-2.5 rounded-sm mb-0.5 group transition-colors relative ${
                activeId === conv.id ? 'bg-primary/8 text-primary' : 'text-ink hover:bg-surface-soft'
              }`}
            >
              <p className={`text-body-sm font-medium truncate pr-6 ${activeId === conv.id ? 'text-primary' : 'text-ink'}`}>{conv.title}</p>
              <p className="text-caption text-muted mt-0.5 truncate">
                {conv.last_message ? conv.last_message.slice(0, 38) + (conv.last_message.length > 38 ? '…' : '') : 'No messages yet'}
              </p>
              <button
                onClick={(e) => deleteConv(e, conv.id)}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full text-muted hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all text-xs flex items-center justify-center"
              >✕</button>
            </button>
          ))}
        </div>
      </aside>

      {/* ── Main area ─────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Header */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-hairline bg-white flex-shrink-0 shadow-sm">
          <button
            onClick={() => setSidebarOpen(o => !o)}
            className="w-8 h-8 flex items-center justify-center text-muted hover:text-ink hover:bg-surface-soft rounded-sm transition-colors"
          >
            {sidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>

          <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-lg flex-shrink-0">🤖</div>

          <div className="flex-1 min-w-0">
            <h1 className="text-body-md font-semibold text-ink truncate">
              {activeConv ? activeConv.title : t('ai.title')}
            </h1>
            <p className="text-caption text-green-500 font-medium">online · your fitness coach</p>
          </div>

          {activeId && (
            <button
              onClick={() => newConversation()}
              className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 text-body-sm font-medium text-muted border border-hairline rounded-sm hover:text-ink hover:border-ink transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> New
            </button>
          )}
        </div>

        {/* Message area or welcome */}
        {!activeId ? (
          <div className="flex-1 overflow-y-auto flex flex-col items-center justify-center p-8 bg-[#f0f2f5]">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="text-center max-w-md"
            >
              <div className="text-5xl mb-4">🤖</div>
              <h2 className="text-heading-md font-semibold text-ink mb-2">{t('ai.title')}</h2>
              <p className="text-body-sm text-muted mb-8">
                Ask anything about fitness, workouts, or nutrition — I'll build a personalised plan just for you.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                {SUGGESTIONS.map((s, i) => (
                  <motion.button
                    key={i}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + i * 0.06 }}
                    onClick={() => newConversation(s.text)}
                    className="flex items-start gap-3 px-4 py-3 bg-white border border-hairline rounded-md text-left hover:border-primary hover:shadow-card-hover transition-all group"
                  >
                    <span className="text-lg flex-shrink-0">{s.icon}</span>
                    <span className="text-body-sm text-ink group-hover:text-primary transition-colors">{s.text}</span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          </div>
        ) : (
          <div
            className="flex-1 overflow-y-auto py-4"
            style={{ background: '#f0f2f5', backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'20\' height=\'20\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Ccircle cx=\'2\' cy=\'2\' r=\'1\' fill=\'%23d4d4d4\' fill-opacity=\'0.4\'/%3E%3C/svg%3E")' }}
          >
            {loadingMsgs ? (
              <div className="flex justify-center items-center h-full">
                <div className="flex gap-1.5">
                  {[0, 150, 300].map(d => (
                    <span key={d} className="w-2.5 h-2.5 bg-muted rounded-full animate-bounce" style={{ animationDelay: `${d}ms` }} />
                  ))}
                </div>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full gap-4 px-8">
                <p className="text-body-sm text-muted text-center">Send a message to start the conversation</p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {SUGGESTIONS.slice(0, 3).map((s, i) => (
                    <button
                      key={i}
                      onClick={() => sendMessage(s.text)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-hairline rounded-full text-body-sm text-muted hover:border-primary hover:text-primary transition-colors shadow-sm"
                    >
                      <span>{s.icon}</span>{s.text}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-0.5">
                {messages.map(msg => (
                  <MessageBubble key={msg.id} msg={msg} onDelete={deleteMessage} />
                ))}
                {sending && <TypingDots />}
                <div ref={bottomRef} className="h-2" />
              </div>
            )}
          </div>
        )}

        {/* Input bar */}
        {activeId && (
          <div className="flex-shrink-0 bg-[#f0f2f5] border-t border-hairline px-3 py-3">
            <div className="flex gap-2 items-end max-w-4xl mx-auto">
              <div className="flex-1 bg-white rounded-2xl border border-hairline shadow-sm overflow-hidden">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={t('ai.placeholder')}
                  rows={1}
                  disabled={sending}
                  className="w-full resize-none px-4 py-3 text-body-sm text-ink placeholder:text-muted focus:outline-none disabled:opacity-50 bg-transparent"
                  style={{ minHeight: '44px', maxHeight: '130px', overflowY: 'auto' }}
                  onInput={e => {
                    e.target.style.height = 'auto'
                    e.target.style.height = Math.min(e.target.scrollHeight, 130) + 'px'
                  }}
                />
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => sendMessage()}
                disabled={!input.trim() || sending}
                className="flex-shrink-0 w-11 h-11 flex items-center justify-center bg-primary text-white rounded-full hover:bg-primary-deep disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm"
              >
                <Send className="w-5 h-5" />
              </motion.button>
            </div>
            <p className="text-[11px] text-muted text-center mt-1.5">{t('ai.disclaimer')}</p>
          </div>
        )}
      </div>
    </div>
  )
}
