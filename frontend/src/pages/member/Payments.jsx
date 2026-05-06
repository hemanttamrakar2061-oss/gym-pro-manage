// gym-app/frontend/src/pages/member/Payments.jsx
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import api from '../../services/api'
import Badge from '../../components/ui/Badge'
import Spinner from '../../components/ui/Spinner'

export default function Payments() {
  const { t } = useTranslation()
  const [data, setData] = useState(null)

  useEffect(() => {
    api.get('/api/member/payments').then(r => setData(r.data)).catch(() => setData({ payments: [] }))
  }, [])

  if (!data) return <div className="flex justify-center pt-20"><Spinner /></div>

  return (
    <div>
      <h1 className="text-display-md font-medium text-on-dark mb-8">{t('payments.title')}</h1>
      {data.payments.length === 0 ? (
        <p className="text-body-sm text-on-dark-mute">No payment history.</p>
      ) : (
        <div className="bg-surface-elevated rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="border-b border-hairline-dark">
              <tr>
                {['Plan', t('payments.amount'), t('payments.method'), t('payments.date'), t('payments.status')].map(h => (
                  <th key={h} className="text-left px-6 py-4 text-caption text-on-dark-mute font-semibold uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.payments.map(p => (
                <tr key={p.id} className="border-b border-hairline-dark last:border-0">
                  <td className="px-6 py-4 text-body-sm text-on-dark">{p.plan_name}</td>
                  <td className="px-6 py-4 text-body-sm text-on-dark">Rs. {(p.amount ?? 0).toLocaleString()}</td>
                  <td className="px-6 py-4 text-body-sm text-on-dark-mute capitalize">{p.payment_method || '—'}</td>
                  <td className="px-6 py-4 text-body-sm text-on-dark-mute">{p.paid_at?.slice(0, 10) || '—'}</td>
                  <td className="px-6 py-4"><Badge variant={p.payment_status === 'paid' ? 'active' : 'pending'}>{p.payment_status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
