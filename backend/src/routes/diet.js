const router = require('express').Router()
const auth = require('../middleware/auth')
const rbac = require('../middleware/rbac')
const ctrl = require('../controllers/dietController')

router.use(auth, rbac('member'))
router.post('/generate', ctrl.generateDietPlan)
router.get('/plans', ctrl.getDietPlans)
router.get('/plans/:id', ctrl.getDietPlan)

module.exports = router
