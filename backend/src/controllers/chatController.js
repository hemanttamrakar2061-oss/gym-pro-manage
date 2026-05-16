// backend/src/controllers/chatController.js
const db = require('../config/db')

const getConversations = (req, res) => {
  const userId = req.user.userId
  const convs = db.prepare(`
    WITH partners AS (
      SELECT DISTINCT
        CASE WHEN sender_id=? THEN receiver_id ELSE sender_id END AS other_id
      FROM chat_messages
      WHERE sender_id=? OR receiver_id=?
    )
    SELECT
      p.other_id,
      u.full_name, u.role,
      (SELECT message FROM chat_messages WHERE (sender_id=? AND receiver_id=p.other_id) OR (sender_id=p.other_id AND receiver_id=?) ORDER BY id DESC LIMIT 1) as last_message,
      (SELECT created_at FROM chat_messages WHERE (sender_id=? AND receiver_id=p.other_id) OR (sender_id=p.other_id AND receiver_id=?) ORDER BY id DESC LIMIT 1) as last_at,
      (SELECT COUNT(*) FROM chat_messages WHERE sender_id=p.other_id AND receiver_id=? AND is_read=0) as unread
    FROM partners p
    JOIN users u ON u.id = p.other_id
    ORDER BY last_at DESC
  `).all(userId, userId, userId, userId, userId, userId, userId, userId)
  res.json({ conversations: convs })
}

const getMessages = (req, res) => {
  const userId = req.user.userId
  const otherId = req.params.userId
  const messages = db.prepare(`
    SELECT cm.*, u.full_name as sender_name FROM chat_messages cm
    JOIN users u ON u.id=cm.sender_id
    WHERE (sender_id=? AND receiver_id=?) OR (sender_id=? AND receiver_id=?)
    ORDER BY cm.id ASC
  `).all(userId, otherId, otherId, userId)
  db.prepare('UPDATE chat_messages SET is_read=1 WHERE sender_id=? AND receiver_id=?').run(otherId, userId)
  res.json({ messages })
}

const sendMessage = (req, res) => {
  const { receiver_id, message } = req.body
  const { lastInsertRowid } = db.prepare(
    'INSERT INTO chat_messages (sender_id,receiver_id,message) VALUES (?,?,?)'
  ).run(req.user.userId, receiver_id, message)
  const msg = db.prepare('SELECT * FROM chat_messages WHERE id=?').get(lastInsertRowid)
  res.status(201).json({ message: msg })
}

const markRead = (req, res) => {
  db.prepare('UPDATE chat_messages SET is_read=1 WHERE id=? AND receiver_id=?').run(req.params.messageId, req.user.userId)
  res.json({ message: 'Marked read' })
}

module.exports = { getConversations, getMessages, sendMessage, markRead }
