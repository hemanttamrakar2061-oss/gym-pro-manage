import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import api from '../../services/api'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'

const features = [
  { icon: '💪', title: 'Smart Workout Tracking', desc: 'Log every set, rep, and weight. Track your daily progress with ease.' },
  { icon: '🤖', title: 'AI Fitness Coach', desc: 'Get personalised workout plans powered by AI, tailored to your goals and experience.' },
  { icon: '💬', title: 'Direct Trainer Chat', desc: 'Message your assigned trainer directly. Real-time communication, no delay.' },
  { icon: '📊', title: 'Progress Analytics', desc: 'Visual charts for weight, attendance, and workout completion history.' },
  { icon: '🎫', title: 'Membership Management', desc: 'Track your plan, expiry, and payment history from one dashboard.' },
  { icon: '🌐', title: 'English & Nepali', desc: 'Switch between English and Nepali instantly. The whole app speaks your language.' },
]

export default function Home() {
  const { t } = useTranslation()
  const [plans, setPlans] = useState([])
  const [trainers, setTrainers] = useState([])

  useEffect(() => {
    api.get('/api/public/plans').then(r => setPlans(r.data.plans || [])).catch(() => {})
    api.get('/api/public/trainers').then(r => setTrainers((r.data.trainers || []).slice(0, 3))).catch(() => {})
  }, [])

  return (
    <div>
      {/* Hero — white canvas with Rausch accent */}
      <section className="bg-white min-h-[88vh] flex items-center px-6 py-24">
        <div className="max-w-6xl mx-auto w-full">
          <Badge variant="featured" className="mb-6">Nepal's Gym Platform</Badge>
          <h1 className="text-[clamp(48px,8vw,120px)] font-semibold text-ink leading-[1.0] tracking-[-0.02em] mb-8 max-w-4xl">
            Train Smarter.<br />Track Better.
          </h1>
          <p className="text-body-lg text-muted mb-10 max-w-xl">
            GymPro Nepal gives members, trainers, and gym admins everything they need — in one bilingual platform.
          </p>
          <div className="flex flex-wrap gap-4">
            <Button variant="primary" size="lg" onClick={() => window.location.href = '/register'}>
              {t('nav.register')}
            </Button>
            <Button variant="dark" size="lg" onClick={() => window.location.href = '/pricing'}>
              {t('pricing.title')}
            </Button>
          </div>
          <div className="mt-16 grid grid-cols-3 gap-8 max-w-lg">
            {[['250+', 'Members'], ['8', 'Trainers'], ['3', 'Plans']].map(([n, l]) => (
              <div key={l}>
                <p className="text-display-lg font-semibold text-ink">{n}</p>
                <p className="text-body-sm text-muted">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features — soft surface */}
      <section className="bg-surface-soft px-6 py-24">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-display-md font-semibold text-ink mb-4">Everything you need</h2>
          <p className="text-body-lg text-muted mb-16 max-w-lg">Built for Nepali gyms. Works for members, trainers, and admins.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(f => (
              <div key={f.title} className="bg-white border border-hairline rounded-md p-8 hover:shadow-card-hover transition-shadow">
                <span className="text-4xl mb-4 block">{f.icon}</span>
                <h3 className="text-heading-sm font-semibold text-ink mb-2">{f.title}</h3>
                <p className="text-body-sm text-muted">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing — white */}
      <section className="bg-white px-6 py-24">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-display-md font-semibold text-ink mb-4">{t('pricing.title')}</h2>
          <p className="text-body-lg text-muted mb-16">No hidden fees. Cancel anytime.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.map((plan, i) => {
              const featured = i === 1
              const featureList = (() => { try { return JSON.parse(plan.features) } catch { return [] } })()
              return (
                <div key={plan.id} className={`rounded-md p-8 ${featured ? 'bg-primary text-on-primary' : 'bg-white border border-hairline'}`}>
                  {featured && <Badge variant="neutral" className="mb-4">{t('pricing.mostPopular')}</Badge>}
                  <h3 className={`text-heading-lg font-semibold mb-2 ${featured ? 'text-on-primary' : 'text-ink'}`}>{plan.name}</h3>
                  <p className={`text-display-md font-semibold mb-1 ${featured ? 'text-on-primary' : 'text-ink'}`}>Rs. {plan.price.toLocaleString()}</p>
                  <p className={`text-body-sm mb-8 ${featured ? 'text-on-primary/70' : 'text-muted'}`}>{plan.duration_days} days</p>
                  <ul className="flex flex-col gap-3 mb-8">
                    {featureList.map(f => (
                      <li key={f} className={`text-body-sm flex items-start gap-2 ${featured ? 'text-on-primary' : 'text-muted'}`}>
                        <span className="mt-0.5">✓</span>{f}
                      </li>
                    ))}
                  </ul>
                  <Button variant={featured ? 'dark' : 'primary'} className="w-full" onClick={() => window.location.href = '/register'}>
                    {t('pricing.getStarted')}
                  </Button>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Trainers — soft surface */}
      {trainers.length > 0 && (
        <section className="bg-surface-soft px-6 py-24">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-display-md font-semibold text-ink mb-16">Meet our trainers</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {trainers.map(tr => (
                <div key={tr.id} className="bg-white border border-hairline rounded-md p-8 text-center hover:shadow-card-hover transition-shadow">
                  <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center text-3xl mx-auto mb-4">🏋️</div>
                  <h3 className="text-heading-sm font-semibold text-ink">{tr.full_name}</h3>
                  <p className="text-body-sm text-primary mt-1 font-semibold">{tr.specialization}</p>
                  <p className="text-body-sm text-muted mt-1">{tr.experience_years} years experience</p>
                  {tr.bio && <p className="text-body-sm text-muted mt-3 line-clamp-2">{tr.bio}</p>}
                </div>
              ))}
            </div>
            <div className="text-center mt-12">
              <Button variant="dark" onClick={() => window.location.href = '/trainers'}>View All Trainers</Button>
            </div>
          </div>
        </section>
      )}

      {/* CTA — Rausch */}
      <section className="bg-primary px-6 py-24 text-center">
        <h2 className="text-display-md font-semibold text-on-primary mb-6">Ready to start your fitness journey?</h2>
        <p className="text-body-lg text-on-primary/80 mb-10">Join hundreds of members training smarter with GymPro Nepal.</p>
        <Button variant="dark" size="lg" onClick={() => window.location.href = '/register'}>Create Free Account</Button>
      </section>
    </div>
  )
}
