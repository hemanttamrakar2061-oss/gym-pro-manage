// backend/src/routes/chat.js
const router = require('express').Router()
const auth = require('../middleware/auth')
const ctrl = require('../controllers/chatController')

router.use(auth)
router.get('/conversations', ctrl.getConversations)
router.get('/messages/:userId', ctrl.getMessages)
router.post('/messages', ctrl.sendMessage)
router.put('/messages/read/:messageId', ctrl.markRead)

module.exports = router
