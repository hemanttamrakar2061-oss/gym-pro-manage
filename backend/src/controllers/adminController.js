// backend/src/controllers/adminController.js
const bcrypt = require('bcrypt')
const db = require('../config/db')
// counting algorithm and matching algorithm like 
const getDashboard = (req, res) => {
  const totalMembers = db.prepare("SELECT COUNT(*) as c FROM users WHERE role='member'").get().c
  const totalTrainers = db.prepare("SELECT COUNT(*) as c FROM users WHERE role='trainer'").get().c
  const activeMs = db.prepare("SELECT COUNT(*) as c FROM memberships WHERE status='active'").get().c
  const expiredMs = db.prepare("SELECT COUNT(*) as c FROM memberships WHERE status='expired'").get().c
  const monthlyRevenue = db.prepare(`
    SELECT COALESCE(SUM(amount),0) as total FROM payments
    WHERE payment_status='paid' AND paid_at LIKE ?
  `).get(`${new Date().toISOString().slice(0,7)}%`).total
  const pendingPayments = db.prepare("SELECT COUNT(*) as c FROM payments WHERE payment_status='pending'").get().c
  const newThisMonth = db.prepare(`
    SELECT COUNT(*) as c FROM users WHERE role='member' AND created_at LIKE ?
  `).get(`${new Date().toISOString().slice(0,7)}%`).c
  res.json({ totalMembers, totalTrainers, activeMs, expiredMs, monthlyRevenue, pendingPayments, newThisMonth })
}
// sorting algorithm like orderby descending order DESC & graph relationship and mapping 
const getMembers = (req, res) => {
  const members = db.prepare(`
    SELECT u.id, u.full_name, u.email, u.phone, u.status, u.created_at,
           mp.fitness_goal, mp.experience_level,
           t.full_name as trainer_name,
           ms.status as membership_status, ms.end_date
    FROM users u
    LEFT JOIN member_profiles mp ON mp.user_id=u.id
    LEFT JOIN users t ON t.id=mp.assigned_trainer_id
    LEFT JOIN memberships ms ON ms.member_id=u.id AND ms.status='active'
    WHERE u.role='member'
    ORDER BY u.created_at DESC
  `).all()
  res.json({ members })
}

const createMember = (req, res) => {
  const { full_name, email, password, phone } = req.body
  // searching algorithm is used with prepared statement
  if (db.prepare('SELECT id FROM users WHERE email=?').get(email)) {
    return res.status(409).json({ message: 'Email already exists' })
  }
  // hashing algorithm
  const password_hash = bcrypt.hashSync(password || 'Member@123', 12)
  // atomic transaction algorithm
  const result = db.transaction(() => {
    const { lastInsertRowid: userId } = db.prepare(
      `INSERT INTO users (full_name, email, password_hash, phone, role) VALUES (?,?,?,?,'member')`
    ).run(full_name, email, password_hash, phone)
    db.prepare('INSERT INTO member_profiles (user_id) VALUES (?)').run(userId)
    return userId
  })()
  res.status(201).json({ id: result })
}

const updateMember = (req, res) => {
  const { full_name, phone, status } = req.body
  const result = db.prepare('UPDATE users SET full_name=?,phone=?,status=? WHERE id=? AND role=?').run(full_name, phone, status, req.params.id, 'member')
  if (result.changes === 0) return res.status(404).json({ message: 'Member not found' })
  res.json({ message: 'Member updated' })
}

const deleteMember = (req, res) => {
  db.prepare("DELETE FROM users WHERE id=? AND role='member'").run(req.params.id)
  res.json({ message: 'Member deleted' })
}
// sorting algorithm order by fullname & grouping algorithm
const getTrainers = (req, res) => {
  const trainers = db.prepare(`
    SELECT u.id, u.full_name, u.email, u.phone, u.status,
           tp.specialization, tp.experience_years, tp.bio, tp.certification, tp.photo_url,
           COUNT(mp.user_id) as member_count
    FROM users u
    LEFT JOIN trainer_profiles tp ON tp.user_id=u.id
    LEFT JOIN member_profiles mp ON mp.assigned_trainer_id=u.id
    WHERE u.role='trainer'
    GROUP BY u.id ORDER BY u.full_name
  `).all()
  res.json({ trainers })
}

const createTrainer = (req, res) => {
  const { full_name, email, password, phone, specialization, experience_years, bio, certification } = req.body
  // searching algorithm 
  if (db.prepare('SELECT id FROM users WHERE email=?').get(email)) {
    return res.status(409).json({ message: 'Email already exists' })
  }
  // hashing algorithm
  const password_hash = bcrypt.hashSync(password || 'Trainer@123', 12)
 // transaction algorithm 
  const result = db.transaction(() => {
    const { lastInsertRowid: userId } = db.prepare(
      `INSERT INTO users (full_name, email, password_hash, phone, role) VALUES (?,?,?,?,'trainer')`
    ).run(full_name, email, password_hash, phone)
    db.prepare('INSERT INTO trainer_profiles (user_id,specialization,experience_years,bio,certification) VALUES (?,?,?,?,?)')
      .run(userId, specialization, experience_years, bio, certification)
    return userId
  })()
  res.status(201).json({ id: result })
}

