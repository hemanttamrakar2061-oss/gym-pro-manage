import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '../../store/authStore'
import Button from '../ui/Button'
import LanguageSwitcher from '../shared/LanguageSwitcher'

export default function NavBar() {
  const { t } = useTranslation()
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const links = [
    { to: '/', label: t('nav.home') },
    { to: '/about', label: t('nav.about') },
    { to: '/trainers', label: t('nav.trainers') },
    { to: '/pricing', label: t('nav.pricing') },
    { to: '/contact', label: t('nav.contact') },
  ]

  const dashLink = user
    ? { to: `/${user.role}/dashboard`, label: t('dashboard') }
    : null

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 h-16 bg-white border-b border-hairline flex items-center px-6">
      <Link to="/" className="text-heading-sm font-semibold text-primary mr-10 shrink-0">
        GymPro Nepal
      </Link>
      <div className="hidden lg:flex items-center gap-8 flex-1">
        {links.map(l => (
          <NavLink key={l.to} to={l.to} end className={({ isActive }) =>
            `text-body-md transition-colors ${isActive ? 'text-ink font-semibold' : 'text-muted hover:text-ink'}`
          }>{l.label}</NavLink>
        ))}
      </div>
      <div className="hidden lg:flex items-center gap-3 ml-auto">
        <LanguageSwitcher />
        {dashLink
          ? <Button variant="primary" size="sm" onClick={() => navigate(dashLink.to)}>{dashLink.label}</Button>
          : <>
              <Link to="/login" className="text-body-md text-muted hover:text-ink transition-colors">{t('nav.login')}</Link>
              <Button variant="primary" size="sm" onClick={() => navigate('/register')}>{t('nav.register')}</Button>
            </>
        }
      </div>
      <button className="lg:hidden ml-auto text-muted hover:text-ink" onClick={() => setOpen(o => !o)}>
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={open ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'} />
        </svg>
      </button>
      {open && (
        <div className="lg:hidden absolute top-16 left-0 right-0 bg-white border-b border-hairline p-6 flex flex-col gap-4 shadow-panel">
          {links.map(l => <Link key={l.to} to={l.to} className="text-body-md text-muted hover:text-ink" onClick={() => setOpen(false)}>{l.label}</Link>)}
          <Link to="/login" className="text-body-md text-ink font-semibold" onClick={() => setOpen(false)}>{t('nav.login')}</Link>
        </div>
      )}
    </nav>
  )
}
