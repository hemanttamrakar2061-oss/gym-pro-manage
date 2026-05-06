// gym-app/frontend/src/pages/member/Profile.jsx
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import api from '../../services/api'
import Button from '../../components/ui/Button'
import Spinner from '../../components/ui/Spinner'

const goals = ['Weight Loss', 'Muscle Gain', 'Strength', 'Endurance', 'Flexibility', 'General Fitness']
const levels = ['beginner', 'intermediate', 'advanced']

export default function MemberProfile() {
  const { t } = useTranslation()
  const [form, setForm] = useState(null)
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(false)
  const [saveError, setSaveError] = useState(null)

  useEffect(() => {
    api.get('/api/member/profile').then(r => setForm(r.data)).catch(() => {})
  }, [])

  if (!form) return <div className="flex justify-center pt-20"><Spinner /></div>

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const inputClass = 'w-full rounded-md border border-hairline-dark bg-surface-deep text-on-dark px-4 py-3.5 text-body-md focus:outline-none focus:ring-2 focus:ring-primary'

  const submit = async (e) => {
    e.preventDefault()
    if (loading) return
    setLoading(true)
    setSaveError(null)
    try {
      await api.put('/api/member/profile', form)
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (err) {
      setSaveError(err.response?.data?.message || 'Failed to save changes. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-display-md font-medium text-on-dark mb-8">{t('profile.title')}</h1>
      <form onSubmit={submit} className="flex flex-col gap-6">
        <div className="bg-surface-elevated rounded-lg p-8">
          <h2 className="text-heading-sm font-medium text-on-dark mb-6">Personal Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="sm:col-span-2"><label className="text-body-sm text-stone font-medium block mb-1">{t('profile.name')}</label>
              <input className={inputClass} value={form.full_name || ''} onChange={e => set('full_name', e.target.value)} /></div>
            <div><label className="text-body-sm text-stone font-medium block mb-1">{t('auth.email')}</label>
              <input className={inputClass} value={form.email || ''} disabled /></div>
            <div><label className="text-body-sm text-stone font-medium block mb-1">{t('profile.phone')}</label>
              <input className={inputClass} value={form.phone || ''} onChange={e => set('phone', e.target.value)} /></div>
            <div><label className="text-body-sm text-stone font-medium block mb-1">{t('profile.age')}</label>
              <input type="number" className={inputClass} value={form.age || ''} onChange={e => set('age', e.target.value)} /></div>
            <div><label className="text-body-sm text-stone font-medium block mb-1">{t('profile.gender')}</label>
              <select className={inputClass} value={form.gender || ''} onChange={e => set('gender', e.target.value)}>
                <option value="">Select</option>
                {['Male', 'Female', 'Other'].map(g => <option key={g} value={g}>{g}</option>)}
              </select></div>
            <div><label className="text-body-sm text-stone font-medium block mb-1">{t('profile.height')}</label>
              <input type="number" className={inputClass} value={form.height || ''} onChange={e => set('height', e.target.value)} placeholder="170" /></div>
            <div><label className="text-body-sm text-stone font-medium block mb-1">{t('profile.weight')}</label>
              <input type="number" className={inputClass} value={form.weight || ''} onChange={e => set('weight', e.target.value)} placeholder="70" /></div>
          </div>
        </div>
        <div className="bg-surface-elevated rounded-lg p-8">
          <h2 className="text-heading-sm font-medium text-on-dark mb-6">Fitness Profile</h2>
          <div className="flex flex-col gap-5">
            <div>
              <label className="text-body-sm text-stone font-medium block mb-3">{t('profile.goal')}</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {goals.map(g => (
                  <button key={g} type="button" onClick={() => set('fitness_goal', g)}
                    className={`px-3 py-2 rounded-md text-body-sm border transition-colors ${form.fitness_goal === g ? 'bg-primary border-primary text-on-primary' : 'border-hairline-dark text-on-dark-mute hover:border-primary'}`}>
                    {g}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-body-sm text-stone font-medium block mb-3">{t('profile.level')}</label>
              <div className="flex gap-2">
                {levels.map(l => (
                  <button key={l} type="button" onClick={() => set('experience_level', l)}
                    className={`flex-1 px-3 py-2 rounded-md text-body-sm border capitalize transition-colors ${form.experience_level === l ? 'bg-primary border-primary text-on-primary' : 'border-hairline-dark text-on-dark-mute hover:border-primary'}`}>
                    {l}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-body-sm text-stone font-medium block mb-1">{t('profile.injuries')}</label>
              <textarea className={inputClass} rows={3} value={form.injury_notes || ''} onChange={e => set('injury_notes', e.target.value)} placeholder="Any injuries or limitations..." />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Button type="submit" variant="primary" disabled={loading}>{loading ? t('common.loading') : t('profile.save')}</Button>
          {saved && <span className="text-body-sm text-green-400">&#10003; Saved!</span>}
          {saveError && <span className="text-body-sm text-red-400">{saveError}</span>}
        </div>
      </form>
    </div>
  )
}
