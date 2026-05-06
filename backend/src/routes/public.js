// backend/src/routes/public.js
const router = require('express').Router()
const db = require('../config/db')

router.get('/plans', (req, res) => {
  const plans = db.prepare("SELECT * FROM membership_plans WHERE status='active' ORDER BY price").all()
  res.json({ plans })
})

router.get('/trainers', (req, res) => {
  const trainers = db.prepare(`
    SELECT u.id, u.full_name, tp.specialization, tp.experience_years, tp.bio, tp.certification
    FROM users u
    LEFT JOIN trainer_profiles tp ON tp.user_id=u.id
    WHERE u.role='trainer' AND u.status='active'
    ORDER BY u.full_name
  `).all()
  res.json({ trainers })
})

module.exports = router
