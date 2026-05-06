// gym-app/frontend/src/pages/public/Register.jsx
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../hooks/useAuth'
import Button from '../../components/ui/Button'

const goals = ['Weight Loss', 'Muscle Gain', 'Strength', 'Endurance', 'Flexibility', 'General Fitness']
const levels = ['beginner', 'intermediate', 'advanced']

export default function Register() {
  const { t } = useTranslation()
  const { register } = useAuth()
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({ full_name: '', email: '', password: '', phone: '', fitness_goal: '', experience_level: 'beginner' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const inputClass = 'w-full rounded-md border border-hairline-light bg-canvas-light text-ink px-4 py-3.5 text-body-md focus:outline-none focus:ring-2 focus:ring-primary'
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const submit = async () => {
    if (loading) return
    setLoading(true); setError('')
    try {
      await register(form)
    } catch (err) {
      setError(err.response?.data?.message || t('common.error'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-canvas-dark flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-md">
        <div className="bg-surface-elevated rounded-lg p-10">
          <div className="flex gap-2 mb-8">
            {[1, 2].map(s => (
              <div key={s} className={`h-1 flex-1 rounded-full ${step >= s ? 'bg-primary' : 'bg-surface-deep'}`} />
            ))}
          </div>
          <h1 className="text-heading-lg font-medium text-on-dark mb-2">{t('auth.registerTitle')}</h1>
          <p className="text-body-sm text-on-dark-mute mb-8">{t('auth.alreadyHaveAccount')} <Link to="/login" className="text-primary-bright hover:underline">{t('nav.login')}</Link></p>
          {error && <div className="bg-red-900/30 border border-red-500/30 rounded-md p-3 mb-6"><p className="text-body-sm text-red-400">{error}</p></div>}

          {step === 1 && (
            <div className="flex flex-col gap-5">
              <div><label className="text-body-sm text-stone font-medium block mb-1">{t('profile.name')}</label>
                <input className={inputClass} value={form.full_name} onChange={e => set('full_name', e.target.value)} placeholder="Your full name" /></div>
              <div><label className="text-body-sm text-stone font-medium block mb-1">{t('auth.email')}</label>
                <input type="email" className={inputClass} value={form.email} onChange={e => set('email', e.target.value)} placeholder="you@example.com" /></div>
              <div><label className="text-body-sm text-stone font-medium block mb-1">{t('auth.password')}</label>
                <input type="password" className={inputClass} value={form.password} onChange={e => set('password', e.target.value)} placeholder="Min 8 characters" /></div>
              <div><label className="text-body-sm text-stone font-medium block mb-1">{t('profile.phone')}</label>
                <input className={inputClass} value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="98XXXXXXXX" /></div>
              <Button variant="primary" className="w-full mt-2"
                onClick={() => {
                  if (!form.full_name || !form.email || form.password.length < 8) {
                    setError(t('auth.validationError'))
                    return
                  }
                  setError('')
                  setStep(2)
                }}>
                Continue
              </Button>
            </div>
          )}

          {step === 2 && (
            <div className="flex flex-col gap-5">
              <div>
                <label className="text-body-sm text-stone font-medium block mb-3">{t('ai.goal')}</label>
                <div className="grid grid-cols-2 gap-2">
                  {goals.map(g => (
                    <button type="button" key={g} onClick={() => set('fitness_goal', g)}
                      className={`px-3 py-2 rounded-md text-body-sm border transition-colors ${form.fitness_goal === g ? 'bg-primary border-primary text-on-primary' : 'border-hairline-dark text-on-dark-mute hover:border-primary'}`}>
                      {g}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-body-sm text-stone font-medium block mb-3">{t('ai.level')}</label>
                <div className="flex gap-2">
                  {levels.map(l => (
                    <button type="button" key={l} onClick={() => set('experience_level', l)}
                      className={`flex-1 px-3 py-2 rounded-md text-body-sm border capitalize transition-colors ${form.experience_level === l ? 'bg-primary border-primary text-on-primary' : 'border-hairline-dark text-on-dark-mute hover:border-primary'}`}>
                      {l}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 mt-2">
                <Button variant="soft" className="flex-1" onClick={() => setStep(1)}>Back</Button>
                <Button variant="primary" className="flex-1" onClick={submit} disabled={loading || !form.fitness_goal}>
                  {loading ? t('common.loading') : 'Create Account'}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
