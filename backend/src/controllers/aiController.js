// backend/src/controllers/aiController.js
const db = require('../config/db')
const { callOpenAI, buildPrompt, FALLBACK } = require('../services/aiService')

const generatePlan = async (req, res) => {
  const { goal, level, available_days, equipment, injury_notes } = req.body
  const userId = req.user.userId
  const user = db.prepare('SELECT language FROM users WHERE id=?').get(userId)
  if (!user) return res.status(404).json({ message: 'User not found' })
  const prompt = buildPrompt({ goal, level, available_days, equipment, injury_notes, language: user.language })
  let ai_response
  try {
    ai_response = await callOpenAI(prompt)
  } catch (err) {
    console.error('OpenAI error:', err.message)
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

const getHistoryById = (req, res) => {
  const record = db.prepare('SELECT * FROM ai_training_requests WHERE id=? AND member_id=?').get(req.params.id, req.user.userId)
  if (!record) return res.status(404).json({ message: 'Not found' })
  res.json(record)
}

module.exports = { generatePlan, getHistory, getHistoryById }
