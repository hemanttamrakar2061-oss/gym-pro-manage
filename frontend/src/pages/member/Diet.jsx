import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import Button from '../../components/ui/Button'
import Spinner from '../../components/ui/Spinner'

// ── Markdown renderer (same pattern as AICoach) ───────────────────────────
function AIPlan({ content }) {
  const lines = content.split('\n')
  const nodes = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (/^#{1,3}\s/.test(line)) {
      nodes.push(<p key={i} className="font-semibold text-ink mt-4 mb-1 text-body-md">{line.replace(/^#{1,3}\s/, '')}</p>)
    } else if (/^[-*]\s/.test(line)) {
      const items = []
      while (i < lines.length && /^[-*]\s/.test(lines[i])) {
        items.push(<li key={i} className="ml-4 list-disc">{renderInline(lines[i].replace(/^[-*]\s/, ''))}</li>)
        i++
      }
      nodes.push(<ul key={`ul-${i}`} className="my-1 space-y-0.5">{items}</ul>)
      continue
    } else if (/^\d+\.\s/.test(line)) {
      const items = []
      while (i < lines.length && /^\d+\.\s/.test(lines[i])) {
        items.push(<li key={i} className="ml-4 list-decimal">{renderInline(lines[i].replace(/^\d+\.\s/, ''))}</li>)
        i++
      }
      nodes.push(<ol key={`ol-${i}`} className="my-1 space-y-0.5">{items}</ol>)
      continue
    } else if (line.trim() === '') {
      nodes.push(<div key={i} className="h-2" />)
    } else {
      nodes.push(<p key={i} className="leading-relaxed">{renderInline(line)}</p>)
    }
    i++
  }
  return <div className="text-body-sm text-ink space-y-0.5">{nodes}</div>
}

function renderInline(text) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g)
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>
    if (part.startsWith('*') && part.endsWith('*')) return <em key={i}>{part.slice(1, -1)}</em>
    return part
  })
}

// ── Activity options ──────────────────────────────────────────────────────
const ACTIVITY_OPTIONS = [
  { value: 'sedentary', label: 'Sedentary',        desc: 'Desk job, little/no exercise' },
  { value: 'light',     label: 'Lightly Active',   desc: '1–3 workouts per week' },
  { value: 'moderate',  label: 'Moderately Active', desc: '3–5 workouts per week' },
  { value: 'active',    label: 'Very Active',       desc: '6–7 workouts per week' },
  { value: 'extra',     label: 'Extremely Active',  desc: 'Hard daily training or physical job' },
]

// ── Macro card ────────────────────────────────────────────────────────────
function MacroCard({ label, value, unit, sub, color }) {
  return (
    <div className={`bg-surface-elevated rounded-lg border-t-4 ${color} p-5 flex-1 min-w-[130px]`}>
      <p className="text-caption text-muted font-semibold uppercase tracking-wider mb-1">{label}</p>
      <p className="text-heading-md font-semibold text-ink">{value.toLocaleString()}<span className="text-body-sm font-normal text-muted ml-1">{unit}</span></p>
      {sub && <p className="text-caption text-muted mt-0.5">{sub}</p>}
    </div>
  )
}

