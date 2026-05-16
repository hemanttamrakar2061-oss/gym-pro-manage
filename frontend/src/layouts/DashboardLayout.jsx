import { Outlet } from 'react-router-dom'
import Sidebar from '../components/nav/Sidebar'
import LanguageSwitcher from '../components/shared/LanguageSwitcher'
import NotificationBell from '../components/shared/NotificationBell'
import { useAuthStore } from '../store/authStore'
import { useSocket } from '../hooks/useSocket'

export default function DashboardLayout() {
  const user = useAuthStore((s) => s.user)
  useSocket()

  return (
    <div className="min-h-screen bg-surface-soft">
      <header className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-hairline flex items-center px-6 z-40">
        <span className="text-heading-sm font-semibold text-primary">GymPro Nepal</span>
        <div className="ml-auto flex items-center gap-3">
          <LanguageSwitcher />
          <NotificationBell />
          <span className="text-body-sm text-muted hidden sm:block">{user?.full_name}</span>
        </div>
      </header>
      <Sidebar />
      <main className="ml-60 pt-16 min-h-screen">
        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
