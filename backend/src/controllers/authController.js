// backend/src/controllers/authController.js
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const { randomInt } = require('crypto')
const db = require('../config/db')
const { JWT_SECRET } = require('../config/env')

const COST = 12
// JWT Token generation algorithm 
function signToken(user) {
  // this is the line (
  return jwt.sign({ userId: user.id, role: user.role, email: user.email }, JWT_SECRET, { expiresIn: '7d' })
// )
}





function safeUser(user) {
  return { id: user.id, full_name: user.full_name, email: user.email, role: user.role, language: user.language, status: user.status }
}
   // password hashing algorithm (security)
const register = (req, res) => {
  const { full_name, email, password, phone, language = 'en' } = req.body
  // duplicate check algorithm (
  if (db.prepare('SELECT id FROM users WHERE email = ?').get(email)) {
    return res.status(409).json({ message: 'Email already registered' })
  }
  //)
  // this is the (
  const password_hash = bcrypt.hashSync(password, COST)
  // )





  // transaction algorithm (database consistency ) (
  const result = db.transaction(() => {
    const { lastInsertRowid: userId } = db.prepare(
      `INSERT INTO users (full_name, email, password_hash, phone, role, language) VALUES (?, ?, ?, ?, 'member', ?)`
    ).run(full_name, email, password_hash, phone || null, language)
    db.prepare('INSERT INTO member_profiles (user_id) VALUES (?)').run(userId)
    return userId
    //)
  })()
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(result)
  res.status(201).json({ token: signToken(user), user: safeUser(user) })
}





// password verification algorithm (login)
const login = (req, res) => {
  const { email, password } = req.body
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email)
  // this is the line (
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ message: 'Invalid email or password' })
  }
  //)
  if (user.status === 'suspended') {
    return res.status(403).json({ message: 'Account suspended. Contact admin.' })
  }
  res.json({ token: signToken(user), user: safeUser(user) })
}




const me = (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.userId)
  if (!user) return res.status(404).json({ message: 'User not found' })
  res.json(safeUser(user))
}




const updateLanguage = (req, res) => {
  const { language } = req.body
  if (!['en', 'ne'].includes(language)) return res.status(400).json({ message: 'Invalid language' })
  db.prepare('UPDATE users SET language = ? WHERE id = ?').run(language, req.user.userId)
  res.json({ language })
}


// otp generation algorithm 
const forgotPassword = (req, res) => {
  const { email } = req.body
  const user = db.prepare('SELECT id FROM users WHERE email = ?').get(email)
  if (!user) return res.json({ message: 'If that email exists, a reset code was sent.' })
 // this is the code (
  const otp = randomInt(100000, 1000000).toString()
  // )
  const expires = Date.now() + 15 * 60 * 1000
  db.prepare('UPDATE users SET reset_token = ?, reset_token_expires = ? WHERE id = ?').run(otp, expires, user.id)
  console.log(`[DEV] Password reset OTP for ${email}: ${otp}`)
  res.json({ message: 'If that email exists, a reset code was sent.' })
}



const resetPassword = (req, res) => {
  const { email, otp, password } = req.body
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email)
  // OTP verification algorithm (
  if (!user || user.reset_token !== otp || Date.now() > user.reset_token_expires) {
    return res.status(400).json({ message: 'Invalid or expired reset code' })
  }
  //)
  const password_hash = bcrypt.hashSync(password, COST)
  db.prepare('UPDATE users SET password_hash = ?, reset_token = NULL, reset_token_expires = NULL WHERE id = ?').run(password_hash, user.id)
  res.json({ message: 'Password reset successfully' })
}   




// here also used a password hashing alogorithm
const changePassword = async (req, res) => {
  const { password } = req.body
  if (!password || password.length < 8) {
    return res.status(400).json({ message: 'Password must be at least 8 characters' })
  }
  // this is the (
  const password_hash = await bcrypt.hash(password, 12)
  //)
  db.prepare('UPDATE users SET password_hash=? WHERE id=?').run(password_hash, req.user.userId)
  res.json({ message: 'Password updated' })
}


module.exports = { register, login, me, updateLanguage, forgotPassword, resetPassword, changePassword }
