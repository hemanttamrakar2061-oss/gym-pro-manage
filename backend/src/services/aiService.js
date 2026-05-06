// backend/src/services/aiService.js
const { OPENAI_API_KEY } = require('../config/env')

const FALLBACK = `**Training Plan (Offline Mode)**

**Type:** General Fitness — Strength + Cardio Balance

**Weekly Schedule:**
- Monday: Upper Body Strength (45 min)
- Wednesday: Lower Body + Core (45 min)
- Friday: Cardio + Flexibility (30 min)

**Monday Workout:**
- Warm-up: 5 min light cardio
- Push-ups: 3×10, Rest Squats: 3×12, Dumbbell rows: 3×10
- Cool-down: 5 min stretching

**Wednesday Workout:**
- Warm-up: 5 min walking
- Bodyweight squats: 3×15, Lunges: 3×10 each leg, Plank: 3×30s
- Cool-down: Hamstring stretches

**Friday Workout:**
- 20 min moderate cardio (treadmill/bike)
- Full-body stretching routine: 10 min

**Safety Notes:** Start light, focus on form. Stop if you feel pain.

*Please confirm this plan with your trainer.*`

async function callOpenAI(prompt) {
  if (!OPENAI_API_KEY) return FALLBACK
  const { default: OpenAI } = await import('openai')
  const client = new OpenAI({ apiKey: OPENAI_API_KEY })
  const resp = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 1000,
  })
  return resp.choices[0].message.content
}

function buildPrompt({ goal, level, available_days, equipment, injury_notes, language }) {
  const lang = language === 'ne' ? 'Nepali' : 'English'
  return `You are a safe gym training assistant for GymPro Nepal.
Create a ${level}-level workout plan based on:
- Goal: ${goal}
- Available days per week: ${available_days}
- Equipment: ${equipment || 'basic gym equipment'}
- Injury/limitations: ${injury_notes || 'none'}

Rules:
- Do not give medical advice.
- Do not recommend extreme dieting or unsafe exercises.
- Keep the plan realistic, progressive, and safe.
- Always end with: "Please confirm this plan with your trainer."
- Respond in ${lang}.

Return a structured plan with: training type, weekly schedule, daily workout (warm-up, main, cooldown), safety notes.

Please confirm this plan with your trainer.`
}

module.exports = { callOpenAI, buildPrompt, FALLBACK }
