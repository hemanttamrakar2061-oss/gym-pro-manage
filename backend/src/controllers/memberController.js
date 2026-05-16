// backend/src/controllers/memberController.js
const db = require('../config/db')
const { getMembershipStatus, getActiveMembership } = require('../services/membershipService')

const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']

const getDashboard = (req, res) => {
  const userId = req.user.userId
  const membership = getActiveMembership(userId)
  const profile = db.prepare(`
    SELECT mp.*, u.full_name as trainer_name, u.email as trainer_email
    FROM member_profiles mp
    LEFT JOIN users u ON u.id = mp.assigned_trainer_id
    WHERE mp.user_id = ?
  `).get(userId)
  const todayStr = new Date().toISOString().split('T')[0]
  const dayName = DAYS[new Date().getDay()]
  const todayWorkout = db.prepare(`
    SELECT we.*, dtl.completed, dtl.id as log_id
    FROM workout_exercises we
    JOIN workout_plans wp ON wp.id = we.workout_plan_id
    LEFT JOIN daily_training_logs dtl ON dtl.exercise_id = we.id AND dtl.log_date = ? AND dtl.member_id = ?
    WHERE wp.member_id = ? AND (we.day_of_week IS NULL OR we.day_of_week = ?)
    ORDER BY we.id
  `).all(todayStr, userId, userId, dayName)
  const thisMonth = todayStr.slice(0, 7)
  const attendance = db.prepare(`
    SELECT COUNT(DISTINCT log_date) as days
    FROM daily_training_logs
    WHERE member_id = ? AND log_date LIKE ? AND completed = 1
  `).get(userId, `${thisMonth}%`)
  const latestAI = db.prepare(`
    SELECT ai_response FROM ai_training_requests WHERE member_id = ? ORDER BY id DESC LIMIT 1
  `).get(userId)
  res.json({
    membership: membership ? { ...membership, ...getMembershipStatus(membership.end_date) } : null,
    profile,
    todayWorkout,
    attendance: attendance.days,
    latestAI: latestAI?.ai_response || null,
  })
}

const getProfile = (req, res) => {
  const profile = db.prepare(`
    SELECT u.full_name, u.email, u.phone, u.language, mp.*,
           t.full_name as trainer_name
    FROM users u
    LEFT JOIN member_profiles mp ON mp.user_id = u.id
    LEFT JOIN users t ON t.id = mp.assigned_trainer_id
    WHERE u.id = ?
  `).get(req.user.userId)
  if (!profile) return res.status(404).json({ message: 'Profile not found' })
  res.json(profile)
}

const updateProfile = (req, res) => {
  const { full_name, phone, age, gender, height, weight, fitness_goal, experience_level, injury_notes } = req.body
  db.prepare('UPDATE users SET full_name = ?, phone = ? WHERE id = ?').run(full_name, phone, req.user.userId)
  db.prepare(`
    UPDATE member_profiles SET age=?, gender=?, height=?, weight=?, fitness_goal=?, experience_level=?, injury_notes=?
    WHERE user_id=?
  `).run(
    age != null ? Number(age) : null,
    gender || null,
    height != null ? Number(height) : null,
    weight != null ? Number(weight) : null,
    fitness_goal || null,
    experience_level || null,
    injury_notes || null,
    req.user.userId
  )
  res.json({ message: 'Profile updated' })
}

const getMembership = (req, res) => {
  const membership = getActiveMembership(req.user.userId)
  if (!membership) return res.json({ membership: null })
  res.json({ membership: { ...membership, ...getMembershipStatus(membership.end_date) } })
}

const getTodayWorkout = (req, res) => {
  const userId = req.user.userId
  const todayStr = new Date().toISOString().split('T')[0]
  const dayName = DAYS[new Date().getDay()]
  const exercises = db.prepare(`
    SELECT we.*, dtl.completed, dtl.actual_sets, dtl.actual_reps, dtl.actual_weight, dtl.notes as log_notes, dtl.id as log_id
    FROM workout_exercises we
    JOIN workout_plans wp ON wp.id = we.workout_plan_id
    LEFT JOIN daily_training_logs dtl ON dtl.exercise_id = we.id AND dtl.log_date = ? AND dtl.member_id = ?
    WHERE wp.member_id = ? AND (we.day_of_week IS NULL OR we.day_of_week = ?)
    ORDER BY we.id
  `).all(todayStr, userId, userId, dayName)
  res.json({ date: todayStr, exercises })
}

