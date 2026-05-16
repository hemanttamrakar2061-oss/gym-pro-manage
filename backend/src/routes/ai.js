// backend/src/routes/ai.js
const router = require('express').Router()
const auth = require('../middleware/auth')
const rbac = require('../middleware/rbac')
const ctrl = require('../controllers/aiController')

router.use(auth, rbac('member'))

// Legacy one-shot plan generation
router.post('/training-plan', ctrl.generatePlan)
router.get('/history', ctrl.getHistory)
router.get('/history/:id', ctrl.getHistoryById)

// Conversational AI coach
router.get('/conversations', ctrl.getConversations)
router.post('/conversations', ctrl.createConversation)
router.delete('/conversations/:id', ctrl.deleteConversation)
router.get('/conversations/:id/messages', ctrl.getConvMessages)
router.post('/chat', ctrl.chat)
router.delete('/messages/:id', ctrl.deleteMessage)

module.exports = router
