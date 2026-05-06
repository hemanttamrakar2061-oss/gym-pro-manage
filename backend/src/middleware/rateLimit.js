// gym-app/backend/src/middleware/rateLimit.js
const rateLimit = require('express-rate-limit')

const global = rateLimit({ windowMs: 15 * 60 * 1000, max: 100, standardHeaders: true, legacyHeaders: false })
const auth = rateLimit({ windowMs: 15 * 60 * 1000, max: 5, message: { message: 'Too many attempts, try again later' } })

module.exports = { global, auth }
