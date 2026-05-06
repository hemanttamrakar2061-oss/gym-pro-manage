// backend/src/routes/trainer.js
const router = require('express').Router()
const auth = require('../middleware/auth')
const rbac = require('../middleware/rbac')
const ctrl = require('../controllers/trainerController')

router.use(auth, rbac('trainer'))
router.get('/dashboard', ctrl.getDashboard)
router.get('/members', ctrl.getMembers)
router.get('/members/:id', ctrl.getMemberById)
router.post('/workout-plans', ctrl.createWorkoutPlan)
router.put('/workout-plans/:id', ctrl.updateWorkoutPlan)
router.post('/attendance', ctrl.markAttendance)

module.exports = router
