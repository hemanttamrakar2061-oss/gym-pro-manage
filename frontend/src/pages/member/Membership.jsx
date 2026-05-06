// gym-app/frontend/src/pages/member/Membership.jsx
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import api from '../../services/api'
import Badge from '../../components/ui/Badge'
import Spinner from '../../components/ui/Spinner'

export default function Membership() {
  const { t } = useTranslation()
  const [data, setData] = useState(null)
  const [plans, setPlans] = useState([])

  useEffect(() => {
    api.get('/api/member/membership').then(r => setData(r.data)).catch(() => setData({}))
    api.get('/api/admin/membership-plans').then(r => setPlans(r.data.plans || [])).catch(() => {})
  }, [])

  if (!data) return <div className="flex justify-center pt-20"><Spinner /></div>
  const { membership } = data
  const badgeVariant = membership?.status === 'active' ? 'active' : membership?.status === 'expiring' ? 'expiring' : 'expired'

  return (
    <div className="max-w-3xl">
      <h1 className="text-display-md font-medium text-on-dark mb-8">{t('membership.title')}</h1>
      {membership ? (
        <div className="bg-surface-elevated rounded-lg p-8 mb-8">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-body-sm text-on-dark-mute mb-2">Current Plan</p>
              <h2 className="text-heading-lg font-medium text-on-dark">{membership.plan_name}</h2>
            </div>
            <Badge variant={badgeVariant}>{t(`membership.${membership.status}`)}</Badge>
          </div>
          <div className="grid grid-cols-3 gap-6 mt-6">
            <div><p className="text-caption text-on-dark-mute">Start Date</p><p className="text-body-md text-on-dark">{membership.start_date}</p></div>
            <div><p className="text-caption text-on-dark-mute">Expiry Date</p><p className="text-body-md text-on-dark">{membership.end_date}</p></div>
            <div><p className="text-caption text-on-dark-mute">Days Remaining</p><p className="text-body-md text-on-dark">{membership.daysLeft}</p></div>
          </div>
          <div className="mt-6 bg-surface-deep rounded-full h-2">
            <div className="bg-primary h-2 rounded-full" style={{ width: `${Math.min(100, Math.max(0, (1 - (membership.daysLeft ?? 0) / (membership.duration_days || 1)) * 100))}%` }} />
          </div>
        </div>
      ) : (
        <div className="bg-surface-elevated rounded-lg p-8 mb-8 text-center">
          <p className="text-4xl mb-4">🎫</p>
          <p className="text-body-lg text-on-dark-mute">{t('membership.noMembership')}</p>
        </div>
      )}
      <h2 className="text-heading-md font-medium text-on-dark mb-6">Available Plans</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {plans.map((plan, i) => {
          const featured = i === 1
          const featureList = (() => { try { return JSON.parse(plan.features) } catch { return [] } })()
          return (
            <div key={plan.id} className={`rounded-lg p-6 ${featured ? 'bg-primary' : 'bg-surface-elevated'}`}>
              <h3 className={`text-heading-sm font-medium mb-2 ${featured ? 'text-on-primary' : 'text-on-dark'}`}>{plan.name}</h3>
              <p className={`text-display-md font-medium mb-4 ${featured ? 'text-on-primary' : 'text-on-dark'}`}>Rs. {(plan.price ?? 0).toLocaleString()}</p>
              <ul className="flex flex-col gap-2">
                {featureList.slice(0, 4).map((f, fi) => (
                  <li key={fi} className={`text-caption flex items-start gap-1.5 ${featured ? 'text-on-primary/80' : 'text-on-dark-mute'}`}><span>✓</span>{f}</li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>
    </div>
  )
}
