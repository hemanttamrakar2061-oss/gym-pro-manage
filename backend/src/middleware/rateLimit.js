// gym-app/backend/src/middleware/rateLimit.js
const rateLimit = require('express-rate-limit')

const skipInTest = () => process.env.NODE_ENV === 'test'

const globalLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 1000, standardHeaders: true, legacyHeaders: false, skip: skipInTest })
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 50, standardHeaders: true, legacyHeaders: false, message: { message: 'Too many attempts, try again later' }, skip: skipInTest })

module.exports = { global: globalLimiter, auth: authLimiter }
