import { NavLink, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '../../store/authStore'

const memberLinks = [
  { to: '/member/dashboard',  icon: '⊞',  key: 'dashboard' },
  { to: '/member/workouts',   icon: '💪',  key: 'workout.title' },
  { to: '/member/diet',       icon: '🥗',  key: 'diet.title' },
  { to: '/member/ai-coach',   icon: '🤖',  key: 'ai.title' },
  { to: '/member/chat',       icon: '💬',  key: 'chat.title' },
  { to: '/member/membership', icon: '🎫',  key: 'membership.title' },
  { to: '/member/payments',   icon: '💳',  key: 'payments.title' },
  { to: '/member/progress',   icon: '📈',  key: 'progress.title' },
  { to: '/member/settings',   icon: '⚙️',  key: 'settings.title' },
]
const trainerLinks = [
  { to: '/trainer/dashboard', icon: '⊞', key: 'dashboard' },
  { to: '/trainer/members', icon: '👥', key: 'trainer.members' },
  { to: '/trainer/workout-plans', icon: '📋', key: 'trainer.workoutPlans' },
  { to: '/trainer/chat', icon: '💬', key: 'chat.title' },
  { to: '/trainer/schedule', icon: '📅', key: 'trainer.schedule' },
  { to: '/trainer/reports', icon: '📊', key: 'trainer.reports' },
]
const adminLinks = [
  { to: '/admin/dashboard', icon: '⊞', key: 'dashboard' },
  { to: '/admin/members', icon: '👥', key: 'admin.members' },
  { to: '/admin/trainers', icon: '🏋️', key: 'admin.trainers' },
  { to: '/admin/memberships', icon: '🎫', key: 'admin.memberships' },
  { to: '/admin/payments', icon: '💳', key: 'admin.payments' },
  { to: '/admin/reports', icon: '📊', key: 'admin.reports' },
  { to: '/admin/settings', icon: '⚙️', key: 'settings.title' },
]

const roleLinks = { member: memberLinks, trainer: trainerLinks, admin: adminLinks }

export default function Sidebar() {
  const { t } = useTranslation()
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const links = roleLinks[user?.role] || []
  const doLogout = () => { logout(); navigate('/') }

  return (
    <aside className="fixed left-0 top-16 bottom-0 w-60 bg-white border-r border-hairline flex flex-col overflow-y-auto z-30">
      <div className="p-4 border-b border-hairline">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-sm">
            {user?.full_name?.[0] ?? '?'}
          </div>
          <div className="min-w-0">
            <p className="text-body-sm font-semibold text-ink truncate">{user?.full_name}</p>
            <p className="text-caption text-muted capitalize">{user?.role}</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-3 flex flex-col gap-0.5">
        {links.map(l => (
          <NavLink key={l.to} to={l.to} className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-sm text-body-sm transition-colors ${isActive ? 'bg-primary/8 text-primary font-semibold' : 'text-muted hover:text-ink hover:bg-surface-soft'}`
          }>
            <span className="text-base">{l.icon}</span>
            {t(l.key)}
          </NavLink>
        ))}
      </nav>
      <div className="p-3 border-t border-hairline">
        <button onClick={doLogout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-sm text-body-sm text-muted hover:text-ink hover:bg-surface-soft transition-colors">
          <span>↩</span>{t('nav.logout')}
        </button>
      </div>
    </aside>
  )
}
