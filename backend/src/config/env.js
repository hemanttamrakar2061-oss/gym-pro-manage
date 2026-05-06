// gym-app/backend/src/config/env.js
require('dotenv').config()

const required = ['JWT_SECRET']
required.forEach(key => {
  if (!process.env[key]) throw new Error(`Missing required env var: ${key}`)
})

module.exports = {
  PORT: parseInt(process.env.PORT, 10) || 5000,
  JWT_SECRET: process.env.JWT_SECRET,
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:5173',
  OPENAI_API_KEY: process.env.OPENAI_API_KEY || null,
}
