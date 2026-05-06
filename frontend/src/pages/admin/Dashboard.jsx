// gym-app/frontend/src/pages/admin/Dashboard.jsx
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import api from '../../services/api'
import Spinner from '../../components/ui/Spinner'

export default function AdminDashboard() {
  const { t } = useTranslation()
  const [data, setData] = useState(null)
  const [error, setError] = useState(false)

  useEffect(() => { api.get('/api/admin/dashboard').then(r => setData(r.data)).catch(() => setError(true)) }, [])

  if (error) return <p className="text-body-sm text-red-400 pt-8">{t('common.error')}</p>
  if (!data) return <div className="flex justify-center pt-20"><Spinner /></div>

  const stats = [
    { label: t('admin.totalMembers'), value: data.totalMembers, icon: '👥' },
    { label: 'Trainers', value: data.totalTrainers, icon: '🏋️' },
    { label: t('admin.activeMs'), value: data.activeMs, icon: '✅' },
    { label: 'Expired', value: data.expiredMs, icon: '❌' },
    { label: t('admin.revenue'), value: `Rs. ${(data.monthlyRevenue || 0).toLocaleString()}`, icon: '💰' },
    { label: 'Pending Payments', value: data.pendingPayments, icon: '⏳' },
    { label: 'New This Month', value: data.newThisMonth, icon: '🆕' },
  ]

  return (
    <div>
      <h1 className="text-display-md font-medium text-on-dark mb-8">{t('dashboard')}</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        {stats.map(s => (
          <div key={s.label} className="bg-surface-elevated rounded-lg p-6">
            <span className="text-3xl mb-3 block">{s.icon}</span>
            <p className="text-display-md font-medium text-on-dark">{s.value}</p>
            <p className="text-body-sm text-on-dark-mute mt-1">{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
