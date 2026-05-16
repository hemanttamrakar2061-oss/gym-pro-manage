// backend/src/routes/member.js
const router = require('express').Router()
const auth = require('../middleware/auth')
const rbac = require('../middleware/rbac')
const ctrl = require('../controllers/memberController')

router.use(auth, rbac('member'))
router.get('/dashboard', ctrl.getDashboard)
router.get('/profile', ctrl.getProfile)
router.put('/profile', ctrl.updateProfile)
router.get('/membership', ctrl.getMembership)
router.get('/workouts/today', ctrl.getTodayWorkout)
router.get('/workouts/week', ctrl.getWeekWorkout)
router.post('/workouts/log', ctrl.logWorkout)
router.get('/progress', ctrl.getProgress)
router.get('/payments', ctrl.getPayments)
router.get('/notifications', ctrl.getNotifications)
router.put('/notifications/:id/read', ctrl.markNotificationRead)

module.exports = router
