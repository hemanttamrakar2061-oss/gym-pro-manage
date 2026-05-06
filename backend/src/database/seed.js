require('dotenv').config()
const bcrypt = require('bcrypt')
const db = require('../config/db')

const COST = 12

function seed() {
  db.transaction(() => {
    db.prepare('DELETE FROM daily_training_logs').run()
    db.prepare('DELETE FROM workout_exercises').run()
    db.prepare('DELETE FROM workout_plans').run()
    db.prepare('DELETE FROM ai_training_requests').run()
    db.prepare('DELETE FROM chat_messages').run()
    db.prepare('DELETE FROM notifications').run()
    db.prepare('DELETE FROM payments').run()
    db.prepare('DELETE FROM memberships').run()
    db.prepare('DELETE FROM membership_plans').run()
    db.prepare('DELETE FROM member_profiles').run()
    db.prepare('DELETE FROM trainer_profiles').run()
    db.prepare('DELETE FROM users').run()

    const insertUser = db.prepare(`
      INSERT INTO users (full_name, email, password_hash, phone, role, language)
      VALUES (?, ?, ?, ?, ?, 'en')
    `)
    const insertMemberProfile = db.prepare(`
      INSERT INTO member_profiles (user_id, fitness_goal, experience_level)
      VALUES (?, ?, ?)
    `)
    const insertTrainerProfile = db.prepare(`
      INSERT INTO trainer_profiles (user_id, specialization, experience_years, bio, certification)
      VALUES (?, ?, ?, ?, ?)
    `)

    const adminHash = bcrypt.hashSync('Admin@123', COST)
    insertUser.run('Admin User', 'admin@gympro.com', adminHash, '9800000000', 'admin')
    console.log('Admin created')

    const t1Hash = bcrypt.hashSync('Trainer@123', COST)
    const { lastInsertRowid: t1Id } = insertUser.run('Rajesh Sharma', 'trainer1@gympro.com', t1Hash, '9811111111', 'trainer')
    insertTrainerProfile.run(t1Id, 'Strength & Conditioning', 5, 'Certified personal trainer with 5 years experience in strength training.', 'NASM-CPT')

    const t2Hash = bcrypt.hashSync('Trainer@123', COST)
    const { lastInsertRowid: t2Id } = insertUser.run('Sita Thapa', 'trainer2@gympro.com', t2Hash, '9822222222', 'trainer')
    insertTrainerProfile.run(t2Id, 'Yoga & Flexibility', 3, 'Yoga instructor specialising in flexibility and mindfulness.', 'RYT-200')

    const m1Hash = bcrypt.hashSync('Member@123', COST)
    const { lastInsertRowid: m1Id } = insertUser.run('Bikash Rai', 'member1@gympro.com', m1Hash, '9833333333', 'member')
    insertMemberProfile.run(m1Id, 'Weight Loss', 'beginner')

    const m2Hash = bcrypt.hashSync('Member@123', COST)
    const { lastInsertRowid: m2Id } = insertUser.run('Anita Gurung', 'member2@gympro.com', m2Hash, '9844444444', 'member')
    insertMemberProfile.run(m2Id, 'Muscle Gain', 'intermediate')

    db.prepare('UPDATE member_profiles SET assigned_trainer_id = ? WHERE user_id = ?').run(t1Id, m1Id)
    db.prepare('UPDATE member_profiles SET assigned_trainer_id = ? WHERE user_id = ?').run(t2Id, m2Id)

    const insertPlan = db.prepare(`
      INSERT INTO membership_plans (name, price, duration_days, features, status)
      VALUES (?, ?, ?, ?, 'active')
    `)
    insertPlan.run('Basic Monthly', 2500, 30,
      JSON.stringify(['Gym access', 'Basic workout tracking', 'Membership dashboard']))
    const { lastInsertRowid: p2Id } = insertPlan.run('Standard Quarterly', 6500, 90,
      JSON.stringify(['Gym access', 'Workout tracking', 'Trainer chat', 'Progress monitoring', 'Monthly progress review']))
    const { lastInsertRowid: p3Id } = insertPlan.run('Premium Yearly', 22000, 365,
      JSON.stringify(['Gym access', 'Trainer chat', 'AI training assistant', 'Personalised workout plan', 'Progress reports', 'Priority support']))

    const today = new Date().toISOString().split('T')[0]
    const in90 = new Date(Date.now() + 90 * 86400000).toISOString().split('T')[0]
    const in365 = new Date(Date.now() + 365 * 86400000).toISOString().split('T')[0]

    const insertMembership = db.prepare(`
      INSERT INTO memberships (member_id, plan_id, start_date, end_date, status, payment_status)
      VALUES (?, ?, ?, ?, 'active', 'paid')
    `)
    const { lastInsertRowid: ms1Id } = insertMembership.run(m1Id, p2Id, today, in90)
    const { lastInsertRowid: ms2Id } = insertMembership.run(m2Id, p3Id, today, in365)

    const insertPayment = db.prepare(`
      INSERT INTO payments (member_id, membership_id, amount, payment_method, payment_status, paid_at)
      VALUES (?, ?, ?, 'cash', 'paid', ?)
    `)
    insertPayment.run(m1Id, ms1Id, 6500, today)
    insertPayment.run(m2Id, ms2Id, 22000, today)
  })()

  console.log('Seed complete.')
  console.log('Admin:   admin@gympro.com / Admin@123')
  console.log('Trainer: trainer1@gympro.com / Trainer@123')
  console.log('Member:  member1@gympro.com / Member@123')
}

seed()
