// gym-app/backend/src/middleware/rateLimit.js
const rateLimit = require('express-rate-limit')

const globalLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 100, standardHeaders: true, legacyHeaders: false })
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: true, legacyHeaders: false, message: { message: 'Too many attempts, try again later' } })

module.exports = { global: globalLimiter, auth: authLimiter }
