// backend/src/routes/ai.js
const router = require('express').Router()
const auth = require('../middleware/auth')
const rbac = require('../middleware/rbac')
const ctrl = require('../controllers/aiController')

router.use(auth, rbac('member'))
router.post('/training-plan', ctrl.generatePlan)
router.get('/history', ctrl.getHistory)
router.get('/history/:id', ctrl.getHistoryById)

module.exports = router
