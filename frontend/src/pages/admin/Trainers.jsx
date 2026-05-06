// gym-app/frontend/src/pages/admin/Trainers.jsx
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import api from '../../services/api'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import Spinner from '../../components/ui/Spinner'

export default function AdminTrainers() {
  const { t } = useTranslation()
  const [trainers, setTrainers] = useState([])
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', specialization: '', experience_years: '', bio: '', certification: '', status: 'active' })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const emptyForm = { full_name: '', email: '', phone: '', specialization: '', experience_years: '', bio: '', certification: '', status: 'active' }
  const load = () => api.get('/api/admin/trainers').then(r => setTrainers(r.data.trainers || [])).catch(() => setError(t('common.error'))).finally(() => setLoading(false))
  useEffect(() => { load() }, [])

  const inputClass = 'w-full rounded-md border border-hairline-dark bg-surface-deep text-on-dark px-4 py-3 text-body-sm focus:outline-none focus:ring-1 focus:ring-primary'
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const submit = async () => {
    try {
      if (modal === 'add') await api.post('/api/admin/trainers', { ...form, experience_years: parseInt(form.experience_years, 10) || 0 })
      else await api.put(`/api/admin/trainers/${form.id}`, { ...form, experience_years: parseInt(form.experience_years, 10) || 0 })
      load(); setModal(null)
    } catch (err) {
      setError(err.response?.data?.message || t('common.error'))
    }
  }

  const del = async (id) => {
    if (!confirm('Delete this trainer?')) return
    try {
      await api.delete(`/api/admin/trainers/${id}`); load()
    } catch (err) {
      setError(err.response?.data?.message || t('common.error'))
    }
  }

  if (loading) return <div className="flex justify-center pt-20"><Spinner /></div>

  return (
    <div>
      {error && !modal && <div className="bg-red-900/30 border border-red-500/30 rounded-md p-3 mb-4"><p className="text-body-sm text-red-400">{error}</p></div>}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-display-md font-medium text-on-dark">{t('admin.trainers')}</h1>
        <Button variant="cobalt" onClick={() => { setForm(emptyForm); setError(null); setModal('add') }}>
          {t('admin.addTrainer')}
        </Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {trainers.map(tr => (
          <div key={tr.id} className="bg-surface-elevated rounded-lg p-6">
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary">{tr.full_name?.[0] ?? '?'}</div>
              <Badge variant={tr.status === 'active' ? 'active' : 'suspended'}>{tr.status}</Badge>
            </div>
            <p className="text-body-md font-semibold text-on-dark">{tr.full_name}</p>
            <p className="text-body-sm text-primary mt-1">{tr.specialization}</p>
            <p className="text-caption text-on-dark-mute mt-1">{tr.experience_years || 0} yrs · {tr.member_count || 0} members</p>
            {tr.certification && <p className="text-caption text-on-dark-mute mt-1">📜 {tr.certification}</p>}
            <div className="flex gap-2 mt-4">
              <Button variant="soft" size="sm" onClick={() => { setForm({ ...tr }); setError(null); setModal('edit') }}>Edit</Button>
              <Button variant="danger" size="sm" onClick={() => del(tr.id)}>Delete</Button>
            </div>
          </div>
        ))}
      </div>
      <Modal open={modal === 'add' || modal === 'edit'} onClose={() => setModal(null)} title={modal === 'add' ? t('admin.addTrainer') : 'Edit Trainer'}>
        <div className="flex flex-col gap-4">
          {error && <div className="bg-red-900/30 border border-red-500/30 rounded-md p-3"><p className="text-body-sm text-red-400">{error}</p></div>}
          {[['full_name', 'Full Name', 'text'], ['email', 'Email', 'email'], ['phone', 'Phone', 'text'], ['specialization', 'Specialization', 'text'], ['experience_years', 'Years Experience', 'number'], ['certification', 'Certification', 'text']].map(([k, label, type]) => (
            <div key={k}><label className="text-body-sm text-on-dark-mute font-medium block mb-1">{label}</label>
              <input type={type} className={inputClass} value={form[k] || ''} onChange={e => set(k, e.target.value)} /></div>
          ))}
          <div><label className="text-body-sm text-on-dark-mute font-medium block mb-1">Bio</label>
            <textarea className={inputClass} rows={3} value={form.bio || ''} onChange={e => set('bio', e.target.value)} /></div>
          {modal === 'edit' && (
            <div><label className="text-body-sm text-on-dark-mute font-medium block mb-1">Status</label>
              <select className={inputClass} value={form.status} onChange={e => set('status', e.target.value)}>
                {['active', 'suspended'].map(s => <option key={s} value={s}>{s}</option>)}
              </select></div>
          )}
          <Button variant="primary" onClick={submit}>{t('common.save')}</Button>
        </div>
      </Modal>
    </div>
  )
}
