const db = require('../config/db')
const { callAIChat, CHAT_FALLBACK } = require('../services/aiService')

const ACTIVITY = {
  sedentary: { multiplier: 1.2,   label: 'sedentary (little or no exercise)' },
  light:     { multiplier: 1.375, label: 'lightly active (1–3 days/week)' },
  moderate:  { multiplier: 1.55,  label: 'moderately active (3–5 days/week)' },
  active:    { multiplier: 1.725, label: 'very active (6–7 days/week)' },
  extra:     { multiplier: 1.9,   label: 'extremely active (hard daily exercise or physical job)' },
}

function calcBMR(weight, height, age, gender) {
  if ((gender || '').toLowerCase() === 'female') {
    return 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age)
  }
  return 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age)
}

function calcMacros(tdee, goal) {
  let calories = Math.round(tdee)
  if (goal === 'Weight Loss')  calories = Math.max(1200, Math.round(tdee - 500))
  else if (goal === 'Muscle Gain') calories = Math.round(tdee + 300)

  let pPct, cPct, fPct
  if      (goal === 'Weight Loss')  { pPct = 0.35; cPct = 0.35; fPct = 0.30 }
  else if (goal === 'Muscle Gain')  { pPct = 0.30; cPct = 0.45; fPct = 0.25 }
  else if (goal === 'Strength')     { pPct = 0.30; cPct = 0.40; fPct = 0.30 }
  else if (goal === 'Endurance')    { pPct = 0.20; cPct = 0.55; fPct = 0.25 }
  else                              { pPct = 0.25; cPct = 0.45; fPct = 0.30 }

  return {
    calories,
    protein_g: Math.round((calories * pPct) / 4),
    carbs_g:   Math.round((calories * cPct) / 4),
    fat_g:     Math.round((calories * fPct) / 9),
  }
}

const generateDietPlan = async (req, res) => {
  const { activity_level = 'moderate' } = req.body
  const userId = req.user.userId

  const profile = db.prepare(`
    SELECT u.full_name, u.language, mp.age, mp.gender, mp.height, mp.weight,
           mp.fitness_goal, mp.experience_level, mp.injury_notes
    FROM users u
    LEFT JOIN member_profiles mp ON mp.user_id = u.id
    WHERE u.id = ?
  `).get(userId)

  if (!profile) return res.status(404).json({ message: 'Profile not found' })

  const { age, gender, height, weight, fitness_goal, experience_level, injury_notes, full_name, language } = profile

  if (!age || !height || !weight) {
    return res.status(400).json({ message: 'Please complete your profile (age, height, weight) before generating a diet plan.' })
  }

  const bmr  = Math.round(calcBMR(weight, height, age, gender || 'male'))
  const act  = ACTIVITY[activity_level] || ACTIVITY.moderate
  const tdee = Math.round(bmr * act.multiplier)
  const macros = calcMacros(tdee, fitness_goal)
  const lang = language === 'ne' ? 'Nepali' : 'English'

  const pPct = Math.round((macros.protein_g * 4 / macros.calories) * 100)
  const cPct = Math.round((macros.carbs_g   * 4 / macros.calories) * 100)
  const fPct = Math.round((macros.fat_g     * 9 / macros.calories) * 100)

  const system = `You are a certified sports nutritionist at GymPro Nepal. Provide safe, realistic, and culturally appropriate meal plans using locally available Nepali and South Asian foods. Never recommend extreme diets, fasting below 1200 kcal, or medical treatments.`

  const userMsg = `Create a detailed personalized daily meal plan for:

**Profile:** ${full_name}, ${age} years, ${gender || 'not specified'}, ${height} cm, ${weight} kg
**Fitness Goal:** ${fitness_goal || 'General Fitness'} | **Level:** ${experience_level || 'beginner'}
**Activity:** ${act.label}
**Injuries / Allergies:** ${injury_notes || 'none'}

**Calculated Nutritional Targets:**
- BMR: ${bmr} kcal/day | TDEE: ${tdee} kcal/day
- Daily Calorie Target: **${macros.calories} kcal**
- Protein: **${macros.protein_g}g** (${pPct}%) | Carbs: **${macros.carbs_g}g** (${cPct}%) | Fat: **${macros.fat_g}g** (${fPct}%)

Please provide a full-day meal plan with these sections:
1. **Early Morning** (wake-up / pre-workout if applicable)
2. **Breakfast** — with estimated kcal and macros
3. **Mid-Morning Snack**
4. **Lunch** — with estimated kcal and macros
5. **Pre/Post-Workout Snack** (if relevant)
6. **Dinner** — with estimated kcal and macros
7. **Evening Snack** (optional, light)
8. **Daily Water Intake** recommendation
9. **3 Key Tips** specific to the goal

Use locally available Nepali foods (dal bhat, roti, chiura, etc.) where practical. Include realistic portion sizes.

End with: "Please confirm this plan with a qualified nutritionist or your healthcare provider."

Respond in ${lang}.`

  let ai_response
  try {
    ai_response = await callAIChat([
      { role: 'system', content: system },
      { role: 'user', content: userMsg },
    ])
    if (!ai_response) ai_response = CHAT_FALLBACK
  } catch (err) {
    console.error('[Diet] AI error:', err.message)
    ai_response = CHAT_FALLBACK
  }

  const { lastInsertRowid } = db.prepare(`
    INSERT INTO diet_plans (member_id, calories_target, protein_g, carbs_g, fat_g, activity_level, ai_response)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(userId, macros.calories, macros.protein_g, macros.carbs_g, macros.fat_g, activity_level, ai_response)

  res.json({ id: lastInsertRowid, bmr, tdee, ...macros, activity_level, ai_response })
}

const getDietPlans = (req, res) => {
  const plans = db.prepare(`
    SELECT id, calories_target, protein_g, carbs_g, fat_g, activity_level,
           created_at, substr(ai_response, 1, 140) as preview
    FROM diet_plans WHERE member_id = ? ORDER BY created_at DESC LIMIT 10
  `).all(req.user.userId)
  res.json({ plans })
}

const getDietPlan = (req, res) => {
  const plan = db.prepare('SELECT * FROM diet_plans WHERE id = ? AND member_id = ?').get(req.params.id, req.user.userId)
  if (!plan) return res.status(404).json({ message: 'Plan not found' })
  res.json({ plan })
}

module.exports = { generateDietPlan, getDietPlans, getDietPlan }
