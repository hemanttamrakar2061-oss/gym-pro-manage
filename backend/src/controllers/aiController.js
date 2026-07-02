// backend/src/controllers/aiController.js
const db = require('../config/db')
const { callAI, callAIChat, buildPrompt, buildSystemPrompt, FALLBACK, CHAT_FALLBACK } = require('../services/aiService')

// ── Legacy: one-shot training plan ───────────────────────────────────────
const generatePlan = async (req, res) => {
  const { goal, level, available_days, equipment, injury_notes } = req.body
  const userId = req.user.userId
  // searching algorithm and join algorithm (graph concept)
  const user = db.prepare(`
    SELECT u.language, mp.age, mp.gender, mp.weight, mp.height
    FROM users u LEFT JOIN member_profiles mp ON mp.user_id = u.id
    WHERE u.id = ?
  `).get(userId)
  if (!user) return res.status(404).json({ message: 'User not found' })
  const prompt = buildPrompt({ goal, level, available_days, equipment, injury_notes,
    language: user.language, age: user.age, gender: user.gender, weight: user.weight, height: user.height })
  let ai_response
  try {
    // ai processing (heuristic / nlp algorithm )
    ai_response = await callAI(prompt)
  } catch (err) {
    console.error('AI error:', err.message)
    ai_response = FALLBACK
  }
  const { lastInsertRowid } = db.prepare(
    'INSERT INTO ai_training_requests (member_id,goal,level,available_days,equipment,injury_notes,language,ai_response) VALUES (?,?,?,?,?,?,?,?)'
  ).run(userId, goal, level, available_days, equipment, injury_notes, user.language, ai_response)
  res.json({ id: lastInsertRowid, ai_response })
}

const getHistory = (req, res) => {
  const history = db.prepare('SELECT * FROM ai_training_requests WHERE member_id=? ORDER BY id DESC LIMIT 10').all(req.user.userId)
  res.json({ history })
}
// searching algorithm
const getHistoryById = (req, res) => {
  const record = db.prepare('SELECT * FROM ai_training_requests WHERE id=? AND member_id=?').get(req.params.id, req.user.userId)
  if (!record) return res.status(404).json({ message: 'Not found' })
  res.json(record)
}

// ── Conversations ─────────────────────────────────────────────────────────
const getConversations = (req, res) => {
  // sorting algorithm order by and counting algorithm 
  const rows = db.prepare(`
    SELECT c.*,
      (SELECT content FROM ai_messages WHERE conversation_id=c.id AND role != 'system' ORDER BY id DESC LIMIT 1) as last_message,
      (SELECT COUNT(*) FROM ai_messages WHERE conversation_id=c.id AND role != 'system') as message_count
    FROM ai_conversations c
    WHERE c.member_id=?
    ORDER BY c.updated_at DESC
    LIMIT 30
  `).all(req.user.userId)
  res.json({ conversations: rows })
}

const createConversation = (req, res) => {
  const { title } = req.body
  const { lastInsertRowid } = db.prepare(
    'INSERT INTO ai_conversations (member_id, title) VALUES (?, ?)'
  ).run(req.user.userId, title || 'New Chat')
  const conv = db.prepare('SELECT * FROM ai_conversations WHERE id=?').get(lastInsertRowid)
  res.status(201).json({ conversation: conv })
}

const deleteConversation = (req, res) => {
  const conv = db.prepare('SELECT id FROM ai_conversations WHERE id=? AND member_id=?').get(req.params.id, req.user.userId)
  if (!conv) return res.status(404).json({ message: 'Not found' })
  db.prepare('DELETE FROM ai_conversations WHERE id=?').run(req.params.id)
  res.json({ message: 'Deleted' })
}

const getConvMessages = (req, res) => {
  const conv = db.prepare('SELECT * FROM ai_conversations WHERE id=? AND member_id=?').get(req.params.id, req.user.userId)
  if (!conv) return res.status(404).json({ message: 'Not found' })
  // sorting algorithm order by
    const messages = db.prepare(
    "SELECT * FROM ai_messages WHERE conversation_id=? AND role != 'system' ORDER BY id ASC"
  ).all(req.params.id)
  res.json({ conversation: conv, messages })
}

// ── Chat ──────────────────────────────────────────────────────────────────
const chat = async (req, res) => {
  const { conversation_id, message } = req.body
  if (!message?.trim()) return res.status(400).json({ message: 'Message is required' })
  // seraching algorithm
  const userId = req.user.userId
  const conv = db.prepare('SELECT * FROM ai_conversations WHERE id=? AND member_id=?').get(conversation_id, userId)
  if (!conv) return res.status(404).json({ message: 'Conversation not found' })

  // Save user message immediately
  db.prepare('INSERT INTO ai_messages (conversation_id, role, content) VALUES (?,?,?)').run(conversation_id, 'user', message.trim())

  // Auto-name the conversation from the first user message (truncated)
  if (conv.title === 'New Chat') {
   // string manipulation algorithm 
    const shortTitle = message.trim().slice(0, 50) + (message.trim().length > 50 ? '…' : '')
    db.prepare('UPDATE ai_conversations SET title=? WHERE id=?').run(shortTitle, conversation_id)
  }

  // Fetch member profile for system prompt (include body stats for personalization)
  const user = db.prepare(`
    SELECT u.full_name, u.language, mp.fitness_goal, mp.experience_level, mp.injury_notes,
           mp.age, mp.gender, mp.weight, mp.height
    FROM users u
    LEFT JOIN member_profiles mp ON mp.user_id = u.id
    WHERE u.id = ?
  `).get(userId)

  // Build messages array: system + last 20 non-system messages
  // sorting algorithm order by descending and traversal algorithm (list processing)=
  // this algorithm can iterating over message list and reversing order
  const history = db.prepare(
    "SELECT role, content FROM ai_messages WHERE conversation_id=? AND role != 'system' ORDER BY id DESC LIMIT 20"
  ).all(conversation_id).reverse()
// stack/Queue concept (chat system )=Queue /sepquence processing algorithm
  const messages = [
    { role: 'system', content: buildSystemPrompt(user) },
    ...history,
  ]

  // Call AI
  let aiText
  try {
    // ai processing (heuristic/nlp algorithm)
    aiText = await callAIChat(messages)
    if (!aiText) aiText = CHAT_FALLBACK
  } catch (err) {
    console.error('AI chat error:', err.message)
    aiText = CHAT_FALLBACK
  }

  // Save assistant reply
  const { lastInsertRowid } = db.prepare(
    'INSERT INTO ai_messages (conversation_id, role, content) VALUES (?,?,?)'
  ).run(conversation_id, 'assistant', aiText)

  db.prepare("UPDATE ai_conversations SET updated_at=datetime('now') WHERE id=?").run(conversation_id)

  const saved = db.prepare('SELECT * FROM ai_messages WHERE id=?').get(lastInsertRowid)
  res.json({ message: saved })
}
// join algorithm (graph concept)
const deleteMessage = (req, res) => {
  const msg = db.prepare(`
    SELECT am.id FROM ai_messages am
    JOIN ai_conversations ac ON ac.id = am.conversation_id
    WHERE am.id = ? AND ac.member_id = ? AND am.role = 'user'
  `).get(req.params.id, req.user.userId)
  if (!msg) return res.status(404).json({ message: 'Message not found' })
  db.prepare('DELETE FROM ai_messages WHERE id = ?').run(req.params.id)
  res.json({ message: 'Deleted' })
}

module.exports = { generatePlan, getHistory, getHistoryById, getConversations, createConversation, deleteConversation, getConvMessages, chat, deleteMessage }
