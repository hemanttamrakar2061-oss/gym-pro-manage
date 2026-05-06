// backend/src/routes/auth.js
const router = require('express').Router()
const { body } = require('express-validator')
const ctrl = require('../controllers/authController')
const auth = require('../middleware/auth')
const validate = require('../middleware/validate')
const { auth: authLimiter } = require('../middleware/rateLimit')

router.post('/register', authLimiter, [
  body('full_name').trim().notEmpty().withMessage('Name required'),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }).withMessage('Password min 8 chars'),
  body('language').optional().isIn(['en', 'ne']).withMessage('Invalid language'),
], validate, ctrl.register)

router.post('/login', authLimiter, [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
], validate, ctrl.login)

router.get('/me', auth, ctrl.me)
router.put('/language', auth, ctrl.updateLanguage)
router.post('/forgot-password', [body('email').isEmail()], validate, ctrl.forgotPassword)
router.post('/reset-password', authLimiter, [
  body('email').isEmail(),
  body('otp').notEmpty(),
  body('password').isLength({ min: 8 }),
], validate, ctrl.resetPassword)

router.put('/change-password', auth, ctrl.changePassword)

module.exports = router
