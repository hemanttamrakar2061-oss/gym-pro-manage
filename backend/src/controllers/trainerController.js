// backend/src/controllers/trainerController.js
const db = require('../config/db')

const getDashboard = (req, res) => {
  const trainerId = req.user.userId
  const members = db.prepare(`
    SELECT u.id, u.full_name, u.email, mp.fitness_goal, mp.experience_level,
           (SELECT COUNT(*) FROM daily_training_logs WHERE member_id=u.id AND completed=1 AND log_date=date('now')) as today_done
    FROM users u JOIN member_profiles mp ON mp.user_id=u.id
    WHERE mp.assigned_trainer_id=?
  `).all(trainerId)
  res.json({ members, totalMembers: members.length })
}

const getMembers = (req, res) => {
  const members = db.prepare(`
    SELECT mp.*, u.id, u.full_name, u.email, u.phone, u.status,
           (SELECT COUNT(DISTINCT log_date) FROM daily_training_logs WHERE member_id=u.id AND completed=1) as total_days
    FROM users u JOIN member_profiles mp ON mp.user_id=u.id
    WHERE mp.assigned_trainer_id=? AND u.role='member'
    ORDER BY u.full_name
  `).all(req.user.userId)
  res.json({ members })
}

const getMemberById = (req, res) => {
  const trainerId = req.user.userId
  const memberId = req.params.id
  const exists = db.prepare('SELECT u.id FROM users u WHERE u.id=? AND u.role=?').get(memberId, 'member')
  if (!exists) return res.status(404).json({ message: 'Member not found' })
  const member = db.prepare(`
    SELECT mp.*, u.* FROM users u JOIN member_profiles mp ON mp.user_id=u.id
    WHERE u.id=? AND mp.assigned_trainer_id=?
  `).get(memberId, trainerId)
  if (!member) return res.status(403).json({ message: 'Not your member' })
  const logs = db.prepare(`
    SELECT dtl.*, we.exercise_name FROM daily_training_logs dtl
    JOIN workout_exercises we ON we.id=dtl.exercise_id
    WHERE dtl.member_id=? ORDER BY dtl.log_date DESC LIMIT 30
  `).all(memberId)
  const plan = db.prepare(`
    SELECT wp.*, json_group_array(json_object('id',we.id,'exercise_name',we.exercise_name,'sets',we.sets,'reps',we.reps,'weight',we.weight,'day_of_week',we.day_of_week)) as exercises
    FROM workout_plans wp LEFT JOIN workout_exercises we ON we.workout_plan_id=wp.id
    WHERE wp.member_id=? AND wp.trainer_id=?
    GROUP BY wp.id ORDER BY wp.id DESC LIMIT 1
  `).get(memberId, trainerId)
  res.json({ member, logs, plan })
}

const createWorkoutPlan = (req, res) => {
  const { member_id, title, goal, start_date, end_date, notes, exercises } = req.body
  const trainerId = req.user.userId
  const member = db.prepare('SELECT user_id FROM member_profiles WHERE user_id=? AND assigned_trainer_id=?').get(member_id, trainerId)
  if (!member) return res.status(403).json({ message: 'Not your member' })
  const result = db.transaction(() => {
    const { lastInsertRowid: planId } = db.prepare(
      'INSERT INTO workout_plans (member_id,trainer_id,title,goal,start_date,end_date,notes) VALUES (?,?,?,?,?,?,?)'
    ).run(member_id, trainerId, title, goal, start_date, end_date, notes)
    const insertEx = db.prepare('INSERT INTO workout_exercises (workout_plan_id,exercise_name,sets,reps,weight,duration_minutes,day_of_week) VALUES (?,?,?,?,?,?,?)')
    for (const ex of (exercises || [])) {
      insertEx.run(planId, ex.exercise_name, ex.sets, ex.reps, ex.weight, ex.duration_minutes, ex.day_of_week)
    }
    return planId
  })()
  res.status(201).json({ planId: result })
}

const updateWorkoutPlan = (req, res) => {
  const { title, goal, notes, exercises } = req.body
  const plan = db.prepare('SELECT * FROM workout_plans WHERE id=? AND trainer_id=?').get(req.params.id, req.user.userId)
  if (!plan) return res.status(404).json({ message: 'Plan not found' })
  db.transaction(() => {
    db.prepare('UPDATE workout_plans SET title=?,goal=?,notes=? WHERE id=?').run(title, goal, notes, plan.id)
    db.prepare('DELETE FROM workout_exercises WHERE workout_plan_id=?').run(plan.id)
    const insertEx = db.prepare('INSERT INTO workout_exercises (workout_plan_id,exercise_name,sets,reps,weight,duration_minutes,day_of_week) VALUES (?,?,?,?,?,?,?)')
    for (const ex of (exercises || [])) {
      insertEx.run(plan.id, ex.exercise_name, ex.sets, ex.reps, ex.weight, ex.duration_minutes, ex.day_of_week)
    }
  })()
  res.json({ message: 'Plan updated' })
}

const markAttendance = (req, res) => {
  const { member_id, date } = req.body
  const trainerId = req.user.userId
  const owned = db.prepare('SELECT user_id FROM member_profiles WHERE user_id=? AND assigned_trainer_id=?').get(member_id, trainerId)
  if (!owned) return res.status(403).json({ message: 'Not your member' })
  db.prepare(`
    INSERT OR IGNORE INTO daily_training_logs (member_id, exercise_id, log_date, completed)
    SELECT ?, we.id, ?, 1 FROM workout_exercises we
    JOIN workout_plans wp ON wp.id=we.workout_plan_id WHERE wp.member_id=? LIMIT 1
  `).run(member_id, date || new Date().toISOString().split('T')[0], member_id)
  res.json({ message: 'Attendance marked' })
}

module.exports = { getDashboard, getMembers, getMemberById, createWorkoutPlan, updateWorkoutPlan, markAttendance }
