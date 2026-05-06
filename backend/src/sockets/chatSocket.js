// backend/src/sockets/chatSocket.js
const jwt = require('jsonwebtoken')
const db = require('../config/db')
const { JWT_SECRET } = require('../config/env')

module.exports = function chatSocket(io) {
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token
    if (!token) return next(new Error('No token'))
    try {
      socket.user = jwt.verify(token, JWT_SECRET)
      next()
    } catch {
      next(new Error('Invalid token'))
    }
  })

  io.on('connection', (socket) => {
    const userId = socket.user.userId
    socket.join(`user:${userId}`)

    socket.on('send_message', ({ receiver_id, message }) => {
      if (!receiver_id || !message || typeof message !== 'string' || message.trim().length === 0) return
      if (message.length > 2000) return
      const { lastInsertRowid } = db.prepare(
        'INSERT INTO chat_messages (sender_id,receiver_id,message) VALUES (?,?,?)'
      ).run(userId, receiver_id, message.trim())
      const msg = db.prepare('SELECT * FROM chat_messages WHERE id=?').get(lastInsertRowid)
      io.to(`user:${receiver_id}`).emit('new_message', msg)
      socket.emit('message_sent', msg)
    })

    socket.on('typing', ({ receiver_id }) => {
      io.to(`user:${receiver_id}`).emit('user_typing', { sender_id: userId })
    })

    socket.on('mark_read', ({ message_id }) => {
      const msg = db.prepare('SELECT * FROM chat_messages WHERE id=?').get(message_id)
      if (msg && msg.receiver_id === userId) {
        db.prepare('UPDATE chat_messages SET is_read=1 WHERE id=? AND receiver_id=?').run(message_id, userId)
        io.to(`user:${msg.sender_id}`).emit('message_read', { message_id })
      }
    })

    socket.on('disconnect', () => socket.leave(`user:${userId}`))
  })
}
