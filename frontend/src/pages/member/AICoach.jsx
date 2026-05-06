// gym-app/frontend/src/pages/member/AICoach.jsx
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import api from '../../services/api'
import Button from '../../components/ui/Button'
import Spinner from '../../components/ui/Spinner'

const goals = ['Weight Loss', 'Muscle Gain', 'Strength', 'Endurance', 'Flexibility', 'General Fitness']
const levels = ['beginner', 'intermediate', 'advanced']
const equipmentOptions = ['Dumbbells', 'Barbells', 'Machines', 'Treadmill', 'Resistance Bands', 'Bodyweight Only']

export default function AICoach() {
  const { t } = useTranslation()
  const [form, setForm] = useState({ goal: '', level: 'beginner', available_days: 3, equipment: '', injury_notes: '' })
  const [result, setResult] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(false)
  const [tab, setTab] = useState('generate')
  const [genError, setGenError] = useState(null)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const loadHistory = () => api.get('/api/ai/history').then(r => setHistory(r.data.history || [])).catch(() => {})
  useEffect(() => { loadHistory() }, [])

  const generate = async () => {
    if (!form.goal || loading) return
    setLoading(true)
    setGenError(null)
    try {
      const r = await api.post('/api/ai/training-plan', form)
      setResult(r.data.ai_response)
      setTab('result')
      loadHistory()
    } catch (err) {
      setGenError(err.response?.data?.message || t('common.error'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-display-md font-medium text-on-dark mb-4">{t('ai.title')}</h1>
      <p className="text-body-sm text-on-dark-mute mb-8">Tell us about your goals and we'll generate a personalised plan.</p>

      <div className="flex gap-2 mb-8">
        {['generate', ...(result ? ['result'] : []), 'history'].map(tabKey => (
          <button key={tabKey} type="button" onClick={() => setTab(tabKey)}
            className={`px-5 py-2 rounded-full text-body-sm font-semibold capitalize transition-colors ${tab === tabKey ? 'bg-primary text-on-primary' : 'bg-surface-elevated text-on-dark-mute hover:text-on-dark'}`}>
            {tabKey === 'generate' ? t('ai.generate') : tabKey === 'history' ? t('ai.history') : 'Your Plan'}
          </button>
        ))}
      </div>

      {tab === 'generate' && (
        <div className="bg-surface-elevated rounded-lg p-8">
          {genError && <div className="bg-red-900/30 border border-red-500/30 rounded-md p-3 mb-6"><p className="text-body-sm text-red-400">{genError}</p></div>}
          <div className="flex flex-col gap-6">
            <div>
              <label className="text-body-sm text-stone font-medium block mb-3">{t('ai.goal')}</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {goals.map(g => (
                  <button key={g} type="button" onClick={() => set('goal', g)}
                    className={`px-3 py-2 rounded-md text-body-sm border transition-colors ${form.goal === g ? 'bg-primary border-primary text-on-primary' : 'border-hairline-dark text-on-dark-mute hover:border-primary'}`}>
                    {g}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-body-sm text-stone font-medium block mb-3">{t('ai.level')}</label>
              <div className="flex gap-2">
                {levels.map(l => (
                  <button key={l} type="button" onClick={() => set('level', l)}
                    className={`flex-1 px-3 py-2 rounded-md text-body-sm border capitalize transition-colors ${form.level === l ? 'bg-primary border-primary text-on-primary' : 'border-hairline-dark text-on-dark-mute hover:border-primary'}`}>
                    {l}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-body-sm text-stone font-medium block mb-3">{t('ai.days')}: <span className="text-on-dark font-bold">{form.available_days}</span></label>
              <input type="range" min={1} max={7} value={form.available_days} onChange={e => set('available_days', parseInt(e.target.value, 10))}
                className="w-full accent-primary" />
            </div>
            <div>
              <label className="text-body-sm text-stone font-medium block mb-3">{t('ai.equipment')}</label>
              <div className="flex flex-wrap gap-2">
                {equipmentOptions.map(eq => {
                  const selected = (form.equipment || '').split(',').map(x => x.trim()).filter(Boolean).includes(eq)
                  return (
                    <button key={eq} type="button" onClick={() => {
                      const arr = (form.equipment || '').split(',').map(x => x.trim()).filter(Boolean)
                      const next = selected ? arr.filter(x => x !== eq) : [...arr, eq]
                      set('equipment', next.join(', '))
                    }}
                      className={`px-3 py-1.5 rounded-full text-body-sm border transition-colors ${selected ? 'bg-primary border-primary text-on-primary' : 'border-hairline-dark text-on-dark-mute hover:border-primary'}`}>
                      {eq}
                    </button>
                  )
                })}
              </div>
            </div>
            <div>
              <label className="text-body-sm text-stone font-medium block mb-1">{t('ai.injuries')}</label>
              <textarea className="w-full rounded-md border border-hairline-dark bg-surface-deep text-on-dark px-4 py-3 text-body-md focus:outline-none focus:ring-2 focus:ring-primary" rows={2}
                value={form.injury_notes} onChange={e => set('injury_notes', e.target.value)} placeholder="None" />
            </div>
            <Button variant="cobalt" onClick={generate} disabled={loading || !form.goal} className="w-full">
              {loading ? <span className="flex items-center justify-center gap-2"><Spinner className="w-4 h-4" />{t('common.loading')}</span> : t('ai.generate')}
            </Button>
          </div>
        </div>
      )}

      {tab === 'result' && result && (
        <div className="bg-surface-elevated rounded-lg p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-heading-md font-medium text-on-dark">Your AI Plan</h2>
            <Button variant="soft" size="sm" onClick={() => setTab('generate')}>Generate New</Button>
          </div>
          <pre className="text-body-sm text-on-dark-mute whitespace-pre-wrap font-sans leading-relaxed">{result}</pre>
        </div>
      )}

      {tab === 'history' && (
        <div className="flex flex-col gap-4">
          {history.length === 0 ? (
            <p className="text-body-sm text-on-dark-mute">No plans generated yet.</p>
          ) : history.map(h => (
            <div key={h.id} className="bg-surface-elevated rounded-lg p-6 cursor-pointer hover:border-primary/30 border border-transparent transition-colors"
              onClick={() => { setResult(h.ai_response); setTab('result') }}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-body-sm font-semibold text-on-dark">{h.goal} · {h.level}</span>
                <span className="text-caption text-on-dark-mute">{h.created_at?.slice(0, 10)}</span>
              </div>
              <p className="text-caption text-on-dark-mute line-clamp-2">{h.ai_response?.slice(0, 150)}...</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
