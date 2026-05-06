// gym-app/frontend/src/pages/admin/Payments.jsx
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import api from '../../services/api'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import Spinner from '../../components/ui/Spinner'

export default function AdminPayments() {
  const { t } = useTranslation()
  const [payments, setPayments] = useState([])
  const [members, setMembers] = useState([])
  const [plans, setPlans] = useState([])
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({ member_id: '', plan_id: '', amount: '', payment_method: 'cash' })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = () => {
    Promise.all([api.get('/api/admin/payments'), api.get('/api/admin/members'), api.get('/api/admin/membership-plans')])
      .then(([p, m, pl]) => { setPayments(p.data.payments || []); setMembers(m.data.members || []); setPlans(pl.data.plans || []) })
      .catch(() => setError(t('common.error')))
      .finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const inputClass = 'w-full rounded-md border border-hairline-dark bg-surface-deep text-on-dark px-4 py-3 text-body-sm focus:outline-none focus:ring-1 focus:ring-primary'
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const submit = async () => {
    setError(null)
    try {
      await api.post('/api/admin/payments', {
        ...form,
        member_id: parseInt(form.member_id, 10),
        plan_id: parseInt(form.plan_id, 10),
        amount: parseFloat(form.amount),
      })
      load(); setModal(false)
    } catch (err) {
      setError(err.response?.data?.message || t('common.error'))
    }
  }

  if (loading) return <div className="flex justify-center pt-20"><Spinner /></div>

  return (
    <div>
      {error && !modal && <div className="bg-red-900/30 border border-red-500/30 rounded-md p-3 mb-4"><p className="text-body-sm text-red-400">{error}</p></div>}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-display-md font-medium text-on-dark">{t('admin.payments')}</h1>
        <Button variant="cobalt" onClick={() => { setForm({ member_id: '', plan_id: '', amount: '', payment_method: 'cash' }); setModal(true) }}>Record Payment</Button>
      </div>
      <div className="bg-surface-elevated rounded-lg overflow-x-auto">
        <table className="w-full min-w-max">
          <thead className="border-b border-hairline-dark">
            <tr>
              {['Member', 'Plan', 'Amount', 'Method', 'Status', 'Date'].map(h => (
                <th key={h} className="text-left px-6 py-4 text-caption text-on-dark-mute font-semibold uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {payments.map(p => (
              <tr key={p.id} className="border-b border-hairline-dark last:border-0 hover:bg-surface-deep transition-colors">
                <td className="px-6 py-4 text-body-sm font-semibold text-on-dark">{p.full_name}</td>
                <td className="px-6 py-4 text-body-sm text-on-dark-mute">{p.plan_name}</td>
                <td className="px-6 py-4 text-body-sm text-on-dark">Rs. {(p.amount ?? 0).toLocaleString()}</td>
                <td className="px-6 py-4 text-body-sm text-on-dark-mute capitalize">{p.payment_method || '—'}</td>
                <td className="px-6 py-4"><Badge variant={p.payment_status === 'paid' ? 'active' : 'pending'}>{p.payment_status}</Badge></td>
                <td className="px-6 py-4 text-body-sm text-on-dark-mute">{p.paid_at?.slice(0, 10) || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {payments.length === 0 && <p className="text-body-sm text-on-dark-mute text-center p-8">{t('common.noData')}</p>}
      </div>
      <Modal open={modal} onClose={() => { setModal(false); setError(null) }} title="Record Payment">
        <div className="flex flex-col gap-4">
          {error && <div className="bg-red-900/30 border border-red-500/30 rounded-md p-3"><p className="text-body-sm text-red-400">{error}</p></div>}
          <div><label className="text-body-sm text-on-dark-mute font-medium block mb-1">Member</label>
            <select className={inputClass} value={form.member_id} onChange={e => set('member_id', e.target.value)}>
              <option value="">Select member</option>
              {members.map(m => <option key={m.id} value={m.id}>{m.full_name}</option>)}
            </select></div>
          <div><label className="text-body-sm text-on-dark-mute font-medium block mb-1">Plan</label>
            <select className={inputClass} value={form.plan_id} onChange={e => {
              set('plan_id', e.target.value)
              const p = plans.find(pl => pl.id === parseInt(e.target.value, 10))
              if (p) set('amount', p.price)
            }}>
              <option value="">Select plan</option>
              {plans.map(p => <option key={p.id} value={p.id}>{p.name} — Rs. {(p.price ?? 0).toLocaleString()}</option>)}
            </select></div>
          <div><label className="text-body-sm text-on-dark-mute font-medium block mb-1">Amount</label>
            <input type="number" className={inputClass} value={form.amount} onChange={e => set('amount', e.target.value)} /></div>
          <div><label className="text-body-sm text-on-dark-mute font-medium block mb-1">Method</label>
            <select className={inputClass} value={form.payment_method} onChange={e => set('payment_method', e.target.value)}>
              {['cash', 'card', 'online'].map(m => <option key={m} value={m} className="capitalize">{m}</option>)}
            </select></div>
          <Button variant="primary" onClick={submit} disabled={!form.member_id || !form.plan_id || !form.amount}>{t('common.confirm')}</Button>
        </div>
      </Modal>
    </div>
  )
}
