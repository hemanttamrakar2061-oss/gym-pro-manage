// backend/src/services/aiService.js
require('../config/env')

const FALLBACK = `**Training Plan (Offline Mode)**

**Type:** General Fitness — Strength + Cardio Balance

**Weekly Schedule:**
- Monday: Upper Body Strength (45 min)
- Wednesday: Lower Body + Core (45 min)
- Friday: Cardio + Flexibility (30 min)

**Monday Workout:**
- Warm-up: 5 min light cardio
- Push-ups: 3×10, Squats: 3×12, Dumbbell rows: 3×10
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

const CHAT_FALLBACK = "I'm having trouble connecting right now. Please try again in a moment, or contact your trainer directly for assistance."

// ── Daily usage tracker ───────────────────────────────────────────────────
const _usage = {}

function _today() {
  return new Date().toISOString().slice(0, 10)
}

function _getCount(name) {
  const d = _today()
  if (!_usage[name] || _usage[name].date !== d) _usage[name] = { date: d, count: 0 }
  return _usage[name].count
}

function _increment(name) {
  const d = _today()
  if (!_usage[name] || _usage[name].date !== d) _usage[name] = { date: d, count: 0 }
  _usage[name].count++
}

function _exhaust(name) {
  _usage[name] = { date: _today(), count: Infinity }
}

// ── Low-level API callers (all accept a messages array) ───────────────────

async function _openaiCompatChat(baseURL, apiKey, model, messages) {
  const { default: OpenAI } = await import('openai')
  const client = new OpenAI({ apiKey, baseURL })
  const resp = await client.chat.completions.create({
    model,
    messages,
    max_tokens: 1200,
  })
  return resp.choices[0].message.content
}

async function _geminiChat(messages) {
  const key = process.env.GEMINI_API_KEY
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`

  const systemMsg = messages.find(m => m.role === 'system')
  const chatMsgs = messages
    .filter(m => m.role !== 'system')
    .map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] }))

  const body = {
    contents: chatMsgs,
    ...(systemMsg ? { systemInstruction: { parts: [{ text: systemMsg.content }] } } : {}),
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw Object.assign(new Error(err?.error?.message || `Gemini HTTP ${res.status}`), { status: res.status })
  }
  const data = await res.json()
  return data.candidates[0].content.parts[0].text
}

