// gym-app/frontend/src/pages/admin/Memberships.jsx
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import api from '../../services/api'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import Spinner from '../../components/ui/Spinner'

export default function AdminMemberships() {
  const { t } = useTranslation()
  const [plans, setPlans] = useState([])
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({ name: '', price: '', duration_days: '', features: '', status: 'active' })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = () => api.get('/api/admin/membership-plans').then(r => setPlans(r.data.plans || [])).catch(() => setError(t('common.error'))).finally(() => setLoading(false))
  useEffect(() => { load() }, [])

  const inputClass = 'w-full rounded-md border border-hairline-dark bg-surface-deep text-on-dark px-4 py-3 text-body-sm focus:outline-none focus:ring-1 focus:ring-primary'
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const submit = async () => {
    setError(null)
    try {
      const features = form.features.split('\n').map(f => f.trim()).filter(Boolean)
      if (modal === 'add') await api.post('/api/admin/membership-plans', { ...form, features, price: parseFloat(form.price), duration_days: parseInt(form.duration_days, 10) })
      else await api.put(`/api/admin/membership-plans/${form.id}`, { ...form, features, price: parseFloat(form.price), duration_days: parseInt(form.duration_days, 10) })
      load(); setModal(null)
    } catch (err) {
      setError(err.response?.data?.message || t('common.error'))
    }
  }

  if (loading) return <div className="flex justify-center pt-20"><Spinner /></div>

  return (
    <div>
      {error && !modal && <div className="bg-red-900/30 border border-red-500/30 rounded-md p-3 mb-4"><p className="text-body-sm text-red-400">{error}</p></div>}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-display-md font-medium text-on-dark">{t('admin.memberships')}</h1>
        <Button variant="cobalt" onClick={() => { setForm({ name: '', price: '', duration_days: '', features: '', status: 'active' }); setModal('add') }}>{t('admin.addPlan')}</Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan, i) => {
          const featured = i === 1
          const featureList = (() => { try { return JSON.parse(plan.features) } catch { return [] } })()
          return (
            <div key={plan.id} className={`rounded-lg p-6 ${featured ? 'bg-primary' : 'bg-surface-elevated'}`}>
              <p className={`text-heading-sm font-medium mb-1 ${featured ? 'text-on-primary' : 'text-on-dark'}`}>{plan.name}</p>
              <p className={`text-display-md font-medium mb-1 ${featured ? 'text-on-primary' : 'text-on-dark'}`}>Rs. {(plan.price ?? 0).toLocaleString()}</p>
              <p className={`text-caption mb-4 ${featured ? 'text-on-primary/70' : 'text-on-dark-mute'}`}>{plan.duration_days} days · {plan.status}</p>
              <ul className="flex flex-col gap-1 mb-4">
                {featureList.map((f, fi) => <li key={fi} className={`text-caption ${featured ? 'text-on-primary/80' : 'text-on-dark-mute'}`}>✓ {f}</li>)}
              </ul>
              <div className="flex gap-2">
                <Button variant="soft" size="sm" onClick={() => { setForm({ ...plan, features: featureList.join('\n') }); setModal('edit') }}>Edit</Button>
                <Button variant="danger" size="sm" onClick={() => api.delete(`/api/admin/membership-plans/${plan.id}`).then(load).catch(() => setError(t('common.error')))}>Deactivate</Button>
              </div>
            </div>
          )
        })}
      </div>
      <Modal open={modal === 'add' || modal === 'edit'} onClose={() => { setModal(null); setError(null) }} title={modal === 'add' ? t('admin.addPlan') : 'Edit Plan'}>
        <div className="flex flex-col gap-4">
          {error && <div className="bg-red-900/30 border border-red-500/30 rounded-md p-3"><p className="text-body-sm text-red-400">{error}</p></div>}
          {[['name', 'Plan Name', 'text'], ['price', 'Price (Rs.)', 'number'], ['duration_days', 'Duration (days)', 'number']].map(([k, label, type]) => (
            <div key={k}><label className="text-body-sm text-on-dark-mute font-medium block mb-1">{label}</label>
              <input type={type} className={inputClass} value={form[k] || ''} onChange={e => set(k, e.target.value)} /></div>
          ))}
          <div><label className="text-body-sm text-on-dark-mute font-medium block mb-1">Features (one per line)</label>
            <textarea className={inputClass} rows={5} value={form.features || ''} onChange={e => set('features', e.target.value)} placeholder="Gym access&#10;Trainer chat&#10;AI assistant" /></div>
          <Button variant="primary" onClick={submit}>{t('common.save')}</Button>
        </div>
      </Modal>
    </div>
  )
}