const logWorkout = (req, res) => {
  const { exercise_id, completed, actual_sets, actual_reps, actual_weight, notes } = req.body
  const userId = req.user.userId
  const owned = db.prepare(`
    SELECT we.id FROM workout_exercises we
    JOIN workout_plans wp ON wp.id = we.workout_plan_id
    WHERE we.id = ? AND wp.member_id = ?
  `).get(exercise_id, userId)
  if (!owned) return res.status(403).json({ message: 'Exercise not in your plan' })
  const todayStr = new Date().toISOString().split('T')[0]
  const existing = db.prepare('SELECT id FROM daily_training_logs WHERE member_id=? AND exercise_id=? AND log_date=?').get(userId, exercise_id, todayStr)
  if (existing) {
    db.prepare('UPDATE daily_training_logs SET completed=?,actual_sets=?,actual_reps=?,actual_weight=?,notes=? WHERE id=?')
      .run(completed ? 1 : 0, actual_sets, actual_reps, actual_weight, notes, existing.id)
  } else {
    db.prepare('INSERT INTO daily_training_logs (member_id,exercise_id,log_date,completed,actual_sets,actual_reps,actual_weight,notes) VALUES (?,?,?,?,?,?,?,?)')
      .run(userId, exercise_id, todayStr, completed ? 1 : 0, actual_sets, actual_reps, actual_weight, notes)
  }
  res.json({ message: 'Logged' })
}

const getProgress = (req, res) => {
  const userId = req.user.userId
  const weightHistory = db.prepare(`
    SELECT log_date, AVG(actual_weight) as weight FROM daily_training_logs
    WHERE member_id = ? AND actual_weight IS NOT NULL
    GROUP BY log_date ORDER BY log_date DESC LIMIT 30
  `).all(userId)
  const attendanceByMonth = db.prepare(`
    SELECT substr(log_date,1,7) as month, COUNT(DISTINCT log_date) as days
    FROM daily_training_logs WHERE member_id = ? AND completed = 1
    GROUP BY month ORDER BY month DESC LIMIT 6
  `).all(userId)
  const completionRate = db.prepare(`
    SELECT
      SUM(CASE WHEN completed=1 THEN 1 ELSE 0 END) as done,
      COUNT(*) as total
    FROM daily_training_logs WHERE member_id = ?
  `).get(userId)
  res.json({ weightHistory, attendanceByMonth, completionRate })
}

const getPayments = (req, res) => {
  const payments = db.prepare(`
    SELECT p.*, mp.name as plan_name FROM payments p
    JOIN memberships m ON m.id = p.membership_id
    JOIN membership_plans mp ON mp.id = m.plan_id
    WHERE p.member_id = ? ORDER BY p.id DESC
  `).all(req.user.userId)
  res.json({ payments })
}

const getNotifications = (req, res) => {
  const notifications = db.prepare(`
    SELECT * FROM notifications WHERE user_id = ? ORDER BY id DESC LIMIT 20
  `).all(req.user.userId)
  const unread = db.prepare('SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = 0').get(req.user.userId)
  res.json({ notifications, unread: unread.count })
}

const markNotificationRead = (req, res) => {
  db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?').run(req.params.id, req.user.userId)
  res.json({ message: 'Marked read' })
}

const getWeekWorkout = (req, res) => {
  const userId = req.user.userId
  const todayStr = new Date().toISOString().split('T')[0]
  const exercises = db.prepare(`
    SELECT we.*, wp.title as plan_title,
           dtl.completed, dtl.actual_sets, dtl.actual_reps, dtl.actual_weight
    FROM workout_exercises we
    JOIN workout_plans wp ON wp.id = we.workout_plan_id
    LEFT JOIN daily_training_logs dtl
      ON dtl.exercise_id = we.id AND dtl.log_date = ? AND dtl.member_id = ?
    WHERE wp.member_id = ?
    ORDER BY
      CASE we.day_of_week
        WHEN 'Monday'    THEN 1 WHEN 'Tuesday'   THEN 2 WHEN 'Wednesday' THEN 3
        WHEN 'Thursday'  THEN 4 WHEN 'Friday'    THEN 5 WHEN 'Saturday'  THEN 6
        WHEN 'Sunday'    THEN 7 ELSE 8
      END, we.id
  `).all(todayStr, userId, userId)
  res.json({ exercises })
}

module.exports = { getDashboard, getProfile, updateProfile, getMembership, getTodayWorkout, getWeekWorkout, logWorkout, getProgress, getPayments, getNotifications, markNotificationRead }