async function _cloudflareChat(messages) {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID
  const url = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/meta/llama-3.1-8b-instruct`
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.CLOUDFLARE_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ messages }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw Object.assign(
      new Error(err?.errors?.[0]?.message || `Cloudflare HTTP ${res.status}`),
      { status: res.status }
    )
  }
  const data = await res.json()
  return data.result.response
}

async function _mistralChat(messages) {
  const res = await fetch('https://api.mistral.ai/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.MISTRAL_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ model: 'mistral-small-latest', messages, max_tokens: 1200 }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw Object.assign(new Error(err?.message || `Mistral HTTP ${res.status}`), { status: res.status })
  }
  const data = await res.json()
  return data.choices[0].message.content
}

// ── Provider registry ─────────────────────────────────────────────────────
const PROVIDERS = [
  {
    name: 'cerebras',
    dailyLimit: 500,
    available: () => !!process.env.CEREBRAS_API_KEY,
    call: (msgs) => _openaiCompatChat('https://api.cerebras.ai/v1', process.env.CEREBRAS_API_KEY, 'llama-3.3-70b', msgs),
  },
  {
    name: 'groq',
    dailyLimit: 1000,
    available: () => !!process.env.GROQ_API_KEY,
    call: (msgs) => _openaiCompatChat('https://api.groq.com/openai/v1', process.env.GROQ_API_KEY, 'llama-3.1-8b-instant', msgs),
  },
  {
    name: 'gemini',
    dailyLimit: 1000,
    available: () => !!process.env.GEMINI_API_KEY,
    call: (msgs) => _geminiChat(msgs),
  },
  {
    name: 'cloudflare',
    dailyLimit: 300,
    available: () => !!(process.env.CLOUDFLARE_API_KEY && process.env.CLOUDFLARE_ACCOUNT_ID),
    call: (msgs) => _cloudflareChat(msgs),
  },
  {
    name: 'mistral',
    dailyLimit: 1000,
    available: () => !!process.env.MISTRAL_API_KEY,
    call: (msgs) => _mistralChat(msgs),
  },
  {
    name: 'github',
    dailyLimit: 150,
    available: () => !!process.env.GITHUB_MODELS_TOKEN,
    call: (msgs) => _openaiCompatChat('https://models.inference.ai.azure.com', process.env.GITHUB_MODELS_TOKEN, 'gpt-4o-mini', msgs),
  },
  {
    name: 'openrouter',
    dailyLimit: 50,
    available: () => !!process.env.OPENROUTER_API_KEY,
    call: (msgs) => _openaiCompatChat('https://openrouter.ai/api/v1', process.env.OPENROUTER_API_KEY, 'meta-llama/llama-3.1-8b-instruct:free', msgs),
  },
  {
    name: 'huggingface',
    dailyLimit: 100,
    available: () => !!process.env.HUGGINGFACE_API_KEY,
    call: (msgs) => _openaiCompatChat(
      'https://api-inference.huggingface.co/models/HuggingFaceH4/zephyr-7b-beta/v1',
      process.env.HUGGINGFACE_API_KEY,
      'HuggingFaceH4/zephyr-7b-beta',
      msgs
    ),
  },
]

// ── Core caller — accepts a full messages array ───────────────────────────
async function callAIChat(messages) {
  for (const provider of PROVIDERS) {
    if (!provider.available()) continue

    const count = _getCount(provider.name)
    if (count >= provider.dailyLimit) {
      console.log(`[AI] ${provider.name}: daily limit reached (${count}/${provider.dailyLimit}), skipping`)
      continue
    }

    try {
      console.log(`[AI] Trying ${provider.name} (${count}/${provider.dailyLimit} today)...`)
      const result = await provider.call(messages)
      _increment(provider.name)
      console.log(`[AI] ${provider.name} OK — count now ${_getCount(provider.name)}/${provider.dailyLimit}`)
      return result
    } catch (err) {
      const status = err.status || err.response?.status
      if (status === 429 || status === 402 || status === 503) {
        console.log(`[AI] ${provider.name} quota/rate error (HTTP ${status}), marking exhausted`)
        _exhaust(provider.name)
      } else {
        console.log(`[AI] ${provider.name} error: ${err.message}`)
      }
    }
  }

  console.log('[AI] All providers exhausted — using fallback')
  return null
}

// ── Public API ────────────────────────────────────────────────────────────

// Used by legacy training-plan endpoint (single prompt → messages array)
async function callAI(prompt) {
  const result = await callAIChat([{ role: 'user', content: prompt }])
  return result ?? FALLBACK
}

function buildPrompt({ goal, level, available_days, equipment, injury_notes, language, age, gender, weight, height }) {
  const lang = language === 'ne' ? 'Nepali' : 'English'
  const bodyLine = (age || weight || height)
    ? `- Body stats: ${age ? age + ' y' : '?'}, ${gender || 'not specified'}, ${weight ? weight + ' kg' : '?'}, ${height ? height + ' cm' : '?'}`
    : ''
  return `You are a safe gym training assistant for GymPro Nepal.
Create a ${level}-level workout plan based on:
- Goal: ${goal}
- Available days per week: ${available_days}
- Equipment: ${equipment || 'basic gym equipment'}
- Injury/limitations: ${injury_notes || 'none'}${bodyLine ? '\n' + bodyLine : ''}

Rules:
- Do not give medical advice.
- Do not recommend extreme dieting or unsafe exercises.
- Keep the plan realistic, progressive, and safe.
- Always end with: "Please confirm this plan with your trainer."
- Respond in ${lang}.

Return a structured plan with: training type, weekly schedule, daily workout (warm-up, main, cooldown), safety notes.

Please confirm this plan with your trainer.`
}

function buildSystemPrompt(user) {
  const lang = user.language === 'ne' ? 'Nepali' : 'English'
  const bmi = user.weight && user.height
    ? (user.weight / Math.pow(user.height / 100, 2)).toFixed(1)
    : null
  const bodyStats = (user.age || user.weight || user.height)
    ? `\n- Age: ${user.age || 'unknown'} | Gender: ${user.gender || 'not specified'}
- Weight: ${user.weight ? user.weight + ' kg' : 'unknown'} | Height: ${user.height ? user.height + ' cm' : 'unknown'}${bmi ? ` | BMI: ${bmi}` : ''}`
    : ''
  return `You are an expert AI fitness coach at GymPro Nepal. You are helpful, motivating, and safety-conscious.

Member profile:
- Name: ${user.full_name}${bodyStats}
- Fitness goal: ${user.fitness_goal || 'not specified'}
- Experience level: ${user.experience_level || 'not specified'}
- Injuries/limitations: ${user.injury_notes || 'none'}

Guidelines:
- Keep replies concise and actionable (avoid walls of text unless the user asks for a full plan).
- Never provide medical diagnoses or prescribe treatments.
- If the user mentions pain or injury, advise rest and professional consultation.
- When the user changes their goal or preferences mid-conversation, adapt immediately.
- You can generate structured workout plans, answer fitness/nutrition questions, motivate, and adjust plans.
- Always end workout plan responses with: "Please confirm this plan with your trainer."
- Respond in ${lang}.`
}

module.exports = { callAI, callOpenAI: callAI, callAIChat, buildPrompt, buildSystemPrompt, FALLBACK, CHAT_FALLBACK }
