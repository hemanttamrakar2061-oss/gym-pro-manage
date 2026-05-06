// backend/src/services/notificationService.js
const db = require('../config/db')

function createNotification(userId, title, message, type) {
  db.prepare(`
    INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)
  `).run(userId, title, message, type)
}

module.exports = { createNotification }
