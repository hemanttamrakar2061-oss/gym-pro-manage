// gym-app/frontend/src/pages/admin/Members.jsx
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import api from '../../services/api'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import Spinner from '../../components/ui/Spinner'

export default function AdminMembers() {
  const { t } = useTranslation()
  const [members, setMembers] = useState([])
  const [trainers, setTrainers] = useState([])
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', status: 'active' })
  const [assignForm, setAssignForm] = useState({ member_id: '', trainer_id: '' })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = () => {
    setLoading(true)
    Promise.all([api.get('/api/admin/members'), api.get('/api/admin/trainers')])
      .then(([m, tr]) => { setMembers(m.data.members || []); setTrainers(tr.data.trainers || []) })
      .catch(() => setError(t('common.error')))
      .finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const inputClass = 'w-full rounded-md border border-hairline-dark bg-surface-deep text-on-dark px-4 py-3 text-body-sm focus:outline-none focus:ring-1 focus:ring-primary'
  const filtered = members.filter(m =>
    (m.full_name ?? '').toLowerCase().includes(search.toLowerCase()) ||
    (m.email ?? '').toLowerCase().includes(search.toLowerCase())
  )

  const submit = async () => {
    try {
      if (modal === 'add') await api.post('/api/admin/members', form)
      else if (modal === 'edit') await api.put(`/api/admin/members/${form.id}`, form)
      load(); setModal(null)
    } catch (err) {
      setError(err.response?.data?.message || t('common.error'))
    }
  }

  const del = async (id) => {
    if (!confirm('Delete this member?')) return
    try {
      await api.delete(`/api/admin/members/${id}`); load()
    } catch (err) {
      setError(err.response?.data?.message || t('common.error'))
    }
  }

  const assignTrainer = async () => {
    try {
      await api.put('/api/admin/assign-trainer', assignForm)
      load(); setModal(null)
    } catch (err) {
      setError(err.response?.data?.message || t('common.error'))
    }
  }

  if (loading) return <div className="flex justify-center pt-20"><Spinner /></div>

  return (
    <div>
      {error && <div className="bg-red-900/30 border border-red-500/30 rounded-md p-3 mb-4"><p className="text-body-sm text-red-400">{error}</p></div>}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-display-md font-medium text-on-dark">{t('admin.members')}</h1>
        <Button variant="cobalt" onClick={() => { setForm({ full_name: '', email: '', phone: '', status: 'active' }); setError(null); setModal('add') }}>
          {t('admin.addMember')}
        </Button>
      </div>
      <input value={search} onChange={e => setSearch(e.target.value)} placeholder={t('common.search') + '...'}
        className="w-full max-w-sm rounded-md border border-hairline-dark bg-surface-elevated text-on-dark px-4 py-3 text-body-sm mb-6 focus:outline-none focus:ring-2 focus:ring-primary" />
      <div className="bg-surface-elevated rounded-lg overflow-x-auto">
        <table className="w-full min-w-max">
          <thead className="border-b border-hairline-dark">
            <tr>
              {['Name', 'Email', 'Trainer', 'Membership', 'Status', 'Joined', ''].map((h, i) => (
                <th key={i} className="text-left px-6 py-4 text-caption text-on-dark-mute font-semibold uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(m => (
              <tr key={m.id} className="border-b border-hairline-dark last:border-0 hover:bg-surface-deep transition-colors">
                <td className="px-6 py-4 text-body-sm font-semibold text-on-dark">{m.full_name}</td>
                <td className="px-6 py-4 text-body-sm text-on-dark-mute">{m.email}</td>
                <td className="px-6 py-4 text-body-sm text-on-dark-mute">
                  {m.trainer_name || (
                    <button type="button" className="text-primary text-caption hover:underline" onClick={() => { setAssignForm({ member_id: m.id, trainer_id: '' }); setModal('assign') }}>Assign</button>
                  )}
                </td>
                <td className="px-6 py-4"><Badge variant={m.membership_status === 'active' ? 'active' : 'expired'}>{m.membership_status || 'none'}</Badge></td>
                <td className="px-6 py-4"><Badge variant={m.status === 'active' ? 'active' : 'suspended'}>{m.status}</Badge></td>
                <td className="px-6 py-4 text-body-sm text-on-dark-mute">{m.created_at?.slice(0, 10)}</td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    <button type="button" className="text-primary text-body-sm hover:underline" onClick={() => { setForm({ ...m }); setModal('edit') }}>Edit</button>
                    <button type="button" className="text-red-400 text-body-sm hover:underline" onClick={() => del(m.id)}>Del</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <p className="text-body-sm text-on-dark-mute text-center p-8">{t('common.noData')}</p>}
      </div>

      <Modal open={modal === 'add' || modal === 'edit'} onClose={() => setModal(null)} title={modal === 'add' ? t('admin.addMember') : 'Edit Member'}>
        <div className="flex flex-col gap-4">
          <div><label className="text-body-sm text-on-dark-mute font-medium block mb-1">Full Name</label><input className={inputClass} value={form.full_name || ''} onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))} /></div>
          <div><label className="text-body-sm text-on-dark-mute font-medium block mb-1">Email</label><input type="email" className={inputClass} value={form.email || ''} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} /></div>
          <div><label className="text-body-sm text-on-dark-mute font-medium block mb-1">Phone</label><input className={inputClass} value={form.phone || ''} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} /></div>
          {modal === 'edit' && (
            <div><label className="text-body-sm text-on-dark-mute font-medium block mb-1">Status</label>
              <select className={inputClass} value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                {['active', 'suspended'].map(s => <option key={s} value={s}>{s}</option>)}
              </select></div>
          )}
          <Button variant="primary" onClick={submit}>{t('common.save')}</Button>
        </div>
      </Modal>

      <Modal open={modal === 'assign'} onClose={() => setModal(null)} title={t('admin.assignTrainer')}>
        <div className="flex flex-col gap-4">
          <div><label className="text-body-sm text-on-dark-mute font-medium block mb-1">Trainer</label>
            <select className={inputClass} value={assignForm.trainer_id} onChange={e => setAssignForm(f => ({ ...f, trainer_id: e.target.value }))}>
              <option value="">Select trainer</option>
              {trainers.map(tr => <option key={tr.id} value={tr.id}>{tr.full_name} ({tr.specialization || 'General'})</option>)}
            </select></div>
          <Button variant="primary" onClick={assignTrainer} disabled={!assignForm.trainer_id}>Assign</Button>
        </div>
      </Modal>
    </div>
  )
}