export default function Diet() {
  const { t } = useTranslation()
  const [profile, setProfile]       = useState(null)
  const [activity, setActivity]     = useState('moderate')
  const [result, setResult]         = useState(null)
  const [history, setHistory]       = useState([])
  const [expandedId, setExpandedId] = useState(null)
  const [expandedPlan, setExpandedPlan] = useState(null)
  const [generating, setGenerating] = useState(false)
  const [loading, setLoading]       = useState(true)
  const [error, setError]           = useState(null)

  useEffect(() => {
    Promise.all([
      api.get('/api/member/profile'),
      api.get('/api/member/diet/plans'),
    ]).then(([p, h]) => {
      setProfile(p.data)
      setHistory(h.data.plans || [])
    }).catch(() => setError(t('common.error')))
      .finally(() => setLoading(false))
  }, [])

  const generate = async () => {
    setError(null)
    setGenerating(true)
    try {
      const { data } = await api.post('/api/member/diet/generate', { activity_level: activity })
      setResult(data)
      const { data: h } = await api.get('/api/member/diet/plans')
      setHistory(h.plans || [])
    } catch (err) {
      setError(err.response?.data?.message || t('common.error'))
    } finally {
      setGenerating(false)
    }
  }

  const loadHistoryPlan = async (id) => {
    if (expandedId === id) { setExpandedId(null); setExpandedPlan(null); return }
    try {
      const { data } = await api.get(`/api/member/diet/plans/${id}`)
      setExpandedPlan(data.plan)
      setExpandedId(id)
    } catch { /* ignore */ }
  }

  if (loading) return <div className="flex justify-center pt-20"><Spinner /></div>

  const bmi = profile?.weight && profile?.height
    ? (profile.weight / Math.pow(profile.height / 100, 2)).toFixed(1)
    : null

  const profileComplete = profile?.age && profile?.height && profile?.weight
  const actOpt = ACTIVITY_OPTIONS.find(a => a.value === activity)

  return (
    <div className="max-w-3xl space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-display-md font-medium text-on-dark">{t('diet.title')}</h1>
        <p className="text-body-sm text-on-dark-mute mt-1">{t('diet.subtitle')}</p>
      </div>

      {/* Profile Stats */}
      <div className="bg-surface-elevated rounded-lg border border-hairline p-5">
        <div className="flex items-center justify-between mb-4">
          <p className="text-body-sm font-semibold text-ink">{t('diet.yourStats')}</p>
          <Link to="/member/profile" className="text-caption text-primary hover:underline">{t('diet.editProfile')}</Link>
        </div>
        {profileComplete ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: t('profile.age'),    value: profile.age + ' yrs' },
              { label: t('profile.weight'), value: profile.weight + ' kg' },
              { label: t('profile.height'), value: profile.height + ' cm' },
              { label: 'BMI',               value: bmi },
            ].map(s => (
              <div key={s.label} className="bg-surface-deep rounded-md p-3 text-center">
                <p className="text-caption text-muted mb-0.5">{s.label}</p>
                <p className="text-body-md font-semibold text-ink">{s.value}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-md p-4">
            <span className="text-xl">⚠️</span>
            <div>
              <p className="text-body-sm font-semibold text-amber-800">{t('diet.incompleteProfile')}</p>
              <p className="text-caption text-amber-700">{t('diet.incompleteProfileHint')}</p>
              <Link to="/member/profile" className="text-caption text-primary font-semibold hover:underline mt-1 inline-block">{t('diet.goToProfile')}</Link>
            </div>
          </div>
        )}
        {profile?.fitness_goal && (
          <p className="text-caption text-muted mt-3">
            {t('profile.goal')}: <span className="font-semibold text-ink">{profile.fitness_goal}</span>
            {profile.experience_level && <> · {t('profile.level')}: <span className="font-semibold text-ink capitalize">{profile.experience_level}</span></>}
          </p>
        )}
      </div>

      {/* Activity Selector + Generate */}
      <div className="bg-surface-elevated rounded-lg border border-hairline p-5 space-y-5">
        <div>
          <p className="text-body-sm font-semibold text-ink mb-3">{t('diet.activityLevel')}</p>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
            {ACTIVITY_OPTIONS.map(opt => (
              <button key={opt.value} type="button"
                onClick={() => setActivity(opt.value)}
                className={`rounded-md border p-3 text-left transition-colors ${
                  activity === opt.value
                    ? 'border-primary bg-primary/5'
                    : 'border-hairline hover:border-primary/40'
                }`}>
                <p className={`text-caption font-semibold ${activity === opt.value ? 'text-primary' : 'text-ink'}`}>{opt.label}</p>
                <p className="text-caption text-muted mt-0.5 leading-snug">{opt.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-3">
            <p className="text-body-sm text-red-600">{error}</p>
          </div>
        )}

        <Button variant="primary" onClick={generate} disabled={generating || !profileComplete} className="w-full sm:w-auto">
          {generating ? (
            <span className="flex items-center gap-2"><Spinner />{t('diet.generating')}</span>
          ) : t('diet.generate')}
        </Button>
      </div>

      {/* Results */}
      {result && (
        <div className="space-y-5">
          {/* TDEE summary row */}
          <div className="flex flex-wrap gap-2 text-caption text-muted bg-surface-deep rounded-md px-4 py-3">
            <span>BMR: <strong className="text-ink">{result.bmr} kcal</strong></span>
            <span className="text-hairline">·</span>
            <span>TDEE: <strong className="text-ink">{result.tdee} kcal</strong></span>
            <span className="text-hairline">·</span>
            <span>{actOpt?.label}</span>
          </div>

          {/* Macro cards */}
          <div className="flex flex-wrap gap-3">
            <MacroCard label={t('diet.calories')} value={result.calories} unit="kcal" sub={t('diet.dailyTarget')} color="border-primary" />
            <MacroCard label={t('diet.protein')}  value={result.protein_g} unit="g" sub={Math.round(result.protein_g * 4 / result.calories * 100) + '% of calories'} color="border-blue-400" />
            <MacroCard label={t('diet.carbs')}    value={result.carbs_g}   unit="g" sub={Math.round(result.carbs_g   * 4 / result.calories * 100) + '% of calories'} color="border-amber-400" />
            <MacroCard label={t('diet.fat')}      value={result.fat_g}     unit="g" sub={Math.round(result.fat_g     * 9 / result.calories * 100) + '% of calories'} color="border-purple-400" />
          </div>

          {/* AI meal plan */}
          <div className="bg-surface-elevated rounded-lg border border-hairline p-6">
            <p className="text-body-md font-semibold text-ink mb-4">{t('diet.mealPlan')}</p>
            <AIPlan content={result.ai_response} />
            <p className="text-caption text-muted mt-5 border-t border-hairline pt-4">{t('diet.disclaimer')}</p>
          </div>
        </div>
      )}

      {/* History */}
      {history.length > 0 && (
        <div>
          <p className="text-body-md font-semibold text-ink mb-3">{t('diet.history')}</p>
          <div className="space-y-2">
            {history.map(plan => (
              <div key={plan.id} className="bg-surface-elevated rounded-lg border border-hairline overflow-hidden">
                <button type="button"
                  onClick={() => loadHistoryPlan(plan.id)}
                  className="w-full flex items-center justify-between px-5 py-4 hover:bg-surface-deep transition-colors text-left">
                  <div>
                    <p className="text-body-sm font-semibold text-ink">
                      {plan.calories_target} kcal · P {plan.protein_g}g · C {plan.carbs_g}g · F {plan.fat_g}g
                    </p>
                    <p className="text-caption text-muted mt-0.5">{plan.created_at?.slice(0, 10)} · {plan.activity_level}</p>
                  </div>
                  <span className="text-muted text-lg">{expandedId === plan.id ? '↑' : '↓'}</span>
                </button>
                {expandedId === plan.id && expandedPlan && (
                  <div className="px-5 pb-5 border-t border-hairline">
                    <div className="pt-4">
                      <AIPlan content={expandedPlan.ai_response} />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
