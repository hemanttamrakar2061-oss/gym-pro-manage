// backend/src/services/membershipService.js
const db = require('../config/db')

function getMembershipStatus(endDate) {
  const end = new Date(endDate)
  const now = new Date()
  const daysLeft = Math.ceil((end - now) / 86400000)
  if (daysLeft < 0) return { status: 'expired', daysLeft: 0 }
  if (daysLeft <= 7) return { status: 'expiring', daysLeft }
  return { status: 'active', daysLeft }
}

function getActiveMembership(memberId) {
  return db.prepare(`
    SELECT m.*, p.name as plan_name, p.price, p.features
    FROM memberships m
    JOIN membership_plans p ON p.id = m.plan_id
    WHERE m.member_id = ? AND m.status = 'active'
    ORDER BY m.id DESC LIMIT 1
  `).get(memberId)
}

module.exports = { getMembershipStatus, getActiveMembership }
