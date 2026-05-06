// gym-app/frontend/src/pages/public/Login.jsx
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../hooks/useAuth'
import Button from '../../components/ui/Button'

export default function Login() {
  const { t } = useTranslation()
  const { login } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handle = async (e) => {
    e.preventDefault()
    if (loading) return
    setLoading(true); setError('')
    try {
      await login(form.email, form.password)
    } catch (err) {
      setError(err.response?.data?.message || t('common.error'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-canvas-dark flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-md">
        <div className="bg-surface-elevated rounded-lg p-10">
          <h1 className="text-heading-lg font-medium text-on-dark mb-2">{t('auth.loginTitle')}</h1>
          <p className="text-body-sm text-on-dark-mute mb-8">{t('auth.noAccount')} <Link to="/register" className="text-primary-bright hover:underline">{t('nav.register')}</Link></p>
          {error && <div className="bg-red-900/30 border border-red-500/30 rounded-md p-3 mb-6"><p className="text-body-sm text-red-400">{error}</p></div>}
          <form onSubmit={handle} className="flex flex-col gap-5">
            <div>
              <label className="text-body-sm text-stone font-medium block mb-1">{t('auth.email')}</label>
              <input
                type="email" required value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                className="w-full rounded-md border border-hairline-light bg-canvas-light text-ink px-4 py-3.5 text-body-md focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="text-body-sm text-stone font-medium block mb-1">{t('auth.password')}</label>
              <input
                type="password" required value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                className="w-full rounded-md border border-hairline-light bg-canvas-light text-ink px-4 py-3.5 text-body-md focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="••••••••"
              />
            </div>
            <Button type="submit" variant="primary" className="w-full mt-2" disabled={loading}>
              {loading ? t('common.loading') : t('nav.login')}
            </Button>
          </form>
          <div className="mt-6 p-4 bg-surface-deep rounded-md">
            <p className="text-caption text-on-dark-mute font-semibold mb-2">Demo accounts:</p>
            <p className="text-caption text-on-dark-mute">Admin: admin@gympro.com / Admin@123</p>
            <p className="text-caption text-on-dark-mute">Trainer: trainer1@gympro.com / Trainer@123</p>
            <p className="text-caption text-on-dark-mute">Member: member1@gympro.com / Member@123</p>
          </div>
        </div>
      </div>
    </div>
  )
}