const updateTrainer = (req, res) => {
  const { full_name, phone, status, specialization, experience_years, bio, certification } = req.body
  const changed = db.transaction(() => {
    const r = db.prepare('UPDATE users SET full_name=?,phone=?,status=? WHERE id=? AND role=?').run(full_name, phone, status, req.params.id, 'trainer')
    db.prepare('UPDATE trainer_profiles SET specialization=?,experience_years=?,bio=?,certification=? WHERE user_id=?')
      .run(specialization, experience_years, bio, certification, req.params.id)
    return r.changes
  })()
  if (changed === 0) return res.status(404).json({ message: 'Trainer not found' })
  res.json({ message: 'Trainer updated' })
}

const deleteTrainer = (req, res) => {
  db.prepare("DELETE FROM users WHERE id=? AND role='trainer'").run(req.params.id)
  res.json({ message: 'Trainer deleted' })
}

const assignTrainer = (req, res) => {
  const { member_id, trainer_id } = req.body
  db.prepare('UPDATE member_profiles SET assigned_trainer_id=? WHERE user_id=?').run(trainer_id, member_id)
  res.json({ message: 'Trainer assigned' })
}

const getPlans = (req, res) => {
  const plans = db.prepare('SELECT * FROM membership_plans ORDER BY price').all()
  res.json({ plans })
}

const createPlan = (req, res) => {
  const { name, price, duration_days, features } = req.body
  const { lastInsertRowid } = db.prepare(
    'INSERT INTO membership_plans (name,price,duration_days,features) VALUES (?,?,?,?)'
  ).run(name, price, duration_days, JSON.stringify(features || []))
  res.status(201).json({ id: lastInsertRowid })
}

const updatePlan = (req, res) => {
  const { name, price, duration_days, features, status } = req.body
  db.prepare('UPDATE membership_plans SET name=?,price=?,duration_days=?,features=?,status=? WHERE id=?')
    .run(name, price, duration_days, JSON.stringify(features || []), status, req.params.id)
  res.json({ message: 'Plan updated' })
}

const deletePlan = (req, res) => {
  db.prepare('UPDATE membership_plans SET status=? WHERE id=?').run('inactive', req.params.id)
  res.json({ message: 'Plan deactivated' })
}
// order by p.id DESC & join graph relation concept and mapping concept
const getPayments = (req, res) => {
  const payments = db.prepare(`
    SELECT p.*, u.full_name, u.email, mp_plan.name as plan_name
    FROM payments p JOIN users u ON u.id=p.member_id
    JOIN memberships ms ON ms.id=p.membership_id
    JOIN membership_plans mp_plan ON mp_plan.id=ms.plan_id
    ORDER BY p.id DESC
  `).all()
  res.json({ payments })
}

const recordPayment = (req, res) => {
  const { member_id, plan_id, amount, payment_method } = req.body
  const today = new Date().toISOString().split('T')[0]
  // searching algorithm 
  const plan = db.prepare('SELECT * FROM membership_plans WHERE id=?').get(plan_id)
  if (!plan) return res.status(404).json({ message: 'Plan not found' })
 // arithmetic algorithm date calculation 
    const endDate = new Date(Date.now() + plan.duration_days * 86400000).toISOString().split('T')[0]
  // atomic transaction algorithm
  const result = db.transaction(() => {
    const { lastInsertRowid: msId } = db.prepare(
      `INSERT INTO memberships (member_id,plan_id,start_date,end_date,status,payment_status) VALUES (?,?,?,?,'active','paid')`
    ).run(member_id, plan_id, today, endDate)
    db.prepare(
      `INSERT INTO payments (member_id,membership_id,amount,payment_method,payment_status,paid_at) VALUES (?,?,?,?,'paid',?)`
    ).run(member_id, msId, amount, payment_method, today)
    return msId
  })()
  res.status(201).json({ membershipId: result })
}
// grouping algorithm 
const getReports = (req, res) => {
  const revenueByMonth = db.prepare(`
    SELECT substr(paid_at,1,7) as month, SUM(amount) as total
    FROM payments WHERE payment_status='paid'
    GROUP BY month ORDER BY month DESC LIMIT 12
  `).all()
  const attendanceByMonth = db.prepare(`
    SELECT substr(log_date,1,7) as month, COUNT(*) as total_logs, COUNT(DISTINCT member_id) as active_members
    FROM daily_training_logs WHERE completed=1
    GROUP BY month ORDER BY month DESC LIMIT 6
  `).all()
  const popularPlan = db.prepare(`
    SELECT mp.name, COUNT(*) as count FROM memberships ms
    JOIN membership_plans mp ON mp.id=ms.plan_id
    WHERE ms.status='active' GROUP BY mp.id ORDER BY count DESC LIMIT 1
  `).get()
  res.json({ revenueByMonth, attendanceByMonth, popularPlan })
}

module.exports = {
  getDashboard, getMembers, createMember, updateMember, deleteMember,
  getTrainers, createTrainer, updateTrainer, deleteTrainer, assignTrainer,
  getPlans, createPlan, updatePlan, deletePlan,
  getPayments, recordPayment, getReports
}
