// gym-app/frontend/src/pages/public/Pricing.jsx
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import Spinner from '../../components/ui/Spinner'

export default function Pricing() {
  const { t } = useTranslation()
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/admin/membership-plans').then(r => setPlans(r.data.plans || [])).catch(() => {}).finally(() => setLoading(false))
  }, [])

  return (
    <div>
      <section className="bg-canvas-dark px-6 py-24">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-display-lg font-medium text-on-dark mb-4">{t('pricing.title')}</h1>
          <p className="text-body-lg text-on-dark-mute mb-16">Simple, transparent pricing. No hidden fees.</p>
          {loading ? <div className="flex justify-center"><Spinner /></div> : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {plans.map((plan, i) => {
                const featured = i === 1
                const featureList = (() => { try { return JSON.parse(plan.features) } catch { return [] } })()
                return (
                  <div key={plan.id} className={`rounded-lg p-8 ${featured ? 'bg-primary' : 'bg-surface-elevated'}`}>
                    {featured && <Badge variant="neutral" className="mb-4">{t('pricing.mostPopular')}</Badge>}
                    <h2 className={`text-heading-lg font-medium mb-2 ${featured ? 'text-on-primary' : 'text-on-dark'}`}>{plan.name}</h2>
                    <p className={`text-display-md font-medium mb-1 ${featured ? 'text-on-primary' : 'text-on-dark'}`}>Rs. {(plan.price ?? 0).toLocaleString()}</p>
                    <p className={`text-body-sm mb-8 ${featured ? 'text-on-primary/70' : 'text-on-dark-mute'}`}>{plan.duration_days} days</p>
                    <ul className="flex flex-col gap-3 mb-8">
                      {featureList.map((f, fi) => (
                        <li key={fi} className={`text-body-sm flex items-start gap-2 ${featured ? 'text-on-primary' : 'text-on-dark-mute'}`}>
                          <span className="shrink-0 mt-0.5">✓</span>{f}
                        </li>
                      ))}
                    </ul>
                    <Link to="/register" className="block">
                      <Button variant={featured ? 'dark' : 'primary'} className="w-full">{t('pricing.getStarted')}</Button>
                    </Link>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
